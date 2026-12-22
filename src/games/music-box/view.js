import { portrait } from '../../kit/wood.js';
import {
  BACK,
  DRAWER_ICON,
  HOME,
  KEEP_ICON,
  SHELF_ICON,
  birdSvg,
  combSvg,
  crankSvg,
  gateSvg,
  pictureSvg,
  sceneSvg,
} from './art.js';
import {
  COMBS,
  PERCUSSION,
  PITCHES,
  PITCH_ROWS,
  STARTERS,
  STEPS,
  VISUAL_ROWS,
  isPunched,
} from './logic.js';
import { STAMPS } from './save.js';

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PERC_ICON = {
  drum: '<i class="mb-mark mb-mark-drum"></i>',
  wood: '<i class="mb-mark mb-mark-wood"></i>',
  shaker: '<i class="mb-mark mb-mark-shaker"></i>',
};

function legend() {
  return VISUAL_ROWS.map((row) => {
    if (row < PITCH_ROWS) {
      const tall = Math.round(6 + (7 - row) * 1.5);
      return `<span class="mb-key" aria-hidden="true"><i style="height:${tall}px"></i></span>`;
    }
    const hit = PERCUSSION[row - PITCH_ROWS];
    return `<span class="mb-key is-perc" aria-hidden="true">${PERC_ICON[hit.id]}</span>`;
  }).join('');
}

function tineLength(row) {
  if (row >= PITCH_ROWS) return 14;
  return Math.round(14 + (7 - row) * 2);
}

function tines() {
  return VISUAL_ROWS.map((row) => {
    const perc = row >= PITCH_ROWS;
    return `<span class="mb-tine${perc ? ' is-perc' : ''}" data-row="${row}" style="--len:${tineLength(row)}px"><i></i></span>`;
  }).join('');
}

function holes(state) {
  const buttons = [];
  VISUAL_ROWS.forEach((row, index) => {
    for (let step = 0; step < STEPS; step += 1) {
      const on = isPunched(state.roll, step, row);
      const perc = row >= PITCH_ROWS;
      const label = perc
        ? PERCUSSION[row - PITCH_ROWS].label
        : `${PITCHES[row].name} ${PITCHES[row].octave}`;
      buttons.push(
        `<button class="mb-hole${on ? ' is-on' : ''}${perc ? ' is-perc' : ''}" type="button" data-step="${step}" data-row="${row}" style="grid-column:${step + 1};grid-row:${index + 1}" aria-label="${esc(label)}" aria-pressed="${on ? 'true' : 'false'}"><i></i></button>`,
      );
    }
  });
  return buttons.join('');
}

function miniRoll(roll) {
  const dots = [];
  const place = new Map(VISUAL_ROWS.map((row, index) => [row, index]));
  for (let step = 0; step < STEPS; step += 1) {
    const col = Array.isArray(roll?.[step]) ? roll[step] : [];
    for (const row of col) {
      const y = place.get(row);
      if (y == null) continue;
      dots.push(`<circle cx="${(step + 0.5) * 3}" cy="${(y + 0.5) * 3.1}" r="1.05" fill="#5E4632"/>`);
    }
  }
  return `<svg class="mb-mini" viewBox="0 0 96 36" aria-hidden="true">${dots.join('')}</svg>`;
}

function tools(state) {
  return `
    <div class="mb-tools">
      <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
      <button class="mb-tool mb-comb-btn" type="button" aria-label="Comb">${combSvg(state.comb)}</button>
      <button class="mb-tool mb-drawer" type="button" aria-label="Tunes">${DRAWER_ICON}</button>
      <button class="mb-tool mb-shelf-btn" type="button" aria-label="Shelf">${SHELF_ICON}</button>
    </div>
  `;
}

function bench(state) {
  const singing = state.singing ? ' is-singing' : '';
  const winding = state.winding ? ' is-winding' : '';
  return `
    <div class="mb-layout">
      <div class="mb-box">
        <div class="mb-lid">
          <span class="mb-hinge" aria-hidden="true"></span>
          <span class="mb-bird${singing}"><span class="mb-bird-bob">${birdSvg()}</span></span>
        </div>
        <div class="mb-stage">
          <div class="mb-legend">${legend()}</div>
          <div class="mb-slot">
            <div class="mb-paper">
              <div class="mb-grid">${holes(state)}</div>
              <div class="mb-tail" aria-hidden="true"></div>
            </div>
            <div class="mb-shutter" aria-hidden="true"></div>
            <div class="mb-comb" aria-hidden="true">${tines()}</div>
            <div class="mb-fade" aria-hidden="true"></div>
          </div>
        </div>
      </div>
      <div class="mb-side">
        ${tools(state)}
        <div class="mb-play">
          <button class="mb-wind${winding}" type="button" aria-label="Wind it up" aria-pressed="${state.winding ? 'true' : 'false'}">${windIcon()}</button>
          <div class="mb-crank" role="slider" aria-label="Crank" aria-valuemin="0" aria-valuemax="${STEPS}" aria-valuenow="${Number(state.position).toFixed(1)}" aria-orientation="horizontal" tabindex="0">
            ${crankSvg()}
          </div>
        </div>
      </div>
    </div>
  `;
}

