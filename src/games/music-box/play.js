import { loop } from '../../kit/motion.js';
import { SLOP, hits } from '../../kit/touch.js';
import { bindPress } from '../../press.js';
import { withMix } from '../../sound.js';
import { dragSpin, followPosition } from './crank.js';
import { CELL_GAP, cellFromLocal } from './layout.js';
import {
  LOOKAHEAD_SEC,
  PERCUSSION,
  PITCHES,
  PITCH_ROWS,
  ROWS,
  STEPS,
  STEPS_PER_TURN,
  WIND_MS,
  angleDelta,
  armWindow,
  cellsAlong,
  clampPos,
  cleanComb,
  columnSound,
  emptyRoll,
  isPunched,
  moveByAngle,
  pointerAngle,
  positionAfter,
  punch,
  punchRun,
  starterRoll,
  stepsCrossed,
} from './logic.js';
import {
  addRoll,
  draftFromRoll,
  loadSession,
  removeRoll,
  saveSession,
  slideOpens,
} from './save.js';
import { playColumn, playPunch, previewComb, stopSounds, strikeAt } from './sound.js';
import { markup } from './view.js';

const STEP_SEC = WIND_MS / 1000;

/**
 * Audrey's music box. `dev` is a shortcut from the dev server
 * (`roll`, `tune`, `crank`, `comb`, `shelf`, `starter`).
 * Production always passes null.
 */
