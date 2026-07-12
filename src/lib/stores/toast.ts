import { writable } from 'svelte/store';
import type { Toast } from '$lib/types';

function createToasts() {
  const { subscribe, update } = writable<Toast[]>([]);

  return {
    subscribe,
    push(message: string, tone: Toast['tone'] = 'default') {
      const id = crypto.randomUUID();
      update((items) => [...items, { id, message, tone }]);
      setTimeout(() => update((items) => items.filter((item) => item.id !== id)), 3200);
    },
    dismiss(id: string) {
      update((items) => items.filter((item) => item.id !== id));
    }
  };
}

export const toasts = createToasts();
