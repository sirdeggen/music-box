export const meta = {
  id: 'music-box',
  name: 'Music Box',
  tone: 'oak',
  icon: `
    <svg viewBox="0 0 160 150" aria-hidden="true">
      <defs>
        <radialGradient id="mb-glass" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#DCE6F7"/><stop offset="1" stop-color="#8E9CE6"/></radialGradient>
      </defs>
      <rect width="160" height="150" rx="22" fill="#26254F"/>
      <rect x="22" y="70" width="116" height="54" rx="12" fill="#F4F1F8" stroke="#E3A59B" stroke-width="4"/>
      <path d="M26 82 H134" stroke="#E3A59B" stroke-width="5" stroke-linecap="round"/>
      <circle cx="80" cy="52" r="34" fill="url(#mb-glass)" stroke="#DCE6F7" stroke-width="3"/>
      <path d="M96 34 A12 12 0 1 0 100 54 A9.6 9.6 0 0 1 96 34 Z" fill="#FBFAFF"/>
      <ellipse cx="80" cy="72" rx="24" ry="8" fill="#F4F1F8"/>
      <path d="M62 72 L68 54 L74 72 Z" fill="#4B4682"/>
      <path d="M60 34 Q64 26 72 24" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>
      <circle cx="142" cy="104" r="13" fill="#E3A59B" stroke="#B8706A" stroke-width="2"/>
      <path d="M142 104 L152 92" stroke="#E3A59B" stroke-width="4" stroke-linecap="round"/>
      <circle cx="154" cy="90" r="5" fill="#F4F1F8"/>
      ${[44, 62, 80, 98, 116].map((x, i) => `<circle cx="${x}" cy="${104 - (i % 3) * 5}" r="3.4" fill="#E3A59B"/>`).join('')}
    </svg>
  `,
};
