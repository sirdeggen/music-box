/**
 * Lightly glazed illustrated children, about four heads tall, on one jointed rig (docs 6.5).
 * The head, both arms (shoulder, elbow), the lean and the stance are CSS variables, so each pose is a real
 * change of joints and a state change glides in 250 ms. Names, hair and skin come from src/cast.js.
 */
import { CAST, SKIN } from '../../../cast.js';
import { C, shade } from './kit.js';

export const LOOKS = {
  audrey: { coat: C.peri, trim: C.pearl, scarf: C.pearl, mitten: C.frost, boots: C.dusk, eye: '#6C8FBF', pendant: true, ribbon: C.lav, ponytail: true },
  mia: { coat: '#D6A044', scarf: '#7B4E8C', mitten: '#7B4E8C', boots: C.indigo, eye: '#3B2B38', hat: 'pompom', hatC: '#7B4E8C' },
  hugh: { coat: '#3F8F8A', scarf: 'stripes', mitten: C.silver, boots: C.indigo, eye: '#3F4A3A', hat: 'beanie', hatC: '#EADFC8' },
  olivia: { coat: '#EDE0CB', scarf: '#D98A8A', mitten: '#D98A8A', boots: '#8A5A58', eye: '#5A6FA0', prop: 'pole', hat: 'pompom', hatC: '#C85A62', buttons: '#C85A62' },
  luke: { coat: '#B97B3A', scarf: '#2F3F8C', mitten: '#2F3F8C', boots: C.midnight, eye: '#3A2E2E', hat: 'hood' },
  tristan: { coat: '#4F7A55', scarf: '#E9DFC4', mitten: '#E9DFC4', boots: C.indigo, eye: '#4C5C48', prop: 'book', hat: 'beanie', hatC: '#E9DFC4' },
  bella: { coat: '#D98FA8', scarf: C.frost, mitten: C.frost, boots: C.dusk, eye: '#4C3A30', buttons: C.moon, prop: 'sheet', hat: 'earmuffs', hatC: '#8E9CE6' },
  mommy: { coat: '#6C7FC9', scarf: C.pearl, mitten: C.pearl, boots: C.dusk, eye: '#5A4A40' },
  daddy: { coat: '#4F6FA0', scarf: C.silver, mitten: C.silver, boots: C.midnight, eye: '#5A4A40' },
};

/** Arms are in degrees from hanging straight down; positive swings away from the body on both sides. */
export const POSES = {
  idle: { head: 0, dx: 0, lean: 0, lu: 7, lf: -6, ru: 7, rf: -6, stance: 4, face: 'smile' },
  glad: { head: -3, dx: 0, lean: 0, lu: 118, lf: 30, ru: 118, rf: 30, stance: 6, face: 'glad', hop: true },
  thinking: { head: 9, dx: 0, lean: 1, lu: 8, lf: -6, ru: 38, rf: -148, stance: 4, face: 'think' },
  listening: { head: -5, dx: 0, lean: 3, lu: 5, lf: -4, ru: 5, rf: -4, stance: 4, face: 'smile' },
  cranking: { head: -4, dx: 0, lean: 2, lu: 6, lf: -6, ru: -26, rf: -34, stance: 4, face: 'smile' },
  giving: { head: 0, dx: 0, lean: 2, lu: -14, lf: -78, ru: -14, rf: -78, stance: 4, face: 'glad' },
  pointing: { head: -4, dx: 0, lean: 3, lu: 6, lf: -6, ru: 76, rf: 4, stance: 4, face: 'smile' },
  eager: { head: 4, dx: 0, lean: 6, lu: 22, lf: -125, ru: 22, rf: -125, stance: 6, face: 'glad' },
  sorry: { head: 14, dx: 0, lean: 5, lu: -8, lf: -62, ru: -8, rf: -62, stance: 2, face: 'sad', down: true },
  hurt: { head: -13, dx: -3, lean: -4, lu: -10, lf: -96, ru: -10, rf: -96, stance: 2, face: 'sad' },
  worried: { head: 4, dx: 0, lean: 1, lu: 14, lf: -118, ru: 14, rf: -118, stance: 3, face: 'worry' },
  muddled: { head: 6, dx: 0, lean: 0, lu: 112, lf: -132, ru: 112, rf: -132, stance: 4, face: 'glad' },
  lifting: { head: -8, dx: 0, lean: -1, lu: 9, lf: -30, ru: 9, rf: -30, stance: 4, face: 'smile', up: true },
  walking: { head: 0, dx: 0, lean: 0, lu: 14, lf: -6, ru: -14, rf: -6, stance: 10, face: 'flat' },
  sad: { head: 10, dx: 0, lean: 2, lu: 5, lf: -10, ru: 5, rf: -10, stance: 3, face: 'sad', down: true },
};

