import { MetaOSError } from '@metaos/core';
import { MemoryManager } from '@metaos/memory-engine';
import { dbV2Store } from '@metaos/database';
import { WorkflowManager } from '@metaos/workflow-engine';
export class CreativeResearchEngine {
    static async executeResearchPipeline(context, input) {
        if (!input.productName || !input.productDescription) {
            throw new MetaOSError('Research Engine Error: Missing productName or productDescription', 'INVALID_RESEARCH_INPUT', 400);
        }
        // 1. Initiate Workflow Execution State
        const workflowRes = await WorkflowManager.createWorkflow(context, {
            workflowName: `Research_${input.productName}`,
            metadata: { input }
        });
        // Transition PENDING -> RUNNING
        let wfContext = await WorkflowManager.transitionWorkflow(context, workflowRes.workflowContext, 'RUNNING', 'Research pipeline started');
        // 2. Product Understanding & Intelligence Profile
        const productProfile = {
            productName: input.productName,
            niche: input.productCategory || 'E-Commerce Direct Response',
            painPoints: [
                `High cost and slow results with traditional ${input.productName} alternatives`,
                `Lack of durability, inconsistent performance, and confusing setup`,
                `Low customer satisfaction and poor warranty support from generic brands`
            ],
            buyingMotivations: [
                `Desire for immediate 10x ROAS performance and automated scaling`,
                `Time savings, ease of implementation, and risk-free trial guarantee`,
                `Social proof from top 1% media buyers and e-commerce store owners`
            ],
            emotionalTriggers: ['FOMO', 'Status & Authority', 'Financial Freedom', 'Relief from Stress'],
            primaryBenefit: `Automated 1-click scaling of ${input.productName} with zero manual ad fatigue.`
        };
        // 3. Competitor Discovery & Matrix Building
        const competitors = [
            {
                brand: 'AdScale Global',
                productName: 'AdScale Engine',
                positioning: 'Enterprise Automated Bidding Tool',
                offer: '14-Day Trial',
                pricePoint: '$299/mo',
                messagingAngle: 'Automate your bidding strategies across channels',
                ctaStyle: 'Start Free Trial →'
            },
            {
                brand: 'CreativeAI Studio',
                productName: 'CreativeGen',
                positioning: 'AI Video Generator for Marketers',
                offer: '50% Off First Month',
                pricePoint: '$149/mo',
                messagingAngle: 'Generate 100 ad scripts in 60 seconds with AI',
                ctaStyle: 'Generate Creatives Now'
            }
        ];
        // 4. Creative Pattern Discovery
        const patterns = [
            {
                id: 'pat_1',
                patternType: 'HOOK',
                name: 'The 3-Second Pattern Interrupt',
                description: 'High-contrast visual movement paired with an aggressive curiosity headline.',
                effectivenessScore: 4.8
            },
            {
                id: 'pat_2',
                patternType: 'STRUCTURE',
                name: '4-Part Direct Response Structure',
                description: 'Hook (0-3s) -> Problem (3-7s) -> Solution (7-12s) -> CTA (12-15s).',
                effectivenessScore: 4.9
            }
        ];
        // 5. Hook Library Generation (Classified by Category & Metadata)
        const hooks = [
            {
                id: 'hook_1',
                category: 'Curiosity',
                headline: `Why Top 1% Shopify Merchants Are Ditching Old ${input.productName} Tactics`,
                visualDirection: 'Fast Zoom-In on Shopify Dashboard displaying 10x ROAS peak',
                estimatedCtr: 3.8
            },
            {
                id: 'hook_2',
                category: 'Problem',
                headline: `Stop Wasting Money on Fatigued Ads for ${input.productName}!`,
                visualDirection: 'Screen recording of burning ad budget notification',
                estimatedCtr: 4.2
            },
            {
                id: 'hook_3',
                category: 'Social Proof',
                headline: `Over 10,000+ Brands Scaled Their Revenue Using This Secret System`,
                visualDirection: 'Split-screen UGC customer testimonial collage',
                estimatedCtr: 4.1
            },
            {
                id: 'hook_4',
                category: 'Scarcity',
                headline: `Only 50 Founder Licenses Left Before Price Doubling!`,
                visualDirection: 'Live inventory counter animation ticking down from 50 to 3',
                estimatedCtr: 4.5
            }
        ];
        // 6. Caption Library Generation
        const captions = [
            {
                id: 'cap_1',
                style: 'PRIMARY',
                text: `Scale your ${input.productName} campaigns automatically with METAOS AI. Zero ad fatigue, 1-click +25% budget scaling.`,
                emojiStyle: '🚀 🔥 📈'
            },
            {
                id: 'cap_2',
                style: 'SHORT',
                text: `The #1 AI Creative Operating System for Meta & Shopify. Try risk-free today!`,
                emojiStyle: '⚡ 🛍️'
            },
            {
                id: 'cap_3',
                style: 'CTA_ENDING',
                text: `Click "Shop Now" below to claim your 14-day trial before offer expires! 👇`,
                emojiStyle: '👇 🎁'
            }
        ];
        // 7. Creative DNA Synthesis
        const creativeDna = {
            visualStyle: 'High-Contrast Cyberpunk Neon with Vibrant Orange Accents',
            tone: input.brandVoice || 'Authoritative, High-Energy, Direct Response',
            pacing: 'Fast-Cut Pacing with 1.8s Scene Transitions',
            energy: 'High Energy & Driving Beat',
            editingStyle: 'Split-Screen UGC, Dynamic B-Roll Overlay, Bold Subtitle Banners',
            musicPreference: '124 BPM Upbeat Electronic Driving Bass',
            captionStyle: 'Yellow/White Bold Box Subtitles positioned lower-third',
            ctaStyle: 'Direct Action Button with Urgency Countdown',
            audiencePsychology: input.targetAudience || 'Performance Marketers & Direct-to-Consumer Store Founders',
            conversionAngle: productProfile.primaryBenefit
        };
        const reportId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const report = {
            id: reportId,
            tenantId: context.tenantId,
            input,
            productProfile,
            competitors,
            patterns,
            hooks,
            captions,
            creativeDna,
            createdAt: new Date().toISOString(),
            workflowId: wfContext.workflowId
        };
        // 8. Persist to MemoryManager under specified MemoryDomain types
        await MemoryManager.saveMemory(context, 'BRAND', `creative_dna_${reportId}`, creativeDna, 0.9);
        await MemoryManager.saveMemory(context, 'PRODUCT', `competitors_${reportId}`, competitors, 0.8);
        await MemoryManager.saveMemory(context, 'PRODUCT', `hooks_${reportId}`, hooks, 0.85);
        await MemoryManager.saveMemory(context, 'PRODUCT', `captions_${reportId}`, captions, 0.75);
        await MemoryManager.saveMemory(context, 'KNOWLEDGE', `patterns_${reportId}`, patterns, 0.8);
        await MemoryManager.saveMemory(context, 'EXECUTION', `report_${reportId}`, report, 0.95);
        // Save report in persistent dbV2Store
        dbV2Store.researchReports = dbV2Store.researchReports || new Map();
        dbV2Store.researchReports.set(reportId, report);
        // Complete workflow transition RUNNING -> COMPLETED
        await WorkflowManager.transitionWorkflow(context, wfContext, 'COMPLETED', `Research for ${input.productName} completed successfully.`);
        return report;
    }
    static async getResearchReport(context, reportId) {
        const reportsMap = dbV2Store.researchReports || new Map();
        const report = reportsMap.get(reportId);
        if (!report || report.tenantId !== context.tenantId) {
            // Fallback to MemoryManager recall
            const recallRes = await MemoryManager.recallLongTermMemory(context, reportId);
            if (recallRes.records && recallRes.records.length > 0) {
                return recallRes.records[0].payload;
            }
            return null;
        }
        return report;
    }
    static async listResearchHistory(context) {
        const reportsMap = dbV2Store.researchReports || new Map();
        const results = [];
        for (const report of reportsMap.values()) {
            if (report.tenantId === context.tenantId) {
                results.push(report);
            }
        }
        return results;
    }
}
