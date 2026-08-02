import { describe, it } from 'node:test';
import assert from 'node:assert';
import { BetterAuthService, createTenantContext } from '@metaos/auth';
import { dbV2Store } from '@metaos/database';
import { TenantManager } from '@metaos/tenant-platform';
import { WorkspaceManager } from '@metaos/workspace-platform';
import { ProjectContextBoundaryManager } from '@metaos/project-platform';
import { ConversationManager, ChatService } from '@metaos/conversation-platform';
import { AIGatewayRouter } from '@metaos/ai-gateway';
import { StorageManager } from '@metaos/storage';
import { NotificationManager } from '@metaos/notification-platform';
import { DomainEventBus } from '@metaos/event-platform';
import { UniversalSearchService } from '@metaos/search-platform';

describe('METAOS SaaS Platform Foundation — Vertical Delivery End-to-End Test Suite', () => {
  it('should execute full end-to-end workflow from signup to AI completion & multi-session restoration', async () => {
    dbV2Store.clearAll();

    // 1. User Signup
    const email = 'alex.rivers@enterprise-metaos.com';
    const password = 'SuperSecurePassword123!';
    const name = 'Alex Rivers';

    const signupResult = await BetterAuthService.signUp(email, password, name);
    assert.ok(signupResult.user.id, 'User ID should be defined');
    assert.ok(signupResult.user.tenantId, 'Tenant ID should be defined');
    assert.ok(signupResult.session.token, 'Session token should be created');

    // Verify Tenant, Org, Workspace, and Project created automatically
    const context = createTenantContext(signupResult.user.tenantId, signupResult.user.id, 'OWNER');
    const tenant = await TenantManager.getTenant(context);
    assert.strictEqual(tenant.id, signupResult.user.tenantId);

    const workspaces = await WorkspaceManager.listWorkspaces(context);
    assert.strictEqual(workspaces.length, 1);
    const workspace = workspaces[0];

    const projects = await ProjectContextBoundaryManager.listProjects(context, workspace.id);
    assert.strictEqual(projects.length, 1);
    const project = projects[0];

    // 2. User Login
    const loginResult = await BetterAuthService.login(email, password);
    assert.strictEqual(loginResult.user.email, email.toLowerCase());

    // 3. User Sends First Prompt
    const prompt1 = 'Analyze Meta Ads CPA performance and recommend scaling budget for high-ROAS ad sets';
    const dispatchResult1 = await ConversationManager.dispatchPrompt(context, {
      projectId: project.id,
      workspaceId: workspace.id,
      userPrompt: prompt1
    });

    assert.ok(dispatchResult1.chat.id, 'Chat ID should be created');
    assert.ok(dispatchResult1.chat.title.includes('Analyze Meta Ads'), 'Chat title should be auto-generated');
    assert.strictEqual(dispatchResult1.userMessage.content, prompt1);
    assert.ok(dispatchResult1.assistantMessage.content, 'Assistant response should be non-empty');
    assert.ok(dispatchResult1.assistantMessage.metadata?.latencyMs, 'Latency metadata should be populated');

    // 4. User Sends Follow-up Prompt in Same Chat
    const prompt2 = 'Generate automated rules to pause ad sets with ROAS below 1.5';
    const dispatchResult2 = await ConversationManager.dispatchPrompt(context, {
      chatId: dispatchResult1.chat.id,
      projectId: project.id,
      workspaceId: workspace.id,
      userPrompt: prompt2
    });

    assert.strictEqual(dispatchResult2.chat.id, dispatchResult1.chat.id);

    // 5. Restore History (Simulating Page Refresh or Re-login)
    const restored = await ConversationManager.restoreConversationHistory(context, dispatchResult1.chat.id);
    assert.strictEqual(restored.messages.length, 4, 'Should restore 2 user messages + 2 assistant messages');

    // 6. Test AI Gateway Provider Execution
    const gateway = new AIGatewayRouter();
    const gatewayRes = await gateway.complete(context, { model: 'gpt-4o', prompt: 'Summarize campaign health' });
    assert.ok(gatewayRes.completion, 'AI Gateway should return completion');

    // 7. Test Universal Search across platform
    const searchResults = await UniversalSearchService.searchAll(context, 'Analyze Meta Ads');
    assert.ok(searchResults.length >= 1, 'Search should find created chat');

    // 8. Test In-App Notification
    await NotificationManager.sendNotification(context, 'Campaign Alert', 'ROAS threshold reached', 'INFO');
    const unreadNotifs = await NotificationManager.getUnreadNotifications(context);
    assert.strictEqual(unreadNotifs.length, 1);

    // 9. User Logout
    const logoutSuccess = await BetterAuthService.logout(signupResult.session.token);
    assert.strictEqual(logoutSuccess, true);
  });
});
