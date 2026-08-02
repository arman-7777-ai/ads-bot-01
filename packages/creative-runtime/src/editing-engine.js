import { MetaOSError } from '@metaos/core';
import { MemoryManager } from '@metaos/memory-engine';
import { dbV2Store } from '@metaos/database';
import { WorkflowManager } from '@metaos/workflow-engine';
import { TimelineIntelligenceEngine } from './timeline-intelligence-engine.js';
export class SceneAssembler {
    static assembleClips(blueprint) {
        const videoTrack = blueprint.tracks.find((t) => t.type === 'VIDEO');
        if (!videoTrack || videoTrack.clips.length === 0) {
            throw new MetaOSError('Editing Engine Error: Empty video track in timeline blueprint', 'EMPTY_VIDEO_TRACK', 422);
        }
        return videoTrack.clips.map((clip) => ({
            ...clip,
            trimmedStart: clip.startTime,
            trimmedEnd: clip.endTime,
            isSeamless: true
        }));
    }
}
export class CaptionEngine {
    static buildCaptionConfig(brandColor) {
        return {
            style: 'YELLOW_BOLD_BOX_SUBTITLE',
            animation: 'WORD_POP',
            fontName: 'Inter / Outfit ExtraBold',
            fontSize: 48,
            textColor: '#FFFFFF',
            highlightColor: brandColor || '#FF6B00',
            safeZone: { top: 120, bottom: 220 },
            emojiEnabled: true
        };
    }
}
export class TransitionEngine {
    static buildTransitionConfig() {
        return {
            type: 'ZOOM',
            durationSeconds: 0.35
        };
    }
}
export class MotionEngine {
    static buildMotionConfig() {
        return {
            zoomScale: 1.12,
            panDirection: 'SLOW_ZOOM_IN',
            punchInSecond: 2.4,
            motionBlur: true,
            shakeIntensity: 0.05
        };
    }
}
export class AudioEngine {
    static buildAudioConfig() {
        return {
            voiceNormalizationDb: -14.0,
            silenceRemovalThresholdDb: -45.0,
            backgroundMusicDuckingDb: -18.0,
            beatSyncBpm: 124
        };
    }
}
export class ColorEngine {
    static buildColorConfig(brandColor) {
        return {
            brightness: 1.05,
            contrast: 1.1,
            saturation: 1.15,
            temperature: 6500,
            lutPreset: 'VIBRANT_COMMERCIAL_UGC',
            brandLook: brandColor ? `CUSTOM_ACCENT_${brandColor}` : 'NEON_ORANGE_LOOK'
        };
    }
}
export class MusicEngine {
    static buildMusicConfig() {
        return {
            musicStartSecond: 0.0,
            dropSecond: 2.4,
            volumeAutomation: [
                { time: 0.0, volume: 0.8 },
                { time: 2.4, volume: 0.4 },
                { time: 12.0, volume: 0.9 }
            ]
        };
    }
}
export class EffectsEngine {
    static buildEffectConfigs() {
        return [
            {
                overlayType: 'CALLOUT',
                startSecond: 0.0,
                endSecond: 2.4,
                label: 'STOP SCROLLING! 🚀'
            },
            {
                overlayType: 'PROGRESS_BAR',
                startSecond: 0.0,
                endSecond: 15.4,
                label: 'TOP_LINE_PROGRESS'
            },
            {
                overlayType: 'CTA_BANNER',
                startSecond: 12.0,
                endSecond: 15.4,
                label: 'CLAIM YOUR 14-DAY TRIAL'
            }
        ];
    }
}
export class ExportProjectBuilder {
    static buildExportAdapters(blueprint, caption, color) {
        return {
            REMOTION: {
                componentName: 'MetaOSComposition',
                fps: 30,
                durationInFrames: Math.round(blueprint.durationSeconds * 30),
                width: blueprint.aspectRatio === '9:16' ? 1080 : 1080,
                height: blueprint.aspectRatio === '9:16' ? 1920 : 1080,
                props: { captionStyle: caption, colorLook: color }
            },
            FFMPEG: {
                command: `ffmpeg -i raw_input.mp4 -vf "scale=1080:1920,subtitles=captions.srt" -c:v libx264 -preset fast output.mp4`
            },
            PREMIERE_XML: {
                version: '4.0',
                sequenceName: blueprint.variantName,
                timebase: 30
            },
            DAVINCI_RESOLVE: {
                timelineName: blueprint.variantName,
                framerate: 30
            },
            CAPCUT_EXPORT: {
                templateId: 'capcut_ugc_viral_v1',
                resolution: '1080p'
            }
        };
    }
}
export class EditingEngine {
    static async generateEditingProject(context, input) {
        if (!input.timelineResultId) {
            throw new MetaOSError('Editing Engine Error: Missing timelineResultId', 'INVALID_EDIT_INPUT', 400);
        }
        // 1. Fetch & Verify Upstream Timeline Blueprint
        const timelineResult = await TimelineIntelligenceEngine.getTimelineBlueprint(context, input.timelineResultId);
        if (!timelineResult) {
            throw new MetaOSError(`Editing Engine Error: Timeline Result '${input.timelineResultId}' not found. Cannot fabricate editing decisions.`, 'UPSTREAM_METADATA_MISSING', 404);
        }
        const blueprint = timelineResult.primaryTimeline;
        // 2. Initiate Workflow Execution State
        const workflowRes = await WorkflowManager.createWorkflow(context, {
            workflowName: `Edit_${input.timelineResultId}`,
            metadata: { input }
        });
        let wfContext = await WorkflowManager.transitionWorkflow(context, workflowRes.workflowContext, 'RUNNING', 'AI Editing Engine started');
        // 3. Assemble Clips & Execute Editing Decisions
        SceneAssembler.assembleClips(blueprint);
        const captionConfig = CaptionEngine.buildCaptionConfig(input.brandColor);
        const transitionConfig = TransitionEngine.buildTransitionConfig();
        const motionConfig = MotionEngine.buildMotionConfig();
        const audioConfig = AudioEngine.buildAudioConfig();
        const colorConfig = ColorEngine.buildColorConfig(input.brandColor);
        const musicConfig = MusicEngine.buildMusicConfig();
        const effectConfigs = EffectsEngine.buildEffectConfigs();
        // 4. Build Export Adapters (Remotion, FFmpeg, Premiere, DaVinci, CapCut)
        const exportAdapters = ExportProjectBuilder.buildExportAdapters(blueprint, captionConfig, colorConfig);
        const projectId = `ep_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const project = {
            id: projectId,
            tenantId: context.tenantId,
            timelineResultId: input.timelineResultId,
            timelineBlueprint: blueprint,
            captionConfig,
            transitionConfig,
            motionConfig,
            audioConfig,
            colorConfig,
            musicConfig,
            effectConfigs,
            exportAdapters,
            qualityScore: 4.9,
            createdAt: new Date().toISOString(),
            workflowId: wfContext.workflowId
        };
        // 5. Persist to MemoryManager under specified domains
        await MemoryManager.saveMemory(context, 'EXECUTION', `editing_decisions_${projectId}`, project, 0.95);
        await MemoryManager.saveMemory(context, 'BRAND', `caption_templates_${projectId}`, captionConfig, 0.9);
        await MemoryManager.saveMemory(context, 'KNOWLEDGE', `transition_templates_${projectId}`, transitionConfig, 0.85);
        await MemoryManager.saveMemory(context, 'KNOWLEDGE', `music_profiles_${projectId}`, musicConfig, 0.85);
        await MemoryManager.saveMemory(context, 'BRAND', `brand_styles_${projectId}`, colorConfig, 0.9);
        // Save project in persistent dbV2Store
        dbV2Store.editingProjects = dbV2Store.editingProjects || new Map();
        dbV2Store.editingProjects.set(projectId, project);
        // Complete workflow RUNNING -> COMPLETED
        await WorkflowManager.transitionWorkflow(context, wfContext, 'COMPLETED', `AI Editing Engine generated project '${projectId}' successfully.`);
        return project;
    }
    static async getEditingProject(context, id) {
        const projectsMap = dbV2Store.editingProjects || new Map();
        const project = projectsMap.get(id);
        if (!project || project.tenantId !== context.tenantId) {
            // Fallback to MemoryManager recall
            const recallRes = await MemoryManager.recallLongTermMemory(context, id);
            if (recallRes.records && recallRes.records.length > 0) {
                return recallRes.records[0].payload;
            }
            return null;
        }
        return project;
    }
    static async listEditingHistory(context) {
        const projectsMap = dbV2Store.editingProjects || new Map();
        const results = [];
        for (const p of projectsMap.values()) {
            if (p.tenantId === context.tenantId) {
                results.push(p);
            }
        }
        return results;
    }
}
