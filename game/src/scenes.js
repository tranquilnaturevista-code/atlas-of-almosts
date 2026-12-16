// The three pictures of Atlas of Almosts.
//
// Each painter draws one complete scene. It is called twice — once for
// the original (twin = false) and once for the twin (twin = true) —
// and the twin flag flips ONLY the deliberate differences listed beside
// the painter. Decorative scatter is seeded, so stars, snow and sand
// land in exactly the same places on both panels: if it differs, it is
// meant to be found, and its coordinates are in the diffs list.

import {
  W, H, rng, sky, circ, ell, rr, poly, line, curve, ring, star,
  glow, pine, bird, fish, scatter, shadow, tuft,
} from './art.js';

/* ------------------------------------------------------------------ */
/* 1. Observatory Ridge — a snowy night shift above the clouds.        */
/* ------------------------------------------------------------------ */

function paintObservatory(c, twin) {
  sky(c, [[0, '#0b1e3a'], [0.55, '#173a5e'], [1, '#2b5a7a']]);

  // Aurora ribbons.
  for (const [off, col] of [[0, 'rgba(94,234,190,0.20)'], [26, 'rgba(125,211,252,0.16)'], [52, 'rgba(192,132,252,0.13)']]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(-20, 66 + off);
    c.bezierCurveTo(150, 6 + off, 300, 96 + off, 580, 26 + off);
    c.lineTo(580, 66 + off);
    c.bezierCurveTo(300, 132 + off, 150, 48 + off, -20, 104 + off);
    c.closePath(); c.fill();
  }
  scatter(c, 7101, 110, 0, 0, W, 210, 0.7, 2.0, 'rgba(255,255,255,0.85)');
  scatter(c, 7102, 26, 0, 0, W, 170, 1.6, 2.6, '#ffe9a8');

  // DIFFERENCE: a shooting star streaks only in the original.
  if (!twin) {
    line(c, 216, 88, 272, 58, 'rgba(255,255,255,0.9)', 3);
    line(c, 216, 88, 252, 68, 'rgba(255,233,168,0.55)', 6);
    star(c, 278, 55, 7, '#fff7d6', 4);
  }

  // DIFFERENCE: crescent moon in the original, full moon in the twin.
  glow(c, 472, 62, 58, 'rgba(255,240,190,0.35)');
  circ(c, 472, 62, 27, '#f7e8b0');
  if (!twin) circ(c, 488, 52, 23, '#122c4c');
  else { circ(c, 462, 54, 5, '#e3d08e'); circ(c, 482, 72, 4, '#e3d08e'); circ(c, 474, 66, 3, '#e3d08e'); }

  // Far peaks, then near ridge.
  poly(c, [[-10, 300], [90, 168], [170, 262], [250, 150], [340, 268], [430, 176], [570, 300]], '#274b6b');
  poly(c, [[74, 190], [90, 168], [108, 192], [96, 186], [88, 196], [80, 185]], '#dceefb');
  poly(c, [[232, 174], [250, 150], [270, 176], [256, 168], [247, 180], [239, 167]], '#dceefb');
  poly(c, [[414, 198], [430, 176], [448, 200], [436, 192], [428, 202]], '#dceefb');
  poly(c, [[-10, 420], [-10, 318], [140, 288], [300, 312], [450, 292], [570, 322], [570, 420]], '#eaf4fc');
  poly(c, [[-10, 420], [-10, 356], [180, 330], [380, 352], [570, 338], [570, 420]], '#d7e9f7');
  scatter(c, 7103, 60, 0, 322, W, 414, 1, 2.4, 'rgba(255,255,255,0.9)');

  // Distant pines marching along the far ridge (identical in both —
  // depth cues, not differences).
  for (const [x, y, s] of [[52, 306, 0.42], [118, 296, 0.36], [330, 300, 0.4], [398, 292, 0.34], [512, 302, 0.44]]) {
    pine(c, x, y, s, '#2c5f57', '#dceefb');
  }

  // Winding lantern path between the buildings.
  curve(c, [[196, 356], [258, 376], [330, 366], [392, 382]], '#bcd6ea', 13);
  for (const [x, y] of [[232, 358], [300, 372], [362, 364]]) {
    line(c, x, y, x, y - 22, '#4a3524', 3);
    glow(c, x, y - 27, 20, 'rgba(255,196,86,0.55)');
    rr(c, x - 5, y - 33, 10, 12, 3, '#ffca6a');
    rr(c, x - 6, y - 36, 12, 4, 2, '#31435c');
  }

  // The observatory: stone drum, copper dome, telescope slit.
  shadow(c, 158, 346, 84, 13, 0.16);
  rr(c, 92, 238, 132, 104, 8, '#8d99ae');
  rr(c, 92, 238, 132, 16, 8, '#a7b4c8');
  for (let i = 0; i < 4; i++) line(c, 98, 268 + i * 20, 218, 268 + i * 20, 'rgba(70,84,104,0.35)', 2);
  rr(c, 140, 292, 34, 50, 14, '#4a3524');
  circ(c, 166, 318, 3, '#ffca6a');
  rr(c, 106, 262, 20, 26, 8, '#ffd98a'); rr(c, 190, 262, 20, 26, 8, '#ffd98a');
  line(c, 116, 262, 116, 288, '#7a5a34', 2); line(c, 200, 262, 200, 288, '#7a5a34', 2);
  // Dome.
  c.fillStyle = '#3f8f86';
  c.beginPath(); c.arc(158, 240, 72, Math.PI, 0); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.18)';
  c.beginPath(); c.arc(132, 222, 52, Math.PI * 1.05, Math.PI * 1.55); c.lineTo(132, 222); c.closePath(); c.fill();
  for (let i = -2; i <= 2; i++) {
    c.strokeStyle = 'rgba(20,70,66,0.45)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(158, 240, 72 - Math.abs(i) * 4, Math.PI, 0); c.stroke();
    line(c, 158 + i * 30, 240, 158 + i * 17, 176, 'rgba(20,70,66,0.35)', 2.5);
  }
  // DIFFERENCE: the dome slit glows amber in one, teal in the other.
  rr(c, 146, 164, 24, 78, 10, twin ? '#5eead4' : '#ffb84d');
  rr(c, 146, 164, 24, 78, 10, 'rgba(0,0,0,0)');
  line(c, 158, 164, 158, 242, 'rgba(30,40,50,0.5)', 3);
  // Telescope poking out of the slit.
  line(c, 158, 196, 196, 158, '#31435c', 13);
  line(c, 158, 196, 196, 158, '#5b7a9e', 8);
  circ(c, 199, 155, 8, '#22344a'); circ(c, 199, 155, 4.5, '#9fd8ef');
  star(c, 158, 150, 9, '#ffca6a', 4);

  // Keeper's cabin on the right.
  shadow(c, 453, 352, 76, 12, 0.16);
  rr(c, 392, 282, 122, 66, 6, '#7a4a2e');
  for (let i = 0; i < 3; i++) line(c, 396, 298 + i * 16, 510, 298 + i * 16, 'rgba(60,34,18,0.5)', 2.5);
  poly(c, [[382, 286], [453, 238], [524, 286]], '#5b3a26');
  poly(c, [[382, 286], [453, 238], [524, 286], [506, 286], [453, 252], [400, 286]], '#f2f8fd');
  // Icicles along the cabin eaves (same in both panels).
  for (const [x, len] of [[396, 13], [414, 18], [434, 11], [472, 16], [492, 12], [510, 17]]) {
    poly(c, [[x - 3, 284], [x + 3, 284], [x, 284 + len]], 'rgba(205,232,248,0.9)');
  }
  rr(c, 478, 240, 18, 34, 3, '#8d99ae');
  // DIFFERENCE: chimney smoke curls in the original, none in the twin.
  if (!twin) {
    for (const [x, y, r] of [[488, 226, 8], [498, 208, 11], [512, 188, 14]]) {
      circ(c, x, y, r, 'rgba(226,238,248,0.75)');
    }
  }
  rr(c, 404, 304, 26, 26, 4, '#ffd98a');
  line(c, 417, 304, 417, 330, '#7a5a34', 2.5); line(c, 404, 317, 430, 317, '#7a5a34', 2.5);
  // DIFFERENCE: the cabin's second window is lit, then dark.
  rr(c, 448, 304, 26, 26, 4, twin ? '#26374d' : '#ffd98a');
  line(c, 461, 304, 461, 330, '#7a5a34', 2.5); line(c, 448, 317, 474, 317, '#7a5a34', 2.5);
  rr(c, 486, 306, 22, 42, 8, '#4a3524'); circ(c, 492, 328, 2.6, '#ffca6a');
  // DIFFERENCE: the cabin flag changes colour.
  line(c, 453, 240, 453, 206, '#31435c', 3.5);
  poly(c, [[453, 206], [484, 214], [453, 224]], twin ? '#2dd4bf' : '#ef476f');

  // Pines framing the ridge.
  pine(c, 44, 352, 1.25, '#1d5c4d', '#eaf4fc');
  pine(c, 262, 330, 0.8, '#22685a', '#eaf4fc');
  pine(c, 536, 366, 1.05, '#1d5c4d', '#eaf4fc');
  pine(c, 356, 322, 0.62, '#22685a', '#eaf4fc');
  // DIFFERENCE: a gold star tops the big pine — or it does not.
  if (!twin) star(c, 44, 262, 11, '#ffd166');
  // Baubles on the big pine (same in both).
  for (const [x, y, col] of [[34, 306, '#ef476f'], [56, 318, '#ffd166'], [42, 332, '#5eead4'], [58, 296, '#f78c6b']]) {
    circ(c, x, y, 4, col);
  }

  // A sled with firewood.
  curve(c, [[108, 378], [150, 386], [188, 378]], '#8a4b2a', 5);
  line(c, 122, 380, 122, 368, '#8a4b2a', 4); line(c, 172, 380, 172, 368, '#8a4b2a', 4);
  for (const [x, y] of [[130, 362], [148, 358], [166, 362], [139, 350], [157, 350]]) {
    circ(c, x, y, 8, '#a9713f'); circ(c, x, y, 4.5, '#d9a05f');
  }

  // DIFFERENCE: a fox crosses the snow in the original only.
  if (!twin) {
    ell(c, 298, 398, 26, 13, '#e76f2e', -0.08);
    circ(c, 324, 388, 11, '#e76f2e');
    poly(c, [[316, 380], [318, 366], [326, 378]], '#e76f2e');
    poly(c, [[328, 378], [334, 366], [336, 380]], '#e76f2e');
    poly(c, [[332, 392], [346, 396], [332, 400]], '#fff3e2');
    circ(c, 328, 386, 2, '#1c2430');
    curve(c, [[274, 394], [252, 384], [244, 396]], '#e76f2e', 13);
    curve(c, [[252, 388], [244, 396], [250, 402]], '#fff3e2', 10);
    for (const x of [284, 296, 308, 318]) line(c, x, 406, x - 2, 416, '#c2531f', 5);
  } else {
    // Paw prints where the fox would have been — same snow, no fox.
    for (const [x, y] of [[268, 404], [292, 410], [316, 404]]) ell(c, x, y, 6, 3, '#c4dcee');
  }
}

