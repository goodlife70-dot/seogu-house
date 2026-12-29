/** 홈 그림: 저녁 동네와 불 켜진 집 */
export function Village() {
  const small = (x: number, y: number, w: number, h: number, wall: string, roof: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={wall} />
      <path d={`M${x - 10} ${y} L${x + w / 2} ${y - 38} L${x + w + 10} ${y} Z`} fill={roof} />
      <rect x={x + w / 2 - 11} y={y + 18} width="22" height="24" rx="3" fill="#FFD98A" />
    </g>
  );
  return (
    <svg viewBox="0 0 640 420" role="img" aria-label="저녁 언덕 아래 불이 켜진 동네 집들을 그린 그림" preserveAspectRatio="xMidYMax slice">
      <rect width="640" height="420" fill="#F6D9AE" />
      <circle cx="500" cy="112" r="50" fill="#EE9A4D" />
      <path d="M0 250 Q130 130 290 218 T640 180 V420 H0Z" fill="#8FB59A" />
      <path d="M0 300 Q190 208 370 280 T640 256 V420 H0Z" fill="#4F8566" />
      {small(52, 262, 82, 92, "#F3E7D3", "#A94F12")}
      {small(500, 250, 92, 104, "#EFE2CC", "#7C3D14")}
      {small(150, 284, 68, 70, "#DDE8DC", "#1F5137")}
      <rect x="236" y="232" width="224" height="130" fill="#FFF8EA" />
      <path d="M216 234 L348 146 L480 234 Z" fill="#1F5137" />
      <rect x="416" y="152" width="24" height="54" fill="#7C3D14" />
      <circle cx="348" cy="200" r="13" fill="#FFD98A" />
      <rect x="256" y="256" width="52" height="46" rx="4" fill="#FFCF70" />
      <path d="M282 256V302M256 279H308" stroke="#FFF8EA" strokeWidth="4" />
      <rect x="390" y="256" width="52" height="46" rx="4" fill="#FFCF70" />
      <path d="M416 256V302M390 279H442" stroke="#FFF8EA" strokeWidth="4" />
      <path d="M322 362V288a26 26 0 0 1 52 0v74Z" fill="#A94F12" />
      <circle cx="364" cy="322" r="3.5" fill="#FFD98A" />
      <path d="M0 362 H640 V420 H0Z" fill="#1F5137" />
      <path d="M322 362 h52 l34 58 h-120Z" fill="#E9CFA2" />
      <path d="M184 366V262" stroke="#5E3514" strokeWidth="9" strokeLinecap="round" />
      <circle cx="184" cy="246" r="44" fill="#2F6B4A" />
      <g fill="#F08A35"><circle cx="164" cy="238" r="8" /><circle cx="192" cy="224" r="8" /><circle cx="206" cy="256" r="8" /><circle cx="176" cy="264" r="8" /></g>
      <g fill="#F8E9CF"><circle cx="262" cy="356" r="9" /><path d="M250 392v-14a12 12 0 0 1 24 0v14Z" /><circle cx="292" cy="362" r="7" /><path d="M283 392v-10a9 9 0 0 1 18 0v10Z" /></g>
      <g fill="#F2B56B"><circle cx="440" cy="354" r="9" /><path d="M428 392v-16a12 12 0 0 1 24 0v16Z" /></g>
    </svg>
  );
}
