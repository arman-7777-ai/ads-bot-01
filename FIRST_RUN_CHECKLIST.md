# METAOS Enterprise AI Operating System — First Run Verification Checklist

Use this step-by-step verification checklist when testing METAOS from a fresh repository clone.

---

## Verification Steps (1 through 11)

### [ ] Step 1: System Requirements & Node Version
- Run `node -v` in terminal.
- **Pass Criteria**: Output is `>= v20.0.0`.

### [ ] Step 2: Repository Clone & Clean Setup
- Run `git clone` and `cd metaos-monorepo`.
- **Pass Criteria**: Workspace directory contains `package.json`, `apps/web`, and `packages/*`.

### [ ] Step 3: Package Installation
- Run `npm install`.
- **Pass Criteria**: Command finishes with exit code `0`. All node_modules installed.

### [ ] Step 4: Environment Variable Initialization
- Run `cp .env.example .env`.
- **Pass Criteria**: `.env` file created with valid default configurations.

### [ ] Step 5: Static Type Check
- Run `npx tsc --noEmit`.
- **Pass Criteria**: Execution completes with `0 errors` across all 42 packages.

### [ ] Step 6: Next.js Production Build Test
- Run `npx next build apps/web`.
- **Pass Criteria**: All 14 routes compile successfully without build errors.

### [ ] Step 7: Launch Local Development Server
- Run `npm run dev`.
- **Pass Criteria**: Server starts on `http://localhost:3000`.

### [ ] Step 8: User Account Signup
- Navigate to `http://localhost:3000`. Click "Sign Up".
- Enter name `Alex Rivers`, email `alex@enterprise.com`, and password. Click "Sign Up".
- **Pass Criteria**: Account created, Tenant, Org, Workspace, and Project provisioned automatically, redirected to `/workspace`.

### [ ] Step 9: AI Conversation Execution
- In the workspace chat bar, type: *"Analyze Meta Ads CPA performance and recommend scaling budget for high-ROAS ad sets"*. Click "Send".
- **Pass Criteria**: Message appears, AI response streams/renders with token metrics, chat title auto-generated in sidebar.

### [ ] Step 10: Multi-Session State Restoration
- Refresh the browser window (`F5` or `Cmd+R`).
- **Pass Criteria**: Active chat and complete message history restored without loss.

### [ ] Step 11: Session Logout & Login Cycle
- Click "Logout" at bottom of sidebar. (Redirected to `/login`).
- Log back in with `alex@enterprise.com` and password.
- **Pass Criteria**: Login succeeds, `/workspace` opens, sidebar displays chat history, previous chat loads cleanly.