/* ------------------------------------------------------------------ */
/* 2. The Caravan Oasis — noon rest under the palms.                   */
/* ------------------------------------------------------------------ */

function paintOasis(c, twin) {
  sky(c, [[0, '#f7b267'], [0.45, '#f4845f'], [0.75, '#f2cc8f'], [1, '#f2cc8f']]);
  glow(c, 96, 74, 86, 'rgba(255,236,170,0.8)');
  circ(c, 96, 74, 34, '#ffe9a8');
  circ(c, 96, 74, 27, '#fff3c4');
  // Flat desert clouds.
  for (const [x, y, s] of [[300, 58, 1], [448, 92, 0.75], [196, 116, 0.6]]) {
    ell(c, x, y, 52 * s, 13 * s, 'rgba(255,241,214,0.85)');
    ell(c, x - 30 * s, y + 6 * s, 34 * s, 10 * s, 'rgba(255,241,214,0.7)');
    ell(c, x + 34 * s, y + 5 * s, 38 * s, 11 * s, 'rgba(255,241,214,0.7)');
  }
  bird(c, 392, 52, 0.55, '#7a4a2e', '#5b3a26');
  bird(c, 436, 70, 0.42, '#7a4a2e', '#5b3a26');

  // Dunes.
  poly(c, [[-10, 300], [120, 212], [300, 262], [450, 206], [570, 286], [570, 420], [-10, 420]], '#e9a05b');
  poly(c, [[-10, 420], [-10, 322], [160, 288], [360, 322], [570, 300], [570, 420]], '#f0b26a');
  curve(c, [[30, 300], [150, 268], [280, 292]], 'rgba(190,110,50,0.5)', 4);
  curve(c, [[330, 282], [450, 258], [545, 282]], 'rgba(190,110,50,0.45)', 4);
  scatter(c, 7201, 70, 0, 300, W, 412, 1, 2.4, 'rgba(255,225,170,0.8)');

  // Palm tree, left — fronds, trunk rings, coconuts.
  curve(c, [[96, 322], [88, 240], [104, 158]], '#8a5a33', 15);
  curve(c, [[96, 322], [88, 240], [104, 158]], '#a9713f', 8);
  for (let i = 0; i < 6; i++) line(c, 84 + i * 2, 292 - i * 24, 104 + i * 2, 286 - i * 24, 'rgba(90,55,25,0.55)', 3);
  for (const [dx, dy] of [[-78, -34], [-52, -58], [-14, -70], [30, -64], [66, -42], [82, -8], [-84, 4]]) {
    curve(c, [[104, 156], [104 + dx * 0.6, 156 + dy], [104 + dx, 156 + dy + 34]], '#2e8b62', 8);
    curve(c, [[104, 156], [104 + dx * 0.6, 156 + dy], [104 + dx, 156 + dy + 34]], '#3aa873', 4);
  }
  // DIFFERENCE: three coconuts in the original, one in the twin.
  circ(c, 94, 168, 10, '#6b4423');
  if (!twin) { circ(c, 114, 170, 10, '#7a4a2e'); circ(c, 104, 182, 9, '#5b3a26'); }

  // Second, smaller palm behind the tent.
  curve(c, [[508, 300], [516, 238], [504, 186]], '#8a5a33', 11);
  for (const [dx, dy] of [[-56, -26], [-30, -46], [8, -52], [44, -38], [58, -8]]) {
    curve(c, [[504, 184], [504 + dx * 0.6, 184 + dy], [504 + dx, 184 + dy + 28]], '#2e8b62', 7);
  }
  circ(c, 498, 196, 8, '#6b4423'); circ(c, 512, 198, 8, '#7a4a2e');

  // The striped tent.
  shadow(c, 452, 326, 72, 11, 0.15);
  poly(c, [[392, 322], [452, 212], [512, 322]], '#f6ead2');
  poly(c, [[420, 322], [452, 212], [466, 322]], '#d95d4e');
  poly(c, [[392, 322], [452, 212], [420, 322]], 'rgba(217,93,78,0.35)');
  poly(c, [[486, 322], [452, 212], [512, 322]], 'rgba(217,93,78,0.35)');
  poly(c, [[436, 322], [452, 262], [468, 322]], '#5b3a26');
  poly(c, [[436, 322], [452, 262], [452, 322]], '#7a4a2e');
  line(c, 452, 212, 452, 182, '#5b3a26', 4);
  // DIFFERENCE: the tent pennant changes colour.
  poly(c, [[452, 182], [486, 190], [452, 200]], twin ? '#2a9d8f' : '#e9c46a');
  // Bunting from tent to palm.
  curve(c, [[400, 262], [330, 236], [250, 252]], 'rgba(90,55,25,0.7)', 2.5);
  const buntCols = ['#ef476f', '#ffd166', '#2a9d8f', '#f4845f', '#7b6fd6'];
  for (let i = 0; i < 7; i++) {
    const t = i / 6, x = 400 - t * 150, y = 262 - Math.sin(t * Math.PI) * 22 - t * 10;
    poly(c, [[x - 8, y], [x + 8, y], [x, y + 16]], buntCols[i % buntCols.length]);
  }

  // The camel, resting centre-stage.
  ell(c, 298, 330, 86, 14, 'rgba(170,95,40,0.35)');
  for (const [x, bend] of [[246, -8], [272, 6], [330, -6], [352, 8]]) {
    curve(c, [[x, 292], [x + bend, 318], [x + bend * 0.4, 340]], '#c98a4b', 13);
    ell(c, x + bend * 0.4, 342, 10, 5, '#a9713f');
  }
  ell(c, 300, 272, 74, 40, '#d9a05f', -0.04);
  ell(c, 276, 240, 30, 24, '#d9a05f');           // hump
  curve(c, [[362, 258], [392, 224], [398, 196]], '#d9a05f', 24); // neck
  ell(c, 404, 190, 24, 14, '#d9a05f', 0.35);      // head
  ell(c, 424, 198, 12, 8, '#c98a4b', 0.35);       // muzzle
  circ(c, 428, 196, 2.2, '#5b3a26');
  circ(c, 400, 184, 3.4, '#2b1c10');
  poly(c, [[386, 176], [382, 160], [396, 170]], '#c98a4b'); // ear
  curve(c, [[230, 262], [214, 292], [220, 316]], '#c98a4b', 7); // tail
  circ(c, 221, 320, 7, '#8a5a33');
  // DIFFERENCE: the saddle blanket changes colour.
  rr(c, 248, 226, 58, 44, 9, twin ? '#2a9d8f' : '#c13b78');
  rr(c, 248, 226, 58, 12, 6, '#f2cc8f');
  for (let i = 0; i < 4; i++) star(c, 262 + i * 13, 252, 5, '#ffe9a8', 4);
  for (let i = 0; i < 6; i++) line(c, 254 + i * 10, 270, 254 + i * 10, 282, '#f2cc8f', 3);
  // Bridle + bell.
  curve(c, [[392, 202], [404, 214], [420, 206]], '#8a3324', 4);
  circ(c, 406, 220, 6, '#ffd166'); circ(c, 406, 223, 2, '#b8860b');
  // DIFFERENCE: a hitchhiking bird rides the camel's head — or not.
  if (!twin) bird(c, 392, 158, 0.8, '#2a9d8f', '#1f7a6d');

  // Clay pots by the tent. DIFFERENCE: one extra pot in the twin.
  const pot = (x, y, s, col) => {
    ell(c, x, y, 15 * s, 17 * s, col);
    rr(c, x - 8 * s, y - 22 * s, 16 * s, 9 * s, 3 * s, col);
    ell(c, x, y - 22 * s, 8 * s, 3 * s, '#5b3a26');
    curve(c, [[x - 13 * s, y - 4 * s], [x, y + 3 * s], [x + 13 * s, y - 4 * s]], '#f2cc8f', 3 * s);
  };
  pot(388, 348, 1, '#b5563c'); pot(420, 356, 0.8, '#c96a45');
  if (twin) pot(356, 360, 0.9, '#a34a32');

  // Woven rug with tea things.
  poly(c, [[196, 386], [330, 386], [352, 414], [176, 414]], '#8a3324');
  poly(c, [[208, 390], [320, 390], [336, 410], [194, 410]], '#c13b3b');
  // DIFFERENCE: the rug's centre diamond changes colour.
  poly(c, [[264, 390], [284, 400], [264, 410], [244, 400]], twin ? '#2a9d8f' : '#ffd166');
  poly(c, [[226, 392], [238, 400], [226, 408], [214, 400]], '#f2cc8f');
  poly(c, [[302, 392], [314, 400], [302, 408], [290, 400]], '#f2cc8f');
  ell(c, 232, 388, 13, 6, '#d9d9d9'); circ(c, 232, 382, 7, '#e8e8e8'); // teapot
  curve(c, [[238, 382], [250, 376], [252, 384]], '#c9c9c9', 4);
  circ(c, 300, 390, 5, '#ffd166'); circ(c, 312, 392, 5, '#ffd166');

  // The oasis pond, bottom-left.
  ell(c, 104, 382, 104, 34, '#3d9db5');
  ell(c, 104, 376, 96, 29, '#57b8cc');
  curve(c, [[36, 378], [80, 368], [124, 378]], 'rgba(255,255,255,0.65)', 3.5);
  curve(c, [[70, 394], [112, 386], [152, 394]], 'rgba(255,255,255,0.5)', 3.5);
  // Lily pads. DIFFERENCE: the lily flower is pink, then white.
  ell(c, 58, 392, 17, 7, '#2e8b62'); ell(c, 150, 372, 14, 6, '#3aa873');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ell(c, 58 + Math.cos(a) * 6, 388 + Math.sin(a) * 3, 6, 4, twin ? '#ffffff' : '#f78fb3', a);
  }
  circ(c, 58, 388, 3.5, '#ffd166');
  // DIFFERENCE: a duck paddles in the original only.
  if (!twin) {
    ell(c, 128, 384, 17, 10, '#fdf6e3');
    circ(c, 142, 374, 8, '#fdf6e3');
    poly(c, [[149, 373], [160, 376], [149, 379]], '#f2a33c');
    circ(c, 144, 372, 1.8, '#1c2430');
    ell(c, 124, 382, 10, 6, '#e8dcc0', -0.3);
    curve(c, [[104, 392], [128, 398], [152, 392]], 'rgba(255,255,255,0.7)', 3);
  }
  // Reeds.
  for (const x of [14, 26, 186, 198]) {
    curve(c, [[x, 396], [x - 3, 366], [x + 2, 344]], '#2e8b62', 4);
    ell(c, x + 2, 340, 4, 10, '#8a5a33');
  }

  // Cactus at the right edge. DIFFERENCE: its flower blooms or not.
  rr(c, 524, 286, 24, 84, 12, '#2e8b62');
  rr(c, 500, 308, 16, 40, 8, '#2e8b62'); rr(c, 500, 308, 34, 14, 7, '#2e8b62');
  rr(c, 548, 296, 14, 34, 7, '#35996b'); rr(c, 536, 316, 26, 13, 6, '#35996b');
  for (let i = 0; i < 5; i++) line(c, 536, 300 + i * 15, 536, 306 + i * 15, 'rgba(255,255,255,0.5)', 2.5);
  if (!twin) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ell(c, 536 + Math.cos(a) * 8, 282 + Math.sin(a) * 6, 7, 5, '#ef476f', a);
    }
    circ(c, 536, 282, 4.5, '#ffd166');
  }
  // Grass tufts + stones (identical in both — seeded, and the tuft
  // brush fans the same blades on each panel).
  const rand = rng(7202);
  for (let i = 0; i < 16; i++) {
    const x = 20 + rand() * 520, y = 330 + rand() * 76;
    tuft(c, x, y, 0.8 + rand() * 0.5, i % 2 ? '#7fa653' : '#8fb45e');
  }
  // A greener fringe where the pond meets the sand.
  for (const [x, y] of [[18, 362], [206, 366], [216, 392], [8, 398]]) {
    tuft(c, x, y, 1.05, '#2e8b62');
  }
  ell(c, 470, 386, 16, 8, '#c9a37e'); ell(c, 492, 394, 11, 6, '#b98f66');
}