export function mountGame(root, { audio, onHome, dev = null } = {}) {
  const host = globalThis.window || globalThis;
  const session = loadSession();
  let roll = session.draft.roll;
  let comb = session.draft.comb;
  let position = session.draft.position;
  let rolls = session.rolls;
  let next = session.next;
  let view = 'gate';
  let picking = false;
  let confirmId = null;
  let singing = false;
  let winding = false;
  let alive = true;
  let holdId = 0;
  let armHold = 0;
  let arming = false;
  let windEpoch = 0;
  let windOrigin = null;
  let armedThrough = -1;
  let windWait = 0;
  let spin = 0;
  let target = position;
  let dragging = false;
  let lastMoveAt = 0;
  let frameAt = 0;
  let lastDt = 16;
  let shownValue = '';
  let stopLoop = null;
  let metrics = null;
  const fingers = new Map();
  const els = {};

  function sessionNow() {
    return { draft: { roll, comb, position }, rolls, next };
  }

  function persist() {
    saveSession(sessionNow());
  }

  function state() {
    return {
      view,
      roll,
      comb,
      position,
      singing,
      winding,
      rolls,
      picking,
      confirmId,
    };
  }

  function unlock() {
    audio?.unlockFromGesture?.();
  }

  function reduceMotion() {
    return Boolean(host.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  }

  function stopLoopNow() {
    stopLoop?.();
    stopLoop = null;
  }

  function quiet() {
    winding = false;
    windEpoch += 1;
    windOrigin = null;
    armedThrough = -1;
    arming = false;
    windWait = 0;
    dragging = false;
    spin = 0;
    if (armHold) host.clearTimeout?.(armHold);
    armHold = 0;
    stopLoopNow();
    stopSounds();
    clearTimeout(holdId);
    singing = false;
    const button = root.querySelector?.('.mb-wind');
    button?.classList.remove('is-winding');
    button?.setAttribute('aria-pressed', 'false');
  }

  function render() {
    if (!alive || !root) return;
    fingers.clear();
    dragging = false;
    root.innerHTML = markup(state());
    bind();
    measure();
  }

  function show(nextView) {
    quiet();
    view = nextView;
    picking = false;
    confirmId = null;
    render();
  }

  function paintHole(step, row) {
    const button = root.querySelector?.(`.mb-hole[data-step="${step}"][data-row="${row}"]`);
    if (!button) return;
    const on = isPunched(roll, step, row);
    button.classList.toggle('is-on', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
  }

  function markSinging() {
    singing = true;
    const bird = root.querySelector?.('.mb-bird');
    const screen = root.querySelector?.('.mb');
    bird?.classList.add('is-singing');
    screen?.classList.add('is-singing');
    screen?.setAttribute('data-singing', 'true');
    clearTimeout(holdId);
    holdId = setTimeout(() => {
      singing = false;
      if (!alive) return;
      root.querySelector?.('.mb-bird')?.classList.remove('is-singing');
      const current = root.querySelector?.('.mb');
      current?.classList.remove('is-singing');
      current?.setAttribute('data-singing', 'false');
    }, 720);
  }

  function pluckRows(rows) {
    if (reduceMotion() || !rows?.length) return;
    for (const row of rows) {
      const tooth = root.querySelector?.(`.mb-tine[data-row="${row}"]`);
      if (typeof tooth?.animate !== 'function') continue;
      const running = tooth.getAnimations?.() || [];
      for (const anim of running) anim.cancel();
      tooth.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'rotate(-9deg)', offset: 0.2 },
          { transform: 'rotate(3deg)', offset: 0.52 },
          { transform: 'rotate(0deg)' },
        ],
        { duration: 260, easing: 'ease-out' },
      );
    }
  }

  function soundRows(rows, delay = 0) {
    const freqs = [];
    const perc = [];
    for (const row of rows) {
      if (row < PITCH_ROWS) freqs.push(PITCHES[row].freq);
      else {
        const hit = PERCUSSION[row - PITCH_ROWS];
        if (hit) perc.push(hit.id);
      }
    }
    if (!freqs.length && !perc.length) return;
    playColumn(audio, { freqs, perc, comb, delay });
    pluckRows(rows);
    markSinging();
  }

  function voiceColumns(steps) {
    const playable = [];
    for (const step of steps) {
      const sound = columnSound(roll, step);
      if (!sound.freqs.length && !sound.perc.length) continue;
      playable.push({ step, sound });
    }
    if (!playable.length) return;
    const span = Math.max(0.012, lastDt / 1000);
    withMix(audio, (ctx, dest, time) => {
      playable.forEach((item, index) => {
        const when = time + (span * index) / playable.length;
        strikeAt(ctx, dest, when, { freqs: item.sound.freqs, perc: item.sound.perc, comb });
      });
    });
    for (const item of playable) pluckRows(roll[item.step] || []);
    markSinging();
  }

  function measure() {
    els.stage = root.querySelector?.('.mb-stage') || null;
    els.slot = root.querySelector?.('.mb-slot') || null;
    els.paper = root.querySelector?.('.mb-paper') || null;
    els.arm = root.querySelector?.('.mb-crank-arm') || null;
    els.crank = root.querySelector?.('.mb-crank') || null;
    const stage = els.stage;
    const slot = els.slot;
    if (!stage || !slot) {
      metrics = null;
      return;
    }
    const inner = stage.clientHeight;
    if (!inner) {
      host.requestAnimationFrame?.(() => {
        if (alive) measure();
      });
      return;
    }
    const gap = CELL_GAP;
    const cell = (inner - gap * (ROWS - 1)) / ROWS;
    if (!(cell > 0)) return;
    stage.style.setProperty('--cell', `${cell}px`);
    stage.style.setProperty('--gap', `${gap}px`);
    const playhead = Math.max(26, Math.round(cell * 0.42));
    slot.style.setProperty('--playhead', `${playhead}px`);
    metrics = { cell, gap, stride: cell + gap, playhead };
    applyMotion();
  }

  function applyMotion() {
    if (!metrics) return;
    const x = metrics.playhead - metrics.cell / 2 + (0.5 - position) * metrics.stride;
    if (els.paper) els.paper.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    const deg = (position / STEPS_PER_TURN) * 360;
    els.arm?.setAttribute('transform', `rotate(${deg.toFixed(2)} 60 60)`);
    const label = position.toFixed(1);
    if (label !== shownValue) {
      shownValue = label;
      els.crank?.setAttribute('aria-valuenow', label);
    }
  }

  function noteVisual(from, to) {
    const crossed = stepsCrossed(from, to);
    let sang = false;
    for (const step of crossed) {
      const rows = roll[step] || [];
      if (!rows.length) continue;
      pluckRows(rows);
      sang = true;
    }
    if (sang) markSinging();
  }

  function applyTravel(nextPos) {
    const prev = position;
    const goal = clampPos(nextPos);
    const crossed = stepsCrossed(prev, goal);
    position = goal;
    if (crossed.length) voiceColumns(crossed);
    applyMotion();
  }

  function scheduleAhead() {
    if (arming || !winding || !audio) return;
    arming = true;
    const epoch = windEpoch;
    let called = false;
    withMix(audio, (ctx, dest, time) => {
      called = true;
      arming = false;
      if (armHold) host.clearTimeout?.(armHold);
      armHold = 0;
      if (!winding || epoch !== windEpoch) return;
      if (windOrigin == null) windOrigin = time - position * STEP_SEC;
      const horizon = time + LOOKAHEAD_SEC;
      const due = armWindow(armedThrough + 1, windOrigin, time, horizon, STEP_SEC);
      for (const col of due.columns) {
        const sound = columnSound(roll, col.step);
        if (!sound.freqs.length && !sound.perc.length) continue;
        strikeAt(ctx, dest, col.time, { freqs: sound.freqs, perc: sound.perc, comb });
      }
      if (due.through >= armedThrough) armedThrough = due.through;
    });
    if (called) return;
    if (typeof audio.play !== 'function') {
      arming = false;
      return;
    }
    armHold = host.setTimeout?.(() => {
      arming = false;
      armHold = 0;
    }, 900) || 0;
  }

  function parkWind() {
    windEpoch += 1;
    const ctx = audio?.context?.();
    if (ctx && windOrigin != null) {
      windOrigin = ctx.currentTime - position * STEP_SEC;
    }
    armedThrough = Math.floor(position - 0.5);
    arming = false;
    stopSounds();
  }

  function finishWind() {
    winding = false;
    windEpoch += 1;
    windOrigin = null;
    armedThrough = -1;
    arming = false;
    const button = root.querySelector?.('.mb-wind');
    button?.classList.remove('is-winding');
    button?.setAttribute('aria-pressed', 'false');
    persist();
  }

  function stopWind(cut) {
    const was = winding;
    winding = false;
    windEpoch += 1;
    windOrigin = null;
    armedThrough = -1;
    arming = false;
    windWait = 0;
    if (armHold) host.clearTimeout?.(armHold);
    armHold = 0;
    const button = root.querySelector?.('.mb-wind');
    button?.classList.remove('is-winding');
    button?.setAttribute('aria-pressed', 'false');
    if (cut && was) stopSounds();
  }

  function stepWind(dt) {
    scheduleAhead();
    const ctx = audio?.context?.();
    const before = position;
    if (windOrigin != null && ctx) {
      position = clampPos((ctx.currentTime - windOrigin) / STEP_SEC);
    } else {
      windWait += dt;
      if (windWait > 400) position = positionAfter(position, dt);
    }
    noteVisual(before, position);
    applyMotion();
    if (position >= STEPS - 0.001) {
      position = STEPS;
      applyMotion();
      finishWind();
      return false;
    }
    return true;
  }

  function stepFollow(dt) {
    const rate = reduceMotion() ? 48 : undefined;
    const next = followPosition(position, target, dt, rate);
    if (Math.abs(next - position) > 0.00001) applyTravel(next);
  }

  function stepCoast(dt) {
    if (Math.abs(target - position) > 0.001) {
      stepFollow(dt);
      return true;
    }
    if (reduceMotion() || Math.abs(spin) < 0.04) {
      spin = 0;
      return false;
    }
    const next = clampPos(position + spin * (dt / 1000));
    applyTravel(next);
    if (next <= 0 || next >= STEPS) spin = 0;
    else spin = dragSpin(spin, dt);
    target = position;
    return spin !== 0;
  }

  function onFrame(dt, time) {
    if (!alive) {
      stopLoopNow();
      return;
    }
    const raw = frameAt ? time - frameAt : dt;
    frameAt = time;
    lastDt = dt;
    if (winding && raw > 90) parkWind();
    let moving = false;
    if (winding) moving = stepWind(dt);
    else if (dragging) {
      stepFollow(dt);
      moving = true;
    } else moving = stepCoast(dt);
    if (!moving) {
      stopLoopNow();
      persist();
    }
  }

  function poke() {
    if (stopLoop || !alive) return;
    stopLoop = loop(onFrame);
  }

  function cellUnder(event) {
    if (!metrics || !els.slot || !els.paper) return null;
    const slotBox = els.slot.getBoundingClientRect?.();
    if (!hits(slotBox, event.clientX, event.clientY, SLOP)) return null;
    const paperBox = els.paper.getBoundingClientRect?.();
    if (!paperBox) return null;
    return cellFromLocal(
      event.clientX - paperBox.left,
      event.clientY - paperBox.top,
      metrics.cell,
      metrics.gap,
      SLOP,
    );
  }

  function beginHole(event, cell) {
    if (event.cancelable) event.preventDefault();
    stopWind(true);
    spin = 0;
    dragging = false;
    target = position;
    fingers.set(event.pointerId, {
      kind: 'hole',
      step: cell.step,
      row: cell.row,
      originStep: cell.step,
      originRow: cell.row,
      moved: false,
    });
  }

  function onPointerDown(event) {
    unlock();
    if (view !== 'bench' && view !== 'shelf') return;
    const patch = event.target?.closest?.('.mb-patch');
    if (patch && view === 'shelf') {
      if (event.cancelable) event.preventDefault();
      const rect = patch.getBoundingClientRect();
      fingers.set(event.pointerId, {
        kind: 'patch',
        id: patch.dataset.roll,
        width: Math.max(1, rect.width),
        startX: event.clientX,
        amount: 0,
      });
      return;
    }
    if (view !== 'bench') return;
    if (event.target?.closest?.('button') && !event.target.closest('.mb-hole')) return;
    const crank = els.crank || root.querySelector?.('.mb-crank');
    const slotBox = els.slot?.getBoundingClientRect?.();
    const insideSlot = !!(slotBox && hits(slotBox, event.clientX, event.clientY, 0));
    const onHole = event.target?.closest?.('.mb-hole');
    if (insideSlot || onHole) {
      const cell = cellUnder(event);
      if (!cell) return;
      beginHole(event, cell);
      return;
    }
    const onCrank = event.target?.closest?.('.mb-crank');
    const nearCrank = crank && hits(crank.getBoundingClientRect?.(), event.clientX, event.clientY, SLOP);
    if (onCrank || nearCrank) {
      if (event.cancelable) event.preventDefault();
      stopWind(true);
      spin = 0;
      const rect = crank.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      fingers.set(event.pointerId, {
        kind: 'crank',
        cx,
        cy,
        angle: pointerAngle(cx, cy, event.clientX, event.clientY),
      });
      return;
    }
    const cell = cellUnder(event);
    if (!cell) return;
    beginHole(event, cell);
  }

  function onPointerMove(event) {
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    if (finger.kind === 'hole') {
      const cell = cellUnder(event);
      if (!cell) return;
      if (cell.step !== finger.step || cell.row !== finger.row) finger.moved = true;
      if (!finger.moved) return;
      const path = cellsAlong({ step: finger.step, row: finger.row }, cell);
      const fresh = [];
      for (const spot of path) {
        if (!isPunched(roll, spot.step, spot.row)) fresh.push(spot);
      }
      if (fresh.length) {
        roll = punchRun(roll, fresh);
        for (const spot of fresh) paintHole(spot.step, spot.row);
        playPunch(audio);
        fresh.forEach((spot, index) => soundRows([spot.row], index * 0.04));
      }
      finger.step = cell.step;
      finger.row = cell.row;
      return;
    }
    if (finger.kind === 'crank') {
      if (winding) return;
      const now = host.performance?.now?.() ?? Date.now();
      const dx = event.clientX - finger.cx;
      const dy = event.clientY - finger.cy;
      if (dx * dx + dy * dy < SLOP * SLOP) return;
      const angle = pointerAngle(finger.cx, finger.cy, event.clientX, event.clientY);
      if (!dragging) {
        dragging = true;
        target = position;
        spin = 0;
        finger.angle = angle;
        lastMoveAt = now;
        poke();
        return;
      }
      const delta = angleDelta(finger.angle, angle);
      finger.angle = angle;
      const previous = target;
      target = moveByAngle(target, delta);
      const elapsed = now - lastMoveAt;
      if (elapsed > 0 && elapsed < 80) {
        const instant = (target - previous) / (elapsed / 1000);
        const blended = followPosition(spin, instant, elapsed, 14);
        spin = Math.max(-10, Math.min(10, blended));
      }
      lastMoveAt = now;
      poke();
      return;
    }
    if (finger.kind === 'patch') {
      const amount = Math.min(1, Math.max(0, (event.clientX - finger.startX) / finger.width));
      finger.amount = amount;
      const strip = root.querySelector?.(`.mb-patch[data-roll="${finger.id}"] .mb-patch-strip`);
      if (strip) strip.style.transform = `translateX(${(amount * 72).toFixed(1)}%)`;
      const track = root.querySelector?.(`.mb-patch[data-roll="${finger.id}"]`);
      track?.setAttribute('aria-valuenow', amount.toFixed(2));
    }
  }

  function endPointer(event, cancel) {
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    fingers.delete(event.pointerId);
    if (finger.kind === 'hole') {
      if (!finger.moved && !cancel) {
        const was = isPunched(roll, finger.originStep, finger.originRow);
        roll = punch(roll, finger.originStep, finger.originRow);
        paintHole(finger.originStep, finger.originRow);
        playPunch(audio);
        if (!was) soundRows([finger.originRow]);
      }
      persist();
      return;
    }
    if (finger.kind === 'crank') {
      const now = host.performance?.now?.() ?? Date.now();
      if (cancel) {
        spin = 0;
        target = position;
      } else if (now - lastMoveAt > 140 || reduceMotion()) {
        spin = 0;
      }
      dragging = false;
      if (Math.abs(target - position) > 0.002 || spin !== 0) poke();
      else persist();
      return;
    }
    if (finger.kind === 'patch') {
      if (!cancel && slideOpens(finger.amount)) {
        confirmId = finger.id;
        render();
        return;
      }
      const strip = root.querySelector?.(`.mb-patch[data-roll="${finger.id}"] .mb-patch-strip`);
      if (strip) strip.style.transform = '';
    }
  }

  function onPointerUp(event) {
    endPointer(event, false);
  }

  function onPointerCancel(event) {
    endPointer(event, true);
  }

  function onResize() {
    measure();
  }

  function bind() {
    const screen = root.querySelector?.('.mb');
    if (!screen) return;
    screen.addEventListener('pointerdown', onPointerDown);
    screen.addEventListener('pointerdown', () => unlock(), { capture: true });

    const home = screen.querySelector('.home-btn');
    if (home) {
      bindPress(home, () => {
        quiet();
        persist();
        onHome?.();
      });
    }
    const back = screen.querySelector('.mb-back');
    if (back) bindPress(back, () => show('bench'));

    const begin = screen.querySelector('.mb-begin');
    if (begin) bindPress(begin, () => show('bench'));

    const combBtn = screen.querySelector('.mb-comb-btn');
    if (combBtn) bindPress(combBtn, () => show('comb'));
    const drawer = screen.querySelector('.mb-drawer');
    if (drawer) bindPress(drawer, () => show('starter'));
    const shelfBtn = screen.querySelector('.mb-shelf-btn');
    if (shelfBtn) bindPress(shelfBtn, () => show('shelf'));

    const wind = screen.querySelector('.mb-wind');
    if (wind) {
      bindPress(wind, () => {
        if (winding) {
          stopWind(true);
          persist();
          return;
        }
        stopWind(true);
        spin = 0;
        dragging = false;
        position = 0;
        target = 0;
        windWait = 0;
        armedThrough = -1;
        windOrigin = null;
        winding = true;
        wind.classList.add('is-winding');
        wind.setAttribute('aria-pressed', 'true');
        measure();
        applyMotion();
        poke();
      });
    }

    const crank = screen.querySelector('.mb-crank');
    crank?.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
      event.preventDefault();
      unlock();
      stopWind(true);
      spin = 0;
      dragging = false;
      const dir = event.key === 'ArrowRight' || event.key === 'ArrowUp' ? 1 : -1;
      applyTravel(position + dir);
      target = position;
      persist();
    });

    screen.querySelectorAll('.mb-choice[data-comb]').forEach((button) => {
      bindPress(button, () => {
        comb = cleanComb(button.dataset.comb);
        previewComb(audio, comb);
        persist();
        render();
      });
    });

    screen.querySelectorAll('.mb-tune').forEach((button) => {
      bindPress(button, () => {
        roll = starterRoll(button.dataset.tune);
        position = 0;
        target = 0;
        persist();
        show('bench');
      });
    });

    const pin = screen.querySelector('.mb-pin');
    if (pin) {
      bindPress(pin, () => {
        picking = true;
        confirmId = null;
        render();
      });
    }

    screen.querySelectorAll('.mb-stamp').forEach((button) => {
      bindPress(button, () => {
        const updated = addRoll(sessionNow(), button.dataset.stamp);
        rolls = updated.rolls;
        next = updated.next;
        picking = false;
        persist();
        render();
      });
    });

    screen.querySelectorAll('.mb-kept').forEach((button) => {
      bindPress(button, () => {
        const found = rolls.find((item) => item.id === button.dataset.roll);
        if (!found) return;
        const draft = draftFromRoll(found);
        roll = draft.roll;
        comb = draft.comb;
        position = 0;
        target = 0;
        persist();
        show('bench');
      });
    });

    screen.querySelectorAll('.mb-keep').forEach((button) => {
      bindPress(button, () => {
        confirmId = null;
        render();
      });
    });

    screen.querySelectorAll('.mb-let').forEach((button) => {
      bindPress(button, () => {
        const updated = removeRoll(sessionNow(), button.dataset.roll);
        rolls = updated.rolls;
        confirmId = null;
        persist();
        render();
      });
    });
  }

  function applyDev(name) {
    if (!name) return;
    if (name === 'roll') {
      roll = emptyRoll();
      comb = 'comb';
      position = 0;
      target = 0;
      singing = false;
      view = 'bench';
    } else if (name === 'tune') {
      roll = starterRoll('joy');
      comb = 'comb';
      position = 0;
      target = 0;
      singing = false;
      view = 'bench';
    } else if (name === 'crank') {
      roll = starterRoll('joy');
      comb = 'comb';
      position = 10.6;
      target = 10.6;
      singing = true;
      view = 'bench';
    } else if (name === 'comb') view = 'comb';
    else if (name === 'starter') view = 'starter';
    else if (name === 'shelf') {
      if (!rolls.length) {
        rolls = [
          { id: 'demo-1', stamp: 'bird', roll: starterRoll('buns'), comb: 'comb' },
          { id: 'demo-2', stamp: 'star', roll: starterRoll('joy'), comb: 'bells' },
        ];
        next = 3;
      }
      view = 'shelf';
    }
  }

  host.addEventListener?.('pointermove', onPointerMove);
  host.addEventListener?.('pointerup', onPointerUp);
  host.addEventListener?.('pointercancel', onPointerCancel);
  host.addEventListener?.('resize', onResize);

  applyDev(dev);
  render();

  return {
    destroy() {
      alive = false;
      quiet();
      fingers.clear();
      host.removeEventListener?.('pointermove', onPointerMove);
      host.removeEventListener?.('pointerup', onPointerUp);
      host.removeEventListener?.('pointercancel', onPointerCancel);
      host.removeEventListener?.('resize', onResize);
      if (root) root.innerHTML = '';
    },
  };
}
