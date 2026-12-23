// The acceptance script (docs 9.3): it plays with real pointer input and returns { solved, continued, reset }.
// It never taps Home (that leaves the game), never waits for speech, and spaces taps so press locks and ghost clicks settle.
const T = (page, expr, ...a) => page.evaluate(expr, ...a);
const state = (page) => T(page, () => window.__sparkleTest.state());
const rect = (page, id) => T(page, (i) => window.__sparkleTest.rect(i), id);

export async function play({ page, shot, reload, assert, tap, drag }) {
  const tapId = async (id, pause = 450) => {
    let r = await rect(page, id);
    // some buttons appear a moment after their scene (the chapter card's Next comes after 1.2 s)
    for (let i = 0; i < 30 && !(r && r.width > 0); i += 1) { await page.waitForTimeout(150); r = await rect(page, id); }
    assert(r && r.width > 0, `no button ${id}`);
    await tap(r.cx, r.cy);
    await page.waitForTimeout(pause);
  };
  const tapNext = async () => { await tapId('next'); };
  const until = (fn, ms = 20000) => page.waitForFunction(fn, null, { timeout: ms });
  await T(page, () => window.__sparkleTest.setSpeed(6));
  await shot('title');
  await tapId('begin');
  for (let i = 0; i < 12 && (await state(page)).scene === 'opening'; i += 1) await tapId('skip');
  for (let i = 0; i < 40; i += 1) {
    const s = await state(page);
    if (s.scene === 'puzzle') break;
    if (s.scene === 'card' || s.scene === 'beat') await tapNext(); else await page.waitForTimeout(300);
  }
  assert((await state(page)).puzzle === '1.1', 'the first puzzle is 1.1');
  let solved = 0;

  const finish = async (id, { firstByDish = false, stopAfter = null } = {}) => {
    const steps = await T(page, () => window.__sparkleTest.steps());
    const pins = steps.filter((s) => s.type === 'pin');
    let done = 0;
    for (const s of pins) {
      const fresh = (await T(page, () => window.__sparkleTest.steps())).find((x) => x.type === 'pin' && x.col === s.col);
      if (!fresh) continue;
      if (firstByDish && done === 0) {
        const d = await rect(page, 'dish');
        await drag(d.cx, d.cy, fresh.x, fresh.y);
        await page.waitForTimeout(250);
      } else { await tap(fresh.x, fresh.y); await page.waitForTimeout(160); }
      done += 1;
      if (stopAfter && done >= stopAfter) return false;
    }
    await page.waitForTimeout(300);
    await tapId('play');
    await until((i) => window.__sparkleTest.state().solved.includes(i), 20000).catch(() => {});
    await page.waitForFunction((i) => window.__sparkleTest.state().solved.includes(i), id, { timeout: 20000 });
    return true;
  };
  const moveOn = async (id) => {
    for (let i = 0; i < 8; i += 1) {
      const s = await state(page);
      if (s.puzzle !== id || s.scene !== 'puzzle') break;
      await tapNext();
    }
  };

  // 1.1
  await finish('1.1');
  await shot('solved-1.1');
  solved += 1;
  await moveOn('1.1');
  // 1.2: the first pin comes from the dish by dragging
  assert((await state(page)).puzzle === '1.2', 'moved on to 1.2');
  await finish('1.2', { firstByDish: true });
  solved += 1;
  await moveOn('1.2');
  // 1.3: two pins, then reload and Continue
  assert((await state(page)).puzzle === '1.3', 'moved on to 1.3');
  await finish('1.3', { stopAfter: 2 });
  await shot('mid');
  const before = (await state(page)).pins;
  await page.waitForTimeout(500);
  await reload();
  const cont = await T(page, () => document.querySelector('[data-test=continue]')?.textContent || '');
  assert(cont.includes('Puzzle 1.3'), `Continue says where she was, saw "${cont}"`);
  await T(page, () => window.__sparkleTest.setSpeed(6));
  await tapId('continue', 900);
  const after = await state(page);
  assert(after.puzzle === '1.3', 'the half-done puzzle comes back');
  assert(JSON.stringify(after.pins) === JSON.stringify(before), 'her pins are restored');
  const continued = true;
  await finish('1.3');
  solved += 1;
  await shot('solved-1.3');

  // text fit: the longest lines in the ribbon, and no clipped label
  const lines = await T(page, () => window.__sparkleTest.lines());
  const longest = Object.entries(lines).sort((a, b) => b[1].length - a[1].length).slice(0, 5).map(([id]) => id);
  for (const id of longest) {
    await T(page, (x) => window.__sparkleTest.showLine(x), id);
    await page.waitForTimeout(80);
    const fit = await T(page, () => {
      const r = document.querySelector('[data-test=ribbon]');
      const clipped = [];
      for (const b of document.querySelectorAll('button')) { const br = b.getBoundingClientRect(); if (!br.width) continue; for (const l of b.querySelectorAll('.lb')) if (l.scrollWidth > l.clientWidth + 1 || l.getBoundingClientRect().width > br.width - 2) clipped.push(l.textContent); }
      return { ok: r.scrollHeight <= r.clientHeight + 1, clipped, sh: r.scrollHeight, ch: r.clientHeight };
    });
    assert(fit.ok, `the ribbon cuts ${id} (${fit.sh} > ${fit.ch})`);
    assert(!fit.clipped.length, `a label is clipped: ${fit.clipped.join(', ')}`);
  }
  await shot('text-fit');

  // back to the title, then New game
  await tapId('back', 900);
  assert((await state(page)).scene === 'title', 'Back goes to the title');
  await tapId('new-game', 600);
  await tapId('new-game-confirm', 700);
  const reset = await T(page, () => !!document.querySelector('[data-test=begin]') && !document.querySelector('[data-test=continue]'));
  const s = await state(page);
  assert(reset && !s.hasStory, 'New game starts again');
  return { solved, continued, reset: reset && !s.hasStory };
}
