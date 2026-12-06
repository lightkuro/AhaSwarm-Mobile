import LImage from '@lucide/svelte/icons/image';
import LImages from '@lucide/svelte/icons/images';
import LX from '@lucide/svelte/icons/x';
import type { MenuItem } from '$ahakit';
import { editorState } from './editor.svelte';
import { compare } from './compare.svelte';

// read inside a $derived: the editor and compare entries of the phone layout's menus
export function imageToolItems(): MenuItem[] {
    return [
        { id: 'editor', label: editorState.editor ? 'Image Editor (editing)' : 'Image Editor', icon: LImage, onselect: () => editorState.show() },
        ...(editorState.editor ? [{ id: 'discard', label: 'Discard the image edit', icon: LX, danger: true, onselect: () => editorState.discard() }] : []),
        { id: 'compare', label: 'Compare', icon: LImages, checked: compare.visible, onselect: () => compare.open() },
    ];
}
