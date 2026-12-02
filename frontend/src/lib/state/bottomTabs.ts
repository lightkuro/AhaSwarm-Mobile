import { hasPermission } from '../api/swarm';
import { paramState } from './params.svelte';
import { toolState } from './tools.svelte';
import type { BottomTab } from './ui.svelte';

// read inside a $derived: the list follows permissions, wildcards and tools
export function bottomTabs(): { id: BottomTab; label: string }[] {
    const models = hasPermission('fundamental_model_access');
    // hide Wildcards when the server has none and this user cannot create one
    const wildcards = (paramState.wildcards?.length ?? 0) > 0 || hasPermission('edit_wildcards');
    return [
        ...(hasPermission('view_image_history') ? [{ id: 'history' as const, label: 'History' }] : []),
        { id: 'presets', label: 'Presets' },
        ...(models ? [
            { id: 'Stable-Diffusion' as const, label: 'Models' },
            { id: 'VAE' as const, label: 'VAEs' },
            { id: 'LoRA' as const, label: 'LoRAs' },
            { id: 'Embedding' as const, label: 'Embeddings' },
            { id: 'ControlNet' as const, label: 'ControlNets' },
        ] : []),
        ...(wildcards ? [{ id: 'Wildcards' as const, label: 'Wildcards' }] : []),
        ...(toolState.available().length > 0 ? [{ id: 'tools' as const, label: 'Tools' }] : []),
    ];
}