const clampPose = (name) => POSES[name] || POSES.idle;

/** The CSS variables that put the rig in a pose. */
export function poseVars(name, over = {}) {
  const p = { ...clampPose(name), ...over };
  return `--hd:${p.head}deg;--hx:${p.dx || 0}px;--hy:${p.down ? 7 : p.up ? -5 : 0}px;--ln:${p.lean}deg;--lu:${p.lu}deg;--lf:${p.lf}deg;--ru:${-p.ru}deg;--rf:${-p.rf}deg;--st:${p.stance}deg`;
}

export const faceOf = (name, over = {}) => over.face || clampPose(name).face;

const brows = {
  smile: ['M80 59 Q87 55 94 58', 'M106 58 Q113 55 120 59'],
  glad: ['M80 57 Q87 52 94 56', 'M106 56 Q113 52 120 57'],
  think: ['M80 56 Q87 52 94 55', 'M106 51 Q113 46 120 51'],
  sad: ['M80 60 Q87 58 94 55', 'M106 55 Q113 58 120 60'],
  worry: ['M80 61 Q87 58 94 55', 'M106 55 Q113 58 120 61'],
  flat: ['M80 59 Q87 57 94 59', 'M106 59 Q113 57 120 59'],
};
const mouths = {
  smile: 'M92 94 Q100 100 108 94',
  glad: 'M90 92 Q100 108 110 92 Q100 97 90 92 Z',
  think: 'M93 94 Q101 101 108 93',
  sad: 'M93 98 Q100 92 107 98',
  worry: 'M94 97 Q100 93 106 97',
  flat: 'M94 95 H106',
};