function windIcon() {
  return `<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="42" r="9" fill="#C9A77C" stroke="#5E4632" stroke-width="3"/>
    <circle cx="32" cy="42" r="3.4" fill="#D4A857"/>
    <path d="M32 42 V16" stroke="#5E4632" stroke-width="4" stroke-linecap="round"/>
    <circle cx="32" cy="13" r="6.5" fill="#D4A857" stroke="#5E4632" stroke-width="3"/>
    <ellipse cx="30" cy="11" rx="2" ry="1.2" fill="#fff" opacity="0.55"/>
  </svg>`;
}

function comb(state) {
  const cards = COMBS.map((item) => {
    const on = item.id === state.comb;
    return `
      <button class="mb-choice${on ? ' is-on' : ''}" type="button" data-comb="${item.id}" aria-label="${esc(item.label)}" aria-pressed="${on ? 'true' : 'false'}">
        ${sceneSvg(item.id)}
      </button>
    `;
  }).join('');
  return `<div class="mb-choices">${cards}</div>`;
}

function starter() {
  const cards = STARTERS.map((tune) => `
    <button class="mb-choice mb-tune" type="button" data-tune="${tune.id}" aria-label="${esc(tune.label)}">
      ${pictureSvg(tune.stamp)}
      ${miniRoll(tune.roll)}
    </button>
  `).join('');
  return `<div class="mb-choices">${cards}</div>`;
}

const FAMILY = ['mommy', 'daddy', 'audrey', 'mia', 'luke'];

function stamps() {
  const buttons = STAMPS.map((id) => `
    <button class="mb-stamp" type="button" data-stamp="${id}" aria-label="${esc(id)}">${pictureSvg(id)}</button>
  `).join('');
  return `<div class="mb-stamps">${buttons}</div>`;
}

function shelf(state) {
  if (state.picking) return stamps();
  const cards = state.rolls.map((roll) => {
    const asking = state.confirmId === roll.id;
    const body = asking
      ? `
        <div class="mb-ask">
          <button class="mb-keep" type="button" data-roll="${esc(roll.id)}" aria-label="Keep">${BACK}</button>
          <button class="mb-let" type="button" data-roll="${esc(roll.id)}" aria-label="Let go">${pictureSvg(roll.stamp)}</button>
        </div>
      `
      : `
        <button class="mb-kept" type="button" data-roll="${esc(roll.id)}" aria-label="Roll">
          <span class="mb-stamp-pic">${pictureSvg(roll.stamp)}</span>
          ${miniRoll(roll.roll)}
        </button>
        <div class="mb-patch" data-roll="${esc(roll.id)}" role="slider" aria-label="Patch strip" aria-valuemin="0" aria-valuemax="1" aria-valuenow="0">
          <span class="mb-patch-strip"></span>
        </div>
      `;
    return `<article class="mb-card${asking ? ' is-asking' : ''}" data-roll="${esc(roll.id)}">${body}</article>`;
  }).join('');
  const pin = state.rolls.length < 6
    ? `<button class="mb-pin" type="button" aria-label="Keep this roll">${KEEP_ICON}</button>`
    : '';
  return `<div class="mb-shelf">${cards}${pin}</div>`;
}

function gate() {
  const dolls = FAMILY.map((id) => `
    <span class="mb-doll${id === 'audrey' ? ' is-audrey' : ''}">${portrait(id, { id: `mb-gate-${id}` })}</span>
  `).join('');
  return `
    <button class="mb-begin" type="button" aria-label="Open the music box">
      <span class="mb-gate">
        <span class="mb-gate-box">${gateSvg()}</span>
        <span class="mb-gate-cast">${dolls}</span>
      </span>
    </button>
  `;
}

export function markup(state) {
  const view = state.view || 'gate';
  const singing = state.singing ? ' is-singing' : '';
  let body = '';
  if (view === 'bench') body = bench(state);
  else if (view === 'comb') body = comb(state);
  else if (view === 'starter') body = starter();
  else if (view === 'shelf') body = shelf(state);
  else body = gate();

  const bar = view === 'bench'
    ? ''
    : `
      <header class="mb-bar">
        <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
        ${view === 'gate' ? '' : `<button class="mb-tool mb-back" type="button" aria-label="Back">${BACK}</button>`}
      </header>
    `;

  return `
    <section class="screen mb${singing}" data-game="music-box" data-view="${esc(view)}" data-comb="${esc(state.comb || 'comb')}" data-singing="${state.singing ? 'true' : 'false'}" aria-label="Music Box">
      ${bar}
      ${view === 'bench' ? body : `<div class="mb-body">${body}</div>`}
    </section>
  `;
}
