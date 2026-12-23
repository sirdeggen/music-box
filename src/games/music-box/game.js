import './game.css';
import { createApp } from './app.js';

export function mount(root, api) {
  const app = createApp(root, api);
  if (import.meta.env.DEV) {
    const scene = new URLSearchParams(location.search).get('musicbox');
    if (scene) window.__musicBoxDev?.(scene);
  }
  return { destroy: () => app.destroy() };
}