function hairBack(look, who) {
  const h = CAST[who]?.hair || '#8A6A3A';
  const d = shade(h, -0.16);
  const style = CAST[who]?.style || 'short';
  if (style === 'long') return `<path d="M58 66 Q54 30 100 22 Q146 30 142 66 Q148 118 140 158 Q120 168 100 160 Q80 168 60 158 Q52 118 58 66 Z" fill="${h}"/><path d="M60 100 Q56 130 62 156 Q76 162 84 154 Q70 130 72 100 Z" fill="${d}" opacity=".7"/>`;
  if (style === 'bun' && !look.hat) return `<circle cx="100" cy="21" r="17" fill="${h}"/><circle cx="96" cy="16" r="6" fill="${shade(h, 0.3)}" opacity=".6"/><path d="M60 62 Q62 28 100 26 Q138 28 140 62 Q130 40 100 38 Q70 40 60 62 Z" fill="${d}"/>`;
  if (look.ponytail) return `<g class="tail" style="transform-origin:124px 44px"><path d="M122 38 Q158 36 156 82 Q154 116 138 130 Q144 98 134 76 Q128 56 118 52 Z" fill="${h}"/><path d="M140 70 Q150 98 140 124" fill="none" stroke="${shade(h, 0.28)}" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M122 38 Q158 36 156 82" fill="none" stroke="${d}" stroke-width="2" opacity=".5"/><path d="M118 44 Q128 36 130 52 Q124 58 116 54 Z" fill="${look.ribbon || C.lav}"/><path d="M122 44 Q134 40 138 50" fill="none" stroke="${shade(look.ribbon || C.lav, 0.4)}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  return '';
}

function hairFront(look, who) {
  const h = CAST[who]?.hair || '#8A6A3A';
  const l = shade(h, 0.26);
  const d = shade(h, -0.16);
  const style = CAST[who]?.style || 'short';
  const cap = `<path d="M60 70 Q58 26 100 24 Q142 26 140 70 Q132 48 118 44 Q104 54 82 46 Q66 52 60 70 Z" fill="${h}"/>`;
  let extra = '';
  if (style === 'swept') extra = `<path d="M60 70 Q58 26 100 22 Q146 26 142 66 Q134 40 108 40 Q86 40 72 52 Q66 58 60 70 Z" fill="${h}"/><path d="M72 52 Q96 36 126 42" fill="none" stroke="${d}" stroke-width="2" opacity=".6"/>`;
  else if (style === 'short') extra = `${cap}<path d="M70 44 Q90 32 118 40" fill="none" stroke="${d}" stroke-width="2" opacity=".45"/>`;
  else if (style === 'bun') extra = `<path d="M58 70 Q56 32 100 30 Q144 32 142 70 Q130 44 100 44 Q72 46 58 70 Z" fill="${h}"/>`;
  else extra = `<path d="M58 72 Q54 26 100 24 Q146 26 142 72 Q136 46 114 42 Q98 56 78 44 Q64 54 58 72 Z" fill="${h}"/>`;
  const strand = `<path d="M74 46 Q92 32 124 40" fill="none" stroke="${l}" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M80 52 Q98 42 122 48" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`;
  if (look.hat) return `${extra}${strand}${hatSvg(look)}`;
  return `${extra}${strand}<ellipse cx="86" cy="36" rx="17" ry="5" fill="${l}" opacity=".55" transform="rotate(-14 86 36)"/><path d="M66 56 Q72 38 90 32" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linecap="round"/>`;
}

/** Hats and hoods change the silhouette of the head: a pompom, a beanie, earmuffs or a hood. */
function hatSvg(look) {
  const c = look.hatC || look.coat;
  const d = shade(c, -0.2);
  const l = shade(c, 0.35);
  const rib = `<path d="M58 43 Q100 33 142 43 L141 55 Q100 45 59 55 Z" fill="${d}"/><path d="M62 47 Q100 39 138 47" fill="none" stroke="${l}" stroke-width="1.6" stroke-dasharray="3 3" opacity=".8"/>`;
  if (look.hat === 'pompom') return `<path d="M58 52 Q56 14 100 10 Q144 14 142 52 Q100 40 58 52 Z" fill="${c}"/>${rib}<circle cx="100" cy="6" r="11" fill="${l}"/><circle cx="96" cy="3" r="4" fill="#fff" opacity=".6"/><path d="M70 36 Q88 22 112 24" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`;
  if (look.hat === 'beanie') return `<path d="M58 52 Q58 16 100 14 Q142 16 142 52 Q100 40 58 52 Z" fill="${c}"/>${rib}<path d="M70 28 Q88 20 112 22" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`;
  if (look.hat === 'earmuffs') return `<path d="M58 70 Q58 26 100 24 Q142 26 142 70" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/><ellipse cx="58" cy="78" rx="11" ry="14" fill="${l}" stroke="${c}" stroke-width="3"/><ellipse cx="142" cy="78" rx="11" ry="14" fill="${l}" stroke="${c}" stroke-width="3"/><path d="M62 70 Q58 62 66 58" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>`;
  // a hood of the coat's own cloth, framing the face
  const k = look.coat;
  return `<path d="M50 96 Q38 34 100 14 Q162 34 150 96 Q146 116 132 124 Q142 70 126 46 Q100 36 74 46 Q58 70 68 124 Q54 116 50 96 Z" fill="${k}"/><path d="M60 70 Q72 44 100 40 Q128 44 140 70" fill="none" stroke="${shade(k, -0.25)}" stroke-width="2.4"/><path d="M56 80 Q54 46 80 28" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>`;
}

