import './game.css';
import { createApp } from './app.js';

export function mount(root, api) {
  const app = createApp(root, api);
  if (import.meta.env.DEV) {
    // ?musicbox=title|free|cabinet opens that screen; ?musicbox=sheet-people|sheet-props|sheet-icons draws the art sheets
    const scene = new URLSearchParams(location.search).get('musicbox');
    if (scene?.startsWith('sheet')) import('./dev-sheet.js').then((m) => m.devSheet(root, scene.split('-')[1]));
    else if (scene) app.dev?.(scene);
  }
  return { destroy: () => app.destroy() };
}
