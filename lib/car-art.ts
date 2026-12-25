import type { Body } from "./cars";

const paints: [string, string, string][] = [
  ["#f4f6fa", "#aeb8c9", "#1a2744"], ["#59677f", "#232c3e", "#1d2b4d"], ["#2b3347", "#0c1019", "#4a2036"],
  ["#4f86f7", "#1a3a9c", "#132447"], ["#e2504f", "#8a1626", "#331a2c"], ["#c3ccd8", "#6c788b", "#13303d"],
  ["#2f9b8b", "#0f4d4a", "#12303a"], ["#e0b25c", "#8d6420", "#332a26"],
];

const shapes: Record<Body, { body: string; glass: string; doors: string; handles: [number, number][]; wheels: [number, number]; r: number }> = {
  sedan: {
    body: "M24 137C21 122 24 110 40 106C58 101 78 99 97 97C117 80 140 70 170 70C203 70 224 80 245 95L279 99C293 101 298 113 297 126L294 137Z",
    glass: "M108 97C125 83 143 77 165 77L165 96ZM171 77C195 77 213 84 230 95L171 96Z",
    doors: "M168 77V134M108 97C106 112 109 124 114 134M230 95C230 106 226 113 220 118",
    handles: [[150, 105], [207, 104]], wheels: [79, 242], r: 21,
  },
  wagon: {
    body: "M24 137C21 122 24 110 40 106C58 101 78 99 96 97C116 80 138 70 166 69L246 71C262 73 276 86 288 100C296 108 298 122 294 137Z",
    glass: "M107 97C124 83 141 76 161 76L161 96ZM167 76L212 76L216 95L167 96ZM218 76L244 78C254 81 263 88 270 95L222 95Z",
    doors: "M164 76V134M107 97C105 112 108 124 113 134M218 78L221 96C222 108 220 114 216 119",
    handles: [[147, 105], [203, 104]], wheels: [79, 241], r: 21,
  },
  suv: {
    body: "M24 134C20 114 24 102 40 97C58 92 76 90 94 88C110 67 128 58 160 57L238 58C258 60 272 74 283 90C296 97 299 118 295 134Z",
    glass: "M105 88C118 72 134 65 157 65L157 87ZM163 65L210 65L215 86L163 87ZM217 66L236 67C249 69 259 77 266 86L222 86Z",
    doors: "M160 65V130M105 88C102 106 106 120 111 130M217 68L221 88C222 102 220 110 215 116",
    handles: [[143, 97], [201, 96]], wheels: [79, 241], r: 24,
  },
  hatch: {
    body: "M36 137C32 120 36 108 52 103C68 99 84 97 100 95C118 76 138 67 166 67L226 68C246 70 262 84 274 100C282 110 283 125 280 137Z",
    glass: "M111 95C125 81 141 74 160 74L160 94ZM166 74L218 74C234 76 246 84 254 93L166 94Z",
    doors: "M163 74V134M111 95C108 111 111 124 116 134M222 76C228 98 222 112 212 120",
    handles: [[147, 103], [201, 102]], wheels: [87, 230], r: 21,
  },
  coupe: {
    body: "M20 138C18 126 23 117 40 112C62 106 84 104 104 101C126 86 148 78 176 78C210 78 240 90 268 102C288 105 299 112 299 124L295 138Z",
    glass: "M116 101C134 90 152 84 176 84C202 84 222 91 240 101L188 102Z",
    doors: "M192 101C194 114 192 126 188 135M116 102C113 114 116 126 121 135",
    handles: [[176, 109]], wheels: [77, 244], r: 22,
  },
};

/** Draws the placeholder photo for a sample car. Real listings bring their own image URL. */
export function carArt(body: Body, colour: number) {
  const { body: d, glass, doors, handles, wheels, r } = shapes[body];
  const [hi, lo, back] = paints[colour];
  const floor = 155;
  const cy = floor - r;
  const spokes = Array.from({ length: 5 }, (_, i) => `<path d="M0 0L-3.2 ${-r * 0.66}L3.2 ${-r * 0.66}Z" transform="rotate(${i * 72})"/>`).join("");
  const wheel = (x: number) =>
    `<g transform="translate(${x} ${cy})"><circle r="${r + 4}" fill="#05070d"/><circle r="${r}" fill="#11151f"/><circle r="${r * 0.72}" fill="#1c2230" stroke="#8d98ab" stroke-width="1.6"/><g fill="#c3ccda">${spokes}</g><circle r="3.4" fill="#5b667a"/></g>`;
  const front = Number(d.match(/^M(\d+)/)![1]);
  const rear = Number(d.match(/(\d+) \d+Z$/)![1]);
  const lampY = body === "suv" ? 103 : body === "coupe" ? 116 : 110;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="640" height="400">
<defs>
<radialGradient id="b" cx=".5" cy=".3" r=".85"><stop offset="0" stop-color="${back}"/><stop offset="1" stop-color="#070a14"/></radialGradient>
<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".42" stop-color="${hi}"/><stop offset=".5" stop-color="${lo}" stop-opacity=".96"/><stop offset="1" stop-color="${lo}"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fb2dc"/><stop offset=".35" stop-color="#24324a"/><stop offset="1" stop-color="#0b111d"/></linearGradient>
<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="k" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<filter id="s" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="c"><path d="${d}"/></clipPath>
</defs>
<rect width="320" height="200" fill="url(#b)"/>
<rect x="50" y="18" width="220" height="2.5" fill="url(#k)"/>
<rect y="${floor - 5}" width="320" height="50" fill="url(#f)"/>
<ellipse cx="160" cy="${floor}" rx="142" ry="6" fill="#000" opacity=".75" filter="url(#s)"/>
<path d="${d}" fill="url(#p)"/>
<g clip-path="url(#c)">
<rect x="0" y="131" width="320" height="10" fill="#0a0e17" opacity=".85"/>
<path d="M20 ${lampY + 4}C110 ${lampY - 9} 220 ${lampY - 10} 300 ${lampY}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>
<path d="M${front - 6} ${lampY - 5}L${front + 24} ${lampY - 6}L${front + 15} ${lampY + 2}L${front - 6} ${lampY + 4}Z" fill="#eaf6ff"/>
<path d="M${rear + 8} ${lampY - 6}L${rear - 19} ${lampY - 5}L${rear - 13} ${lampY + 1}L${rear + 8} ${lampY + 2}Z" fill="#ff3b4e"/>
</g>
<path d="${glass}" fill="url(#g)"/>
<path d="${doors}" fill="none" stroke="#000" stroke-opacity=".38" stroke-width="1.1"/>
${handles.map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="2.4" rx="1.2" fill="#fff" opacity=".6"/>`).join("")}
${wheels.map(wheel).join("")}
</svg>`;
}

export const bodies = Object.keys(shapes) as Body[];
export const paintCount = paints.length;