function scarfSvg(look) {
  if (look.scarf === 'stripes') {
    const bands = [C.peri, C.silver, C.peri, C.silver, C.peri];
    const wrap = bands.map((c, i) => `<path d="M${68 + i * 5} 112 Q100 ${126 + (i % 2) * 2} ${132 - i * 5} 112 L${132 - i * 5} 120 Q100 134 ${68 + i * 5} 120 Z" fill="${c}" opacity="0"/>`).join('');
    void wrap;
    return `<g class="scarf"><path d="M70 112 Q100 128 130 112 L132 126 Q100 142 68 126 Z" fill="${C.silver}"/><path d="M70 118 Q100 134 130 118 L131 123 Q100 139 69 123 Z" fill="${C.peri}"/><g class="stripes">${bands.map((c, i) => `<rect x="${112 + 0}" y="${126 + i * 10}" width="22" height="10" fill="${c}" ${i === 0 ? 'rx="3"' : ''} data-stripe="${i + 1}"/>`).join('')}</g><path d="M112 126 H134 V176 H112 Z" fill="none" stroke="${C.pewter}" stroke-opacity=".25"/></g>`;
  }
  return `<g class="scarf"><path d="M70 112 Q100 130 130 112 L133 127 Q100 146 67 127 Z" fill="${look.scarf}"/><path d="M70 114 Q100 131 130 114" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><path d="M112 128 L132 130 L128 168 L112 164 Z" fill="${look.scarf}"/><path d="M112 128 L132 130 L131 136 L112 134 Z" fill="${shade(look.scarf, -0.12)}" opacity=".6"/></g>`;
}

const arm = (side, look) => {
  const left = side === 'l';
  const x = left ? 71 : 129;
  const mit = look.mitten;
  const sleeve = look.coat;
  const dir = left ? -1 : 1;
  return `<g class="arm ${side}u" style="transform-origin:${x}px 128px"><path d="M${x - 8} 124 Q${x - 9} 150 ${x - 7} 168 H${x + 7} Q${x + 9} 150 ${x + 8} 124 Q${x} 118 ${x - 8} 124 Z" fill="${sleeve}"/><path d="M${x + 4 * dir * -1} 128 Q${x + 5 * dir * -1} 150 ${x + 4 * dir * -1} 166" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/><g class="arm ${side}f" style="transform-origin:${x}px 168px"><path d="M${x - 7} 166 Q${x - 8} 190 ${x - 6} 204 H${x + 6} Q${x + 8} 190 ${x + 7} 166 Z" fill="${sleeve}"/><rect x="${x - 8}" y="196" width="16" height="8" rx="3" fill="${shade(mit, -0.08)}"/><g class="hand"><ellipse cx="${x}" cy="214" rx="9.5" ry="11" fill="${mit}"/><ellipse cx="${x + dir * -7}" cy="211" rx="3.6" ry="6" fill="${mit}" transform="rotate(${dir * -18} ${x + dir * -7} 211)"/><path d="M${x - 5} 206 Q${x - 6} 214 ${x - 3} 220" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/></g></g></g>`;
};

/**
 * The whole figure as an inline SVG string (viewBox 0 0 200 340).
 * opts: { pose, face, crop: 'waist' keeps the legs out of view, prop: false, flip }
 */