/* ------------------------------------------------------------------ */
/* 3. The Coral Post Office — mail day on the reef.                    */
/* ------------------------------------------------------------------ */

function paintCoralPost(c, twin) {
  sky(c, [[0, '#7fd4e8'], [0.4, '#3d9db5'], [1, '#1d6f8a']]);
  // Sun rays through the water.
  for (const [x, wdt] of [[60, 46], [190, 62], [340, 50], [470, 66]]) {
    poly(c, [[x, 0], [x + wdt, 0], [x + wdt + 90, 420], [x + 70, 420]], 'rgba(255,255,220,0.10)');
  }
  scatter(c, 7301, 80, 0, 0, W, 360, 0.8, 2.2, 'rgba(255,255,255,0.5)');
  // Sandy floor.
  poly(c, [[-10, 420], [-10, 362], [150, 344], [330, 360], [570, 346], [570, 420]], '#f2ddae');
  curve(c, [[20, 386], [140, 372], [260, 386]], 'rgba(205,170,105,0.6)', 4);
  curve(c, [[300, 398], [420, 384], [540, 398]], 'rgba(205,170,105,0.55)', 4);
  scatter(c, 7302, 46, 0, 362, W, 414, 1, 2.6, 'rgba(255,255,255,0.65)');

  // The little yellow submarine, top-left, delivering parcels.
  ell(c, 148, 104, 92, 40, '#f4b942');
  ell(c, 148, 118, 92, 28, '#e09a2b');
  rr(c, 118, 52, 58, 34, 14, '#f4b942');
  line(c, 147, 52, 147, 30, '#8a5a33', 6);
  circ(c, 147, 26, 7, '#ef476f');
  poly(c, [[60, 104], [26, 76], [26, 132]], '#e09a2b');       // tail fin
  poly(c, [[96, 140], [118, 166], [146, 142]], '#e09a2b');   // keel fin
  // DIFFERENCE: three lit portholes in the original, two in the twin.
  const ports = twin ? [104, 148] : [104, 148, 192];
  for (const x of [104, 148, 192]) {
    circ(c, x, 100, 15, '#8a5a33');
    circ(c, x, 100, 11.5, ports.includes(x) ? '#bfeaf7' : '#31566b');
    if (ports.includes(x)) ell(c, x - 4, 95, 4.5, 3, 'rgba(255,255,255,0.85)', -0.6);
  }
  circ(c, 147, 68, 11, '#8a5a33'); circ(c, 147, 68, 8, '#bfeaf7');
  // Parcel strapped on top.
  rr(c, 176, 44, 34, 26, 3, '#c98a5a');
  line(c, 193, 44, 193, 70, '#8a3324', 4); line(c, 176, 57, 210, 57, '#8a3324', 4);
  // Bubble trail from the tail.
  for (const [x, y, r] of [[22, 92, 5], [12, 74, 7], [26, 54, 4], [8, 40, 6]]) {
    ring(c, x, y, r, 'rgba(255,255,255,0.8)', 2);
  }

  // A school of small fish (identical in both).
  const rand = rng(7303);
  for (let i = 0; i < 9; i++) {
    fish(c, 268 + rand() * 150, 44 + rand() * 66, 0.42 + rand() * 0.25,
      i % 2 ? '#ffd166' : '#7fd4e8', i % 2 ? '#e09a2b' : '#3d9db5');
  }
  // DIFFERENCE: the big fish changes colour.
  fish(c, 330, 168, 1.15, twin ? '#9b7ede' : '#f4845f', twin ? '#7b5fc4' : '#d95d4e');
  // A second fish swimming the other way.
  c.save(); c.translate(470, 92); c.scale(-1, 1);
  fish(c, 0, 0, 0.8, '#ef8fb3', '#d96a94');
  c.restore();

  // DIFFERENCE: one very large bubble rises in the twin only.
  for (const [x, y, r] of [[252, 250, 6], [262, 222, 8], [248, 192, 5]]) {
    ring(c, x, y, r, 'rgba(255,255,255,0.75)', 2.2);
    ell(c, x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.2, 'rgba(255,255,255,0.9)', -0.6);
  }
  if (twin) {
    ring(c, 258, 152, 17, 'rgba(255,255,255,0.9)', 3);
    ell(c, 250, 144, 6, 4, 'rgba(255,255,255,0.95)', -0.6);
  }

  // Seaweed forests.
  const weed = (x, hgt, col) => {
    curve(c, [[x, 368], [x - 10, 368 - hgt * 0.4], [x + 8, 368 - hgt * 0.75], [x - 4, 368 - hgt]], col, 9);
    curve(c, [[x + 14, 368], [x + 22, 368 - hgt * 0.35], [x + 8, 368 - hgt * 0.7]], col, 7);
  };
  weed(36, 128, '#2e8b62'); weed(210, 92, '#35996b'); weed(524, 118, '#2e8b62');

  // Coral clusters. DIFFERENCE: the left anemone changes colour.
  const coral = (x, y, s, col, tip) => {
    for (const [dx, dy] of [[-18, -34], [-6, -52], [8, -44], [20, -28], [0, -64]]) {
      curve(c, [[x, y], [x + dx * s * 0.6, y + dy * s * 0.6], [x + dx * s, y + dy * s]], col, 9 * s);
      circ(c, x + dx * s, y + dy * s, 6 * s, tip);
    }
  };
  coral(84, 372, 1, twin ? '#7b6fd6' : '#ef6f9c', twin ? '#a89be8' : '#ffb3cd');
  coral(492, 376, 0.85, '#f4845f', '#ffc49b');
  coral(300, 380, 0.6, '#ef8fb3', '#ffd1e3');
  // Tube sponges + shells.
  for (const [x, hgt] of [[140, 44], [158, 60], [176, 38]]) {
    rr(c, x, 372 - hgt, 15, hgt, 7, '#f2cc8f');
    ell(c, x + 7, 372 - hgt, 7, 3.5, '#c9a35f');
  }
  ell(c, 236, 392, 15, 9, '#ffb3cd'); ell(c, 258, 398, 11, 7, '#f78fb3');
  curve(c, [[224, 390], [236, 384], [248, 390]], 'rgba(190,90,130,0.6)', 2.5);

  // Treasure chest, bottom-left. DIFFERENCE: open, spilling coins — or shut.
  rr(c, 52, 356, 74, 40, 6, '#7a4a2e');
  for (const x of [64, 84, 104]) line(c, x, 358, x, 394, '#5b3a26', 4);
  if (!twin) {
    poly(c, [[52, 356], [60, 322], [118, 322], [126, 356]], '#8a5a33');
    ell(c, 89, 352, 34, 10, '#ffd166');
    for (const [x, y] of [[68, 346], [86, 340], [104, 346], [76, 336], [96, 334]]) circ(c, x, y, 6, '#ffe9a8');
    circ(c, 89, 366, 8, '#ffd166'); circ(c, 89, 366, 3.5, '#8a5a33');
  } else {
    c.fillStyle = '#8a5a33';
    c.beginPath(); c.arc(89, 356, 37, Math.PI, 0); c.closePath(); c.fill();
    line(c, 52, 356, 126, 356, '#5b3a26', 4);
    rr(c, 81, 350, 16, 20, 4, '#ffd166'); circ(c, 89, 360, 3.5, '#8a5a33');
  }

  // Anchor half-buried mid-frame.
  line(c, 196, 318, 196, 376, '#5b6b7a', 8);
  ring(c, 196, 310, 9, '#5b6b7a', 5);
  line(c, 172, 332, 220, 332, '#5b6b7a', 7);
  curve(c, [[164, 356], [178, 380], [196, 382], [214, 380], [228, 356]], '#5b6b7a', 8);
  poly(c, [[164, 356], [152, 368], [172, 372]], '#5b6b7a');
  poly(c, [[228, 356], [240, 368], [220, 372]], '#5b6b7a');
  ell(c, 196, 388, 44, 10, '#e8d29a');

  // The turtle postman, mid-delivery. DIFFERENCE: scarf or no scarf.
  ell(c, 368, 306, 52, 34, '#3aa873');
  ell(c, 368, 300, 44, 28, '#2e8b62');
  for (const [x, y, r] of [[344, 292, 11], [372, 284, 13], [394, 298, 10], [358, 310, 9], [386, 314, 8]]) {
    poly(c, [[x - r, y], [x - r / 2, y - r * 0.85], [x + r / 2, y - r * 0.85], [x + r, y], [x + r / 2, y + r * 0.85], [x - r / 2, y + r * 0.85]], '#57b87e');
  }
  circ(c, 428, 296, 16, '#57b87e');                       // head
  circ(c, 434, 292, 2.6, '#16303c');
  curve(c, [[436, 302], [442, 300], [444, 296]], '#1f7a4d', 2.5);
  ell(c, 330, 336, 20, 9, '#57b87e', 0.6);                 // flippers
  ell(c, 402, 338, 20, 9, '#57b87e', -0.5);
  ell(c, 322, 282, 16, 8, '#57b87e', -0.7);
  if (!twin) {
    curve(c, [[414, 306], [400, 322], [404, 344]], '#ef476f', 11);
    curve(c, [[414, 306], [400, 322], [404, 344]], '#f78fb3', 5);
    ell(c, 416, 302, 13, 8, '#ef476f', 0.4);
  }
  // Letter in the turtle's flipper (both panels).
  c.save(); c.translate(448, 322); c.rotate(0.25);
  rr(c, -17, -11, 34, 22, 3, '#fdf6e3');
  poly(c, [[-17, -11], [0, 3], [17, -11]], '#e8dcc0');
  circ(c, 11, -5, 4, '#ef476f');
  c.restore();

  // The post office: a giant shell house on the right.
  ell(c, 478, 300, 66, 62, '#f6c9a0');
  for (let i = 0; i < 5; i++) {
    c.strokeStyle = 'rgba(205,140,90,0.55)'; c.lineWidth = 4;
    c.beginPath(); c.arc(478, 306, 56 - i * 11, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  rr(c, 452, 300, 52, 62, 22, '#7a4a2e');                  // door
  circ(c, 496, 334, 3.5, '#ffd166');
  rr(c, 420, 262, 30, 30, 13, '#bfeaf7');                  // round window
  ring(c, 435, 277, 15, '#8a5a33', 4);
  line(c, 435, 262, 435, 292, '#8a5a33', 3); line(c, 420, 277, 450, 277, '#8a5a33', 3);
  // Sign: envelope emblem.
  rr(c, 448, 224, 60, 34, 7, '#fdf6e3');
  rr(c, 448, 224, 60, 34, 7, 'rgba(0,0,0,0)');
  poly(c, [[452, 228], [478, 246], [504, 228]], '#e8dcc0');
  circ(c, 498, 232, 5, '#ef476f');
  // DIFFERENCE: the mail flag is up (red) or down (grey).
  line(c, 512, 300, 512, 258, '#5b6b7a', 4);
  if (!twin) rr(c, 512, 258, 26, 15, 3, '#ef476f');
  else rr(c, 512, 282, 26, 15, 3, '#9aa7b4');
  // Post box by the door.
  rr(c, 404, 330, 30, 42, 9, '#d95d4e');
  rr(c, 410, 340, 18, 5, 2, '#5b3a26');
  circ(c, 419, 358, 5, '#ffd166');

  // The octopus clerk waving from behind the coral.
  ell(c, 452, 196, 30, 27, '#c77fb8');
  for (let i = 0; i < 5; i++) {
    const x = 428 + i * 12;
    curve(c, [[x, 216], [x - 4, 234], [x + 5, 244]], '#c77fb8', 9);
  }
  circ(c, 442, 192, 4.5, '#ffffff'); circ(c, 462, 192, 4.5, '#ffffff');
  circ(c, 443, 193, 2.4, '#2b1c2e'); circ(c, 463, 193, 2.4, '#2b1c2e');
  curve(c, [[444, 206], [452, 212], [460, 206]], '#8a4a7d', 3);
  ell(c, 432, 204, 6, 4, 'rgba(247,143,179,0.8)'); ell(c, 472, 204, 6, 4, 'rgba(247,143,179,0.8)');
  curve(c, [[478, 196], [498, 178], [506, 158]], '#c77fb8', 10); // waving arm
  circ(c, 507, 154, 7, '#d99ccb');
  // DIFFERENCE: the clerk's post cap is on — or off.
  if (!twin) {
    c.fillStyle = '#2a6f97';
    c.beginPath(); c.arc(452, 176, 24, Math.PI, 0); c.closePath(); c.fill();
    ell(c, 452, 176, 30, 6, '#1d4e68');
    circ(c, 452, 158, 6, '#ffd166');
  }

  // DIFFERENCE: a starfish on the sand in the original only.
  if (!twin) {
    star(c, 150, 404, 15, '#f4845f');
    circ(c, 150, 404, 3.5, '#ffd166');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      circ(c, 150 + Math.cos(a) * 8, 404 + Math.sin(a) * 8, 2, '#ffc49b');
    }
  }
  // Pebbles and little spiral shells on the sand (identical in both).
  ell(c, 330, 404, 13, 6, '#cbb27e');
  ell(c, 352, 410, 9, 5, '#bfa87e');
  for (const [x, y, s] of [[238, 398, 1], [262, 408, 0.75], [492, 402, 0.9]]) {
    circ(c, x, y, 8 * s, '#f6c9a0');
    ring(c, x, y, 5 * s, '#d99a6c', 2.2 * s);
    ring(c, x, y, 2.4 * s, '#c97e52', 1.8 * s);
  }
  // Seagrass swaying by the shell house and the chest.
  for (const [x, y] of [[288, 406], [540, 392], [36, 392]]) {
    tuft(c, x, y, 1.15, '#2e8b62');
  }

  // DIFFERENCE: a crab queues at the post box in the original only.
  if (!twin) {
    ell(c, 382, 396, 17, 11, '#e4572e');
    circ(c, 375, 384, 3.5, '#ffffff'); circ(c, 389, 384, 3.5, '#ffffff');
    circ(c, 375, 384, 1.8, '#2b1c10'); circ(c, 389, 384, 1.8, '#2b1c10');
    circ(c, 360, 386, 8, '#e4572e'); circ(c, 404, 386, 8, '#e4572e');
    poly(c, [[360, 386], [348, 378], [354, 392]], '#c7431f');
    poly(c, [[404, 386], [416, 378], [410, 392]], '#c7431f');
    for (const dx of [-12, -4, 4, 12]) line(c, 382 + dx, 404, 382 + dx * 1.7, 412, '#c7431f', 3.5);
  }
}

export const LEVELS = [
  {
    id: 'observatory',
    title: 'Observatory Ridge',
    subtitle: 'The night shift, painted twice',
    paint: paintObservatory,
    diffs: [
      { x: 472, y: 62, r: 34, label: 'The moon filled in' },
      { x: 248, y: 72, r: 34, label: 'A shooting star vanished' },
      { x: 158, y: 196, r: 40, label: 'The dome slit changed colour' },
      { x: 468, y: 214, r: 27, label: 'The cabin flag changed colour' },
      { x: 503, y: 200, r: 29, label: 'The chimney smoke cleared' },
      { x: 461, y: 317, r: 28, label: 'A cabin window went dark' },
      { x: 44, y: 262, r: 28, label: 'The pine lost its star' },
      { x: 300, y: 392, r: 37, label: 'The fox slipped away' },
    ],
  },
  {
    id: 'oasis',
    title: 'The Caravan Oasis',
    subtitle: 'Noon rest under the palms',
    paint: paintOasis,
    diffs: [
      { x: 104, y: 174, r: 30, label: 'Two coconuts dropped' },
      { x: 392, y: 156, r: 30, label: 'The hitchhiking bird flew off' },
      { x: 277, y: 248, r: 38, label: 'The saddle blanket changed colour' },
      { x: 468, y: 190, r: 30, label: 'The tent pennant changed colour' },
      { x: 356, y: 356, r: 30, label: 'An extra clay pot appeared' },
      { x: 264, y: 400, r: 28, label: 'The rug diamond changed colour' },
      { x: 58, y: 388, r: 26, label: 'The lily turned white' },
      { x: 136, y: 380, r: 34, label: 'The duck paddled away' },
      { x: 536, y: 282, r: 30, label: 'The cactus flower closed' },
    ],
  },
  {
    id: 'coral-post',
    title: 'The Coral Post Office',
    subtitle: 'Mail day on the reef',
    paint: paintCoralPost,
    diffs: [
      { x: 192, y: 100, r: 28, label: 'A porthole went dark' },
      { x: 452, y: 166, r: 34, label: 'The clerk lost her cap' },
      { x: 330, y: 168, r: 42, label: 'The big fish changed colour' },
      { x: 258, y: 152, r: 30, label: 'A giant bubble rose' },
      { x: 525, y: 276, r: 30, label: 'The mail flag dropped' },
      { x: 76, y: 320, r: 33, label: 'The anemone changed colour' },
      { x: 92, y: 354, r: 38, label: 'The treasure chest shut' },
      { x: 408, y: 322, r: 34, label: 'The turtle lost his scarf' },
      { x: 150, y: 402, r: 23, label: 'The starfish wandered off' },
      { x: 382, y: 394, r: 32, label: 'The crab left the queue' },
    ],
  },
];
