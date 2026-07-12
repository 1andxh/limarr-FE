import { browser } from '$app/environment';
import { writable } from 'svelte/store';

const initial = browser ? document.documentElement.classList.contains('dark') : false;

function createTheme() {
  const { subscribe, set, update } = writable(initial);

  function apply(value: boolean) {
    if (!browser) return;
    document.documentElement.classList.toggle('dark', value);
    localStorage.setItem('limarr-theme', value ? 'dark' : 'light');
  }

  return {
    subscribe,
    set(value: boolean) {
      apply(value);
      set(value);
    },
    toggle() {
      update((value) => {
        const next = !value;
        apply(next);
        return next;
      });
    }
  };
}

export const theme = createTheme();