export function personSvg(who, opts = {}) {
  const look = LOOKS[who] || LOOKS.mia;
  const cast = CAST[who] || CAST.mia;
  const pose = opts.pose || 'idle';
  const face = faceOf(pose, opts);
  const hairC = cast.hair;
  const waist = opts.crop === 'waist';
  const vb = waist ? '4 -14 192 214' : '0 0 200 340';
  const eyeOpen = (cx) => `<g class="eye"><ellipse cx="${cx}" cy="76" rx="7" ry="9.2" fill="#fff"/><ellipse cx="${cx}" cy="77" rx="5.6" ry="7.8" fill="${look.eye}"/><ellipse cx="${cx}" cy="78" rx="3" ry="4.4" fill="#15153A"/><circle cx="${cx - 2.2}" cy="73" r="2.1" fill="#fff"/><circle cx="${cx + 2.2}" cy="80" r="1.1" fill="#fff" opacity=".9"/><path d="M${cx - 7.5} 70 Q${cx} 65 ${cx + 7.5} 70" fill="none" stroke="${C.indigo}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const eyeLook = (cx) => `<g class="eye"><ellipse cx="${cx}" cy="76" rx="7" ry="9.2" fill="#fff"/><ellipse cx="${cx + 2}" cy="73" rx="5.4" ry="7.4" fill="${look.eye}"/><ellipse cx="${cx + 2.4}" cy="72.4" rx="2.9" ry="4.2" fill="#15153A"/><circle cx="${cx}" cy="69.4" r="2" fill="#fff"/><path d="M${cx - 7.5} 70 Q${cx} 65 ${cx + 7.5} 70" fill="none" stroke="${C.indigo}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const eyeDown = (cx) => `<g class="eye"><ellipse cx="${cx}" cy="78" rx="7" ry="7.5" fill="#fff"/><ellipse cx="${cx}" cy="80" rx="5.4" ry="5.8" fill="${look.eye}"/><ellipse cx="${cx}" cy="81" rx="3" ry="3.4" fill="#15153A"/><circle cx="${cx - 1.8}" cy="78.5" r="1.6" fill="#fff"/><path d="M${cx - 7.5} 73 Q${cx} 69 ${cx + 7.5} 73" fill="none" stroke="${C.indigo}" stroke-width="2" stroke-linecap="round"/></g>`;
  const crescent = (cx) => `<path d="M${cx - 7} 78 Q${cx} 68 ${cx + 7} 78" fill="none" stroke="${C.indigo}" stroke-width="2.6" stroke-linecap="round"/>`;
  const eyes = face === 'glad' ? `${crescent(86)}${crescent(114)}` : face === 'think' ? `${eyeLook(86)}${eyeLook(114)}` : face === 'sad' ? `${eyeDown(86)}${eyeDown(114)}` : `${eyeOpen(86)}${eyeOpen(114)}`;
  const b = brows[face] || brows.smile;
  const mouth = face === 'glad' ? `<path d="${mouths.glad}" fill="#9C4A58"/><path d="M93 98 Q100 104 107 98 Q100 100 93 98 Z" fill="${C.cheek}"/>` : `<path d="${mouths[face] || mouths.smile}" fill="none" stroke="#9C4A58" stroke-width="2.2" stroke-linecap="round"/>`;
  const prop = look.prop;
  const props = prop === 'pole' ? `<g class="prop"><rect x="26" y="40" width="4" height="260" rx="2" fill="${C.pewter}"/><path d="M14 58 Q28 40 42 58 L40 84 Q28 92 16 84 Z" fill="${C.lamp}" stroke="${C.roseD}" stroke-width="1.5"/><circle cx="28" cy="70" r="14" fill="url(#g-lamp)" opacity=".8"/></g>` : '';
  const sketch = prop === 'book' ? `<g class="prop-book"><rect x="62" y="178" width="46" height="34" rx="3" fill="${C.pearl}" stroke="${C.steel}"/><path d="M68 190 Q82 182 100 192" fill="none" stroke="${C.steel}" stroke-width="1.6"/></g>` : '';
  const sheet = prop === 'sheet' ? `<g class="prop-sheet"><rect x="124" y="176" width="34" height="42" rx="2" fill="${C.pearl}" stroke="${C.steel}" transform="rotate(8 140 196)"/><path d="M130 188 H152 M130 196 H152 M130 204 H146" stroke="${C.steel}" stroke-width="1.6" transform="rotate(8 140 196)"/></g>` : '';
  const pendant = look.pendant ? `<g><path d="M92 124 Q100 140 108 124" fill="none" stroke="${C.roseD}" stroke-width="1.6"/><circle cx="100" cy="143" r="4" fill="url(#g-rose)"/><path d="M100 147 V156 M100 152 H104" stroke="${C.roseD}" stroke-width="2" stroke-linecap="round"/></g>` : '';
  const buttons = [150, 172, 194].map((y) => `<circle cx="100" cy="${y}" r="3.4" fill="${look.buttons || C.silver}" stroke="${C.pewter}" stroke-opacity=".5" stroke-width=".8"/><circle cx="99" cy="${y - 1}" r="1.2" fill="#fff" opacity=".8"/>`).join('');
  return `<svg class="fig fig-${who}${waist ? ' cropped' : ''}" data-who="${who}" data-pose="${pose}" data-face="${face}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${CAST[who]?.name || who}" style="${poseVars(pose, opts)}${opts.flip ? ';transform:scaleX(-1)' : ''}">
<ellipse cx="100" cy="326" rx="54" ry="8" fill="${C.midnight}" opacity=".3"/>
${opts.noProp ? '' : props}
${hairBack(look, who)}
<g class="legs">
 <g class="leg l" style="transform-origin:84px 206px"><path d="M72 206 H96 L94 296 H74 Z" fill="${shade(look.coat, -0.55)}"/><path d="M66 292 Q64 321 92 321 H98 V298 H74 Z" fill="${look.boots}"/><path d="M66 312 H98" stroke="${C.moon}" stroke-opacity=".5" stroke-width="3"/><path d="M70 304 Q72 316 92 316" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/></g>
 <g class="leg r" style="transform-origin:116px 206px"><path d="M104 206 H128 L126 296 H106 Z" fill="${shade(look.coat, -0.55)}"/><path d="M102 298 V321 H108 Q136 321 134 292 L126 292 Z" fill="${look.boots}"/><path d="M102 312 H134" stroke="${C.moon}" stroke-opacity=".5" stroke-width="3"/><path d="M108 316 Q128 316 130 304" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></g>
</g>
<g class="torso" style="transform-origin:100px 210px">
 <g class="breath" style="transform-origin:100px 210px">
  <path d="M68 122 Q100 108 132 122 L146 214 Q100 226 54 214 Z" fill="${look.coat}"/>
  <path d="M68 122 Q82 118 88 122 L74 216 Q64 216 54 214 Z" fill="#fff" opacity=".2"/>
  <path d="M118 120 Q130 120 132 122 L146 214 Q132 220 122 220 Z" fill="${C.indigo}" opacity=".18"/>
  <path d="M54 214 Q100 226 146 214 L145 207 Q100 219 55 207 Z" fill="${C.indigo}" opacity=".22"/>
  <path d="M100 128 V218" stroke="${C.indigo}" stroke-opacity=".22" stroke-width="1.6"/>
  <path d="M136 126 Q146 170 146 211" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M72 128 Q62 168 58 206" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-linecap="round"/>
  ${buttons}
  ${scarfSvg(look)}
  ${pendant}
  ${sketch}${sheet}
  ${arm('l', look)}${arm('r', look)}
  <g class="head" style="transform-origin:100px 108px">
   <rect x="91" y="98" width="18" height="18" rx="6" fill="${SKIN}"/><rect x="91" y="104" width="18" height="12" fill="${C.skinD}" opacity=".5"/>
   <ellipse cx="62" cy="76" rx="6.5" ry="9" fill="${SKIN}"/><ellipse cx="138" cy="76" rx="6.5" ry="9" fill="${SKIN}"/><ellipse cx="62.6" cy="77" rx="2.6" ry="5" fill="${C.skinD}" opacity=".55"/><ellipse cx="137.4" cy="77" rx="2.6" ry="5" fill="${C.skinD}" opacity=".55"/>
   <path d="M60 66 Q58 34 100 32 Q142 34 140 66 Q142 90 128 104 Q114 116 100 116 Q86 116 72 104 Q58 90 60 66 Z" fill="${SKIN}"/>
   <path d="M128 100 Q138 88 140 66 Q142 90 128 104 Q114 116 100 116 Q112 108 128 100 Z" fill="${C.skinD}" opacity=".55"/>
   <path d="M139 58 Q143 78 133 98" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
   <ellipse cx="76" cy="90" rx="9" ry="6" fill="${C.cheek}" opacity=".45"/><ellipse cx="124" cy="90" rx="9" ry="6" fill="${C.cheek}" opacity=".45"/>
   <path d="M99 79 Q96.5 86 101.5 87.2" fill="none" stroke="#C98E70" stroke-width="2.2" stroke-linecap="round"/><circle cx="98.4" cy="81.5" r="1.1" fill="#fff" opacity=".7"/>
   <g class="face">
    <g class="eyes">${eyes}</g>
    <g class="brows" fill="none" stroke="${shade(hairC, -0.25)}" stroke-width="2.2" stroke-linecap="round"><path d="${b[0]}"/><path d="${b[1]}"/></g>
    <g class="mouth">${mouth}</g>
   </g>
   ${hairFront(look, who)}
  </g>
 </g>
</g>
</svg>`;
}

/** Change the pose of a figure already on the page. Joints glide with a CSS transition. */
export function setPose(svg, pose, over = {}) {
  if (!svg) return;
  const p = { ...clampPose(pose), ...over };
  const keep = svg.getAttribute('data-flip') ? ';transform:scaleX(-1)' : '';
  svg.setAttribute('style', poseVars(pose, over) + keep);
  svg.setAttribute('data-pose', pose);
  const face = over.face || p.face;
  if (svg.getAttribute('data-face') !== face) {
    svg.setAttribute('data-face', face);
    const host = svg.parentNode;
    if (host && svg.dataset.who) {
      // A new face means different eyes and brows, so redraw the head once.
      const next = document.createElement('div');
      next.innerHTML = personSvg(svg.dataset.who, { pose, ...over, face });
      const fresh = next.firstElementChild;
      const head = svg.querySelector('.face');
      const nh = fresh.querySelector('.face');
      if (head && nh) head.replaceWith(nh);
    }
  }
}

/** Mr. Orlo: a long coat and scarf, a kind lit face with round spectacles that glint, white whiskers and a smile (docs 6.5). */
export function orloSvg({ pose = 'standing' } = {}) {
  const walk = pose === 'walking';
  return `<svg class="fig fig-orlo" data-who="orlo" data-pose="${pose}" viewBox="0 0 200 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mr. Orlo">
<ellipse cx="100" cy="326" rx="60" ry="8" fill="${C.midnight}" opacity=".35"/>
<g class="legs"><g class="leg l" style="transform-origin:90px 230px"><path d="M78 230 H100 L98 312 H80Z" fill="${C.midnight}"/><path d="M72 306 Q72 322 96 322 H100 V306Z" fill="${C.abyss}"/></g><g class="leg r" style="transform-origin:112px 230px"><path d="M104 230 H126 L124 312 H106Z" fill="${C.midnight}"/><path d="M102 306 V322 H108 Q130 322 130 306Z" fill="${C.abyss}"/></g></g>
<g class="torso" style="transform-origin:100px 230px"><g class="breath" style="transform-origin:100px 230px">
<path d="M62 118 Q100 100 138 118 L158 300 Q100 316 42 300Z" fill="${C.indigo}"/><path d="M62 118 Q78 112 92 114 L72 300 Q56 302 42 300Z" fill="${C.corn}" opacity=".35"/><path d="M110 112 Q132 114 138 118 L158 300 Q140 306 124 306Z" fill="${C.abyss}" opacity=".35"/>
<path d="M100 120 V306" stroke="${C.midnight}" stroke-opacity=".5" stroke-width="2"/>
<path d="M66 118 Q100 148 134 118 L140 138 Q100 172 60 138Z" fill="${C.lav}"/><path d="M112 140 L142 142 L150 250 L122 254Z" fill="${C.lav}"/><path d="M114 150 H142 M117 170 H145 M119 190 H146" stroke="${C.silver}" stroke-width="2" opacity=".8"/>
<g class="arm lu" style="transform-origin:62px 128px"><path d="M52 124 Q46 190 54 232 H72 Q76 190 72 128Z" fill="${C.indigo}"/><ellipse cx="62" cy="238" rx="9" ry="11" fill="${C.dusk}"/></g>
<g class="arm ru" style="transform-origin:138px 128px"><path d="M128 124 Q124 190 130 232 H148 Q154 190 148 128Z" fill="${C.indigo}"/><ellipse cx="139" cy="238" rx="9" ry="11" fill="${C.dusk}"/></g>
<g class="head" style="transform-origin:100px 108px"><rect x="90" y="96" width="20" height="20" rx="6" fill="${C.skinD}"/>
<path d="M70 84 Q60 78 64 66 Q70 72 74 76Z" fill="#F4F1F8"/><path d="M130 84 Q140 78 136 66 Q130 72 126 76Z" fill="#F4F1F8"/>
<ellipse cx="66" cy="78" rx="6" ry="9" fill="${C.skin}"/><ellipse cx="134" cy="78" rx="6" ry="9" fill="${C.skin}"/>
<path d="M66 70 Q66 34 100 32 Q134 34 134 70 Q134 104 100 112 Q66 104 66 70Z" fill="${C.skin}"/>
<path d="M126 100 Q134 90 134 70 Q134 104 100 112 Q114 108 126 100Z" fill="${C.halo}" opacity=".55"/>
<ellipse cx="76" cy="90" rx="8" ry="5" fill="${C.cheek}" opacity=".5"/><ellipse cx="124" cy="90" rx="8" ry="5" fill="${C.cheek}" opacity=".5"/>
<path d="M76 62 Q86 57 95 61 M105 61 Q114 57 124 62" fill="none" stroke="#F4F1F8" stroke-width="4" stroke-linecap="round"/>
<g class="eyes"><path d="M80 77 Q86 71 92 77" fill="none" stroke="${C.midnight}" stroke-width="2.6" stroke-linecap="round"/><path d="M108 77 Q114 71 120 77" fill="none" stroke="${C.midnight}" stroke-width="2.6" stroke-linecap="round"/></g>
<ellipse cx="100" cy="86" rx="5" ry="4" fill="${C.skinD}"/>
<g stroke="${C.silver}" stroke-width="2.4" fill="#fff" fill-opacity=".14"><circle cx="86" cy="75" r="12"/><circle cx="114" cy="75" r="12"/><path d="M98 75 H102" fill="none"/><path d="M74 74 L66 72 M126 74 L134 72" fill="none"/></g>
<path d="M78 69 L84 66 M106 69 L112 66" stroke="#fff" stroke-width="2.6" stroke-linecap="round" class="glint"/>
<path d="M76 98 Q100 126 124 98 Q122 116 100 122 Q78 116 76 98Z" fill="#F4F1F8"/>
<path d="M82 96 Q100 88 118 96 Q110 104 100 99 Q90 104 82 96Z" fill="#fff"/>
<path d="M90 106 Q100 112 110 106" fill="none" stroke="#9C4A58" stroke-width="2.4" stroke-linecap="round"/>
<path d="M54 52 H146 L136 38 Q130 12 100 10 Q70 12 64 38Z" fill="${C.indigo}"/><path d="M54 52 H146" stroke="${C.lav}" stroke-width="4"/><path d="M72 30 Q90 16 114 18" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/></g>
</g></g>
${walk ? '' : ''}
</svg>`;
}
