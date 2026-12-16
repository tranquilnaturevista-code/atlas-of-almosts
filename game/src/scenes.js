// Atlas of Almosts — the three pictures.
// Each scene paints a shared base, then every difference paints itself
// twice: `a` for the Original panel, `b` for the Almost panel. Because
// the diff list is the single source of truth, the click targets can
// never drift away from what is actually drawn.
'use strict';

function paintScene(g, scene, variant) {
  scene.base(g);
  scene.diffs.forEach((d) => (variant ? d.b : d.a)(g));
}

const SCENES = [
  {
    id: 'observatory-ridge',
    title: 'Observatory Ridge',
    subtitle: 'Dusk settles over the little observatory. Eight things are almost right.',
    par: 150,
    base(g) {
      skyGrad(g, [[0, '#141b38'], [0.55, '#2c3560'], [0.82, '#7a4a63'], [1, '#c97b5a']]);
      starField(g, 11, 140, 330);
      sparkle(g, 96, 210, 9, 'rgba(255,255,255,0.85)');
      sparkle(g, 520, 140, 7, 'rgba(255,255,255,0.7)');
      // Far mountain silhouette.
      poly(g, [[0, 392], [90, 302], [172, 358], [262, 292], [352, 352], [452, 302],
               [542, 362], [642, 306], [732, 358], [800, 318], [800, 600], [0, 600]], '#232a4a');
      hill(g, 448, 24, '#1d3833', 7);
      hill(g, 522, 16, '#14261e', 9);
      // Winding path from the observatory door.
      curve(g, [[330, 482], [372, 522], [428, 556], [478, 600]], 'rgba(160,128,92,0.55)', 30);
      curve(g, [[330, 482], [372, 522], [428, 556], [478, 600]], 'rgba(196,164,118,0.5)', 15);
      // Observatory tower and dome.
      rrect(g, 252, 318, 136, 164, 10, '#d8cfc0');
      rrect(g, 356, 318, 32, 164, 10, 'rgba(60,50,80,0.16)');
      for (let y = 352; y < 470; y += 30) line(g, 258, y, 382, y, 'rgba(90,80,90,0.18)', 2);
      g.beginPath();
      g.arc(320, 322, 84, Math.PI, 0);
      g.closePath();
      g.fillStyle = '#3f6d7a';
      g.fill();
      for (let i = -2; i <= 2; i++) {
        curve(g, [[320 + i * 34, 322], [320 + i * 26, 272], [320 + i * 8, 242]],
              'rgba(16,40,50,0.35)', 3);
      }
      poly(g, [[336, 246], [372, 254], [362, 322], [330, 322]], '#10182e'); // dome slit
      line(g, 320, 240, 320, 182, '#1c1c26', 4); // flag pole (pennant is a diff)
      circ(g, 320, 392, 14, '#ffd98a'); // round window, always lit
      line(g, 306, 392, 334, 392, '#5a4632', 3);
      line(g, 320, 378, 320, 406, '#5a4632', 3);
      rrect(g, 298, 414, 44, 68, 18, '#5a3d26'); // door
      circ(g, 332, 450, 3.5, '#e8c15a');
      // Cottage on the right.
      rrect(g, 566, 408, 138, 90, 6, '#e6d7bd');
      poly(g, [[552, 414], [635, 356], [718, 414]], '#7a3b2e');
      rrect(g, 668, 360, 22, 46, 3, '#9a8d7d');
      ell(g, 682, 344, 11, 8, 'rgba(240,240,245,0.4)');
      ell(g, 694, 326, 14, 10, 'rgba(240,240,245,0.3)');
      ell(g, 710, 304, 18, 12, 'rgba(240,240,245,0.22)');
      rrect(g, 620, 442, 36, 56, 4, '#4e5d3a');
      circ(g, 648, 472, 3, '#e8c15a');
      // Pines, fence, fireflies.
      pine(g, 150, 498, 0.95, '#1c4636');
      pine(g, 212, 460, 0.7, '#24523e');
      pine(g, 498, 458, 0.75, '#1c4636');
      pine(g, 738, 478, 1.15, '#1c4636');
      pine(g, 700, 512, 0.8, '#24523e');
      pine(g, 78, 524, 1.55, '#173d2e'); // the owl's tree
      line(g, 84, 452, 132, 440, '#4a3220', 6); // owl branch
      for (let x = 96; x <= 216; x += 30) rrect(g, x, 540, 6, 26, 2, '#5d4630');
      line(g, 92, 548, 226, 548, '#5d4630', 4);
      const r = rng(23);
      for (let i = 0; i < 16; i++) circ(g, 40 + r() * 720, 470 + r() * 110, 2, 'rgba(255,226,140,0.8)');
      tuft(g, 262, 512, 1.1, '#2a5a44');
      tuft(g, 560, 536, 1.2, '#2a5a44');
      tuft(g, 120, 574, 1.3, '#224e3a');
      // The always-amber lantern on the left of the path.
      line(g, 238, 522, 238, 478, '#2b2b33', 5);
      glow(g, 238, 468, 42, 'rgba(255,190,90,0.4)');
      rrect(g, 228, 456, 20, 24, 4, '#ffca6a');
      poly(g, [[224, 458], [252, 458], [238, 446]], '#2b2b33');
    },
    diffs: [
      { x: 664, y: 104, r: 46, name: 'the moon',
        a(g) { glow(g, 664, 104, 86, 'rgba(246,234,210,0.35)');
               circ(g, 664, 104, 30, '#f6ead2');
               circ(g, 652, 94, 6, 'rgba(190,170,140,0.55)');
               circ(g, 676, 116, 4.5, 'rgba(190,170,140,0.55)'); },
        b(g) { glow(g, 664, 104, 86, 'rgba(246,234,210,0.3)');
               g.beginPath();
               g.arc(664, 104, 30, -Math.PI / 2, Math.PI / 2);
               g.closePath();
               g.fillStyle = '#f6ead2';
               g.fill(); } },
      { x: 368, y: 268, r: 48, name: 'the telescope',
        a(g) { line(g, 340, 304, 394, 246, '#c9a227', 14);
               line(g, 384, 258, 398, 242, '#8a6d1a', 18);
               circ(g, 340, 304, 7, '#5a4632');
               line(g, 340, 304, 328, 322, '#5a4632', 6); },
        b(g) { line(g, 342, 304, 366, 236, '#c9a227', 14);
               line(g, 362, 252, 368, 232, '#8a6d1a', 18);
               circ(g, 342, 304, 7, '#5a4632');
               line(g, 342, 304, 330, 322, '#5a4632', 6); } },
      { x: 340, y: 190, r: 32, name: 'the pennant',
        a(g) { poly(g, [[320, 182], [358, 190], [320, 199]], '#c63d3d'); },
        b(g) { poly(g, [[320, 182], [358, 190], [320, 199]], '#2a9d8f'); } },
      { x: 150, y: 94, r: 44, name: 'the shooting star',
        a(g) { line(g, 104, 68, 176, 112, 'rgba(255,255,255,0.9)', 3.5);
               line(g, 118, 66, 176, 108, 'rgba(190,220,255,0.55)', 2);
               sparkle(g, 182, 116, 11, '#ffffff'); },
        b(g) { circ(g, 150, 94, 2.4, '#ffffff'); } },
      { x: 592, y: 446, r: 32, name: 'the cottage window',
        a(g) { glow(g, 592, 446, 48, 'rgba(255,205,110,0.45)');
               rrect(g, 576, 428, 32, 36, 3, '#ffd98a');
               line(g, 592, 428, 592, 464, '#5a4632', 3);
               line(g, 576, 446, 608, 446, '#5a4632', 3); },
        b(g) { rrect(g, 576, 428, 32, 36, 3, '#26304a');
               line(g, 592, 428, 592, 464, '#5a4632', 3);
               line(g, 576, 446, 608, 446, '#5a4632', 3); } },
      { x: 122, y: 420, r: 36, name: 'the owl',
        a(g) { ell(g, 122, 420, 15, 19, '#8a6238');
               ell(g, 122, 428, 9, 12, '#e6d7bd');
               circ(g, 116, 410, 6.5, '#f6ead2');
               circ(g, 128, 410, 6.5, '#f6ead2');
               circ(g, 116, 410, 3, '#1c1c26');
               circ(g, 128, 410, 3, '#1c1c26');
               poly(g, [[118, 416], [126, 416], [122, 421]], '#e8a13a'); },
        b(g) { ell(g, 112, 434, 12, 6, '#24523e', -0.5);
               ell(g, 130, 432, 12, 6, '#2a5a44', 0.5); } },
      { x: 508, y: 514, r: 42, name: 'the extra pine',
        a(g) { pine(g, 508, 532, 0.95, '#1c4636'); },
        b(g) { ell(g, 508, 522, 30, 17, '#24523e');
               ell(g, 488, 530, 20, 13, '#2a5a44');
               circ(g, 496, 518, 3.5, '#c63d3d');
               circ(g, 518, 526, 3.5, '#c63d3d'); } },
      { x: 452, y: 470, r: 34, name: 'the path lantern',
        a(g) { line(g, 452, 512, 452, 478, '#2b2b33', 5);
               glow(g, 452, 468, 44, 'rgba(255,190,90,0.42)');
               rrect(g, 442, 456, 20, 24, 4, '#ffca6a');
               poly(g, [[438, 458], [466, 458], [452, 446]], '#2b2b33'); },
        b(g) { line(g, 452, 512, 452, 478, '#2b2b33', 5);
               glow(g, 452, 468, 44, 'rgba(90,220,205,0.4)');
               rrect(g, 442, 456, 20, 24, 4, '#7fe3d4');
               poly(g, [[438, 458], [466, 458], [452, 446]], '#2b2b33'); } },
    ],
  },
  {
    id: 'caravan-oasis',
    title: 'Caravan Oasis',
    subtitle: 'Morning at the watering hole. Nine details have wandered off.',
    par: 180,
    base(g) {
      skyGrad(g, [[0, '#8fd4ee'], [0.6, '#cdeef5'], [1, '#fdf0d0']]);
      glow(g, 104, 92, 110, 'rgba(255,217,77,0.55)');
      circ(g, 104, 92, 34, '#ffd94d');
      circ(g, 104, 92, 27, '#ffe27a');
      cloud(g, 252, 66, 0.7, 'rgba(255,255,255,0.9)');
      bird(g, 556, 96, 1, '#3a5a6e');
      bird(g, 602, 76, 0.8, '#3a5a6e');
      hill(g, 348, 30, '#f0cf9a', 3);
      hill(g, 432, 24, '#eabd7f', 5);
      hill(g, 524, 14, '#e2a964', 8);
      // The pond.
      ell(g, 300, 490, 182, 45, '#3fb8b2');
      ell(g, 300, 486, 152, 35, '#63cfc6');
      curve(g, [[196, 482], [240, 474], [286, 482]], 'rgba(255,255,255,0.65)', 3);
      curve(g, [[330, 498], [372, 490], [414, 498]], 'rgba(255,255,255,0.55)', 3);
      sparkle(g, 262, 478, 8, 'rgba(255,255,255,0.9)');
      ell(g, 238, 482, 17, 6, '#2e8b57'); // a plain lily pad
      // Palms around the water.
      palm(g, 128, 496, 1.05);
      palm(g, 486, 472, 1.15); // crown near (511, 352) — coconuts are a diff
      palm(g, 578, 490, 0.85, '#359e63');
      tuft(g, 156, 516, 1.2, '#7a9a4e');
      tuft(g, 448, 522, 1.1, '#7a9a4e');
      // Tent: right stripe and doorway are fixed, left stripe is a diff.
      poly(g, [[612, 474], [682, 372], [752, 474]], '#f3e2c2');
      line(g, 682, 378, 730, 472, 'rgba(198,91,63,0.85)', 11);
      line(g, 682, 372, 682, 342, '#8a6238', 4);
      poly(g, [[682, 342], [708, 349], [682, 356]], '#c65b3f');
      poly(g, [[658, 474], [682, 418], [706, 474]], '#5a3d26');
      rrect(g, 714, 486, 34, 30, 3, '#a9763f'); // crates
      rrect(g, 722, 460, 28, 26, 3, '#bd8a4c');
      line(g, 714, 501, 748, 501, 'rgba(90,61,38,0.5)', 3);
      // Standing camel (saddle blanket is a diff).
      line(g, 172, 430, 166, 472, '#b57e46', 10);
      line(g, 190, 434, 196, 474, '#c98d54', 10);
      line(g, 228, 434, 222, 474, '#b57e46', 10);
      line(g, 244, 430, 252, 472, '#c98d54', 10);
      curve(g, [[152, 402], [138, 428], [144, 452]], '#b57e46', 6); // tail
      ell(g, 205, 410, 54, 31, '#c98d54');
      ell(g, 205, 384, 27, 19, '#c98d54'); // hump
      curve(g, [[246, 400], [272, 366], [284, 348]], '#c98d54', 21); // neck
      ell(g, 296, 342, 20, 12, '#c98d54', 0.25);
      ell(g, 312, 350, 10, 7, '#bd8a4c', 0.4);
      circ(g, 292, 338, 3, '#2b1c10');
      poly(g, [[282, 330], [288, 318], [294, 330]], '#b57e46'); // ear
      line(g, 284, 356, 262, 402, '#8a3b3b', 4); // lead rope
      // Kneeling camel by the tent.
      ell(g, 552, 478, 34, 19, '#bd8a4c');
      ell(g, 552, 462, 17, 12, '#bd8a4c');
      curve(g, [[580, 470], [594, 448], [600, 436]], '#bd8a4c', 14);
      ell(g, 608, 432, 13, 8, '#bd8a4c', 0.25);
      circ(g, 606, 429, 2.2, '#2b1c10');
      // Rug in the foreground (centre diamond is a diff).
      poly(g, [[330, 546], [472, 546], [498, 584], [304, 584]], '#a63d40');
      poly(g, [[344, 552], [458, 552], [478, 578], [324, 578]], '#c65b3f');
      poly(g, [[356, 556], [446, 556], [460, 574], [342, 574]], '#8a3438');
      // Cactus on the left (its flower is a diff).
      rrect(g, 58, 452, 28, 86, 14, '#3e7d4e');
      rrect(g, 30, 478, 16, 40, 8, '#3e7d4e');
      rrect(g, 30, 478, 34, 15, 7, '#3e7d4e');
      rrect(g, 96, 466, 16, 44, 8, '#357046');
      rrect(g, 80, 466, 32, 15, 7, '#357046');
      for (let y = 466; y < 530; y += 14) circ(g, 72, y, 2, 'rgba(255,255,255,0.5)');
      rock(g, 660, 540, 0.8, '#c99a63');
      tuft(g, 620, 566, 1.2, '#7a9a4e');
      tuft(g, 196, 560, 1.1, '#7a9a4e');
    },
    diffs: [
      { x: 408, y: 88, r: 50, name: 'the cloud',
        a(g) { cloud(g, 408, 88, 1, 'rgba(255,255,255,0.95)'); },
        b(g) { ell(g, 408, 92, 44, 8, 'rgba(255,255,255,0.55)');
               ell(g, 392, 84, 26, 6, 'rgba(255,255,255,0.45)'); } },
      { x: 650, y: 106, r: 32, name: 'the third bird',
        a(g) { bird(g, 650, 106, 1.05, '#3a5a6e'); },
        b(g) { /* an empty sky where a bird almost is */ } },
      { x: 508, y: 366, r: 30, name: 'the coconuts',
        a(g) { circ(g, 498, 364, 9, '#7a5230');
               circ(g, 515, 368, 9, '#8a6238');
               circ(g, 507, 377, 8, '#6e4a2a'); },
        b(g) { circ(g, 507, 368, 9, '#7a5230'); } },
      { x: 646, y: 428, r: 40, name: 'the tent stripe',
        a(g) { line(g, 682, 378, 634, 472, 'rgba(198,91,63,0.9)', 11); },
        b(g) { line(g, 682, 378, 634, 472, 'rgba(63,122,198,0.9)', 11); } },
      { x: 205, y: 396, r: 42, name: 'the saddle blanket',
        a(g) { rrect(g, 176, 378, 58, 36, 6, '#b83a3a');
               poly(g, [[205, 384], [218, 396], [205, 408], [192, 396]], '#e8c15a'); },
        b(g) { rrect(g, 176, 378, 58, 36, 6, '#5b3a8a');
               poly(g, [[205, 384], [218, 396], [205, 408], [192, 396]], '#e8c15a'); } },
      { x: 548, y: 512, r: 36, name: 'the water jars',
        a(g) { jar(g, 516, 524); jar(g, 548, 530); jar(g, 580, 524); },
        b(g) { jar(g, 516, 524); jar(g, 580, 524);
               ell(g, 548, 530, 13, 5, '#a9763f'); } },
      { x: 368, y: 494, r: 30, name: 'the lily flower',
        a(g) { ell(g, 368, 498, 19, 7, '#2e8b57');
               for (let i = 0; i < 5; i++) {
                 const a = (i / 5) * Math.PI * 2;
                 ell(g, 368 + Math.cos(a) * 7, 488 + Math.sin(a) * 5, 6, 4, '#ff9fb8', a);
               }
               circ(g, 368, 488, 4, '#ffd94d'); },
        b(g) { ell(g, 368, 498, 19, 7, '#2e8b57'); } },
      { x: 72, y: 444, r: 28, name: 'the cactus flower',
        a(g) { for (let i = 0; i < 6; i++) {
                 const a = (i / 6) * Math.PI * 2;
                 ell(g, 72 + Math.cos(a) * 9, 442 + Math.sin(a) * 8, 7, 5, '#ff7d9c', a);
               }
               circ(g, 72, 442, 5, '#ffd94d'); },
        b(g) { ell(g, 72, 446, 6, 8, '#357046'); } },
      { x: 401, y: 565, r: 32, name: 'the rug diamond',
        a(g) { poly(g, [[401, 552], [424, 565], [401, 578], [378, 565]], '#e8c15a'); },
        b(g) { poly(g, [[401, 552], [424, 565], [401, 578], [378, 565]], '#2a9d8f'); } },
    ],
  },
  {
    id: 'coral-post-office',
    title: 'Coral Post Office',
    subtitle: 'Underwater mail, delivered daily. Ten stamps are out of place.',
    par: 210,
    base(g) {
      skyGrad(g, [[0, '#0a4a66'], [0.6, '#0f7186'], [1, '#1a9a94']]);
      // Sunlight shafts.
      poly(g, [[110, 0], [196, 0], [116, 430], [36, 430]], 'rgba(255,255,230,0.07)');
      poly(g, [[330, 0], [392, 0], [356, 400], [292, 400]], 'rgba(255,255,230,0.06)');
      poly(g, [[596, 0], [668, 0], [676, 420], [600, 420]], 'rgba(255,255,230,0.07)');
      const r = rng(41);
      for (let i = 0; i < 40; i++) circ(g, r() * W, r() * 480, 1.6, 'rgba(220,250,255,0.35)');
      hill(g, 446, 22, '#0d5a66', 12); // distant reef
      hill(g, 520, 13, '#e8d29a', 4); // sand
      ell(g, 150, 560, 26, 7, 'rgba(190,160,100,0.5)');
      ell(g, 640, 572, 34, 8, 'rgba(190,160,100,0.5)');
      // The post office itself.
      rrect(g, 308, 318, 204, 188, 14, '#e8b4a0');
      rrect(g, 466, 318, 46, 188, 14, 'rgba(120,60,70,0.14)');
      const speck = rng(7);
      for (let i = 0; i < 26; i++) {
        circ(g, 320 + speck() * 180, 332 + speck() * 160, 2.4, 'rgba(170,100,90,0.35)');
      }
      for (let x = 326; x <= 494; x += 28) circ(g, x, 320, 27, '#c65b6e'); // shell roof
      for (let x = 326; x <= 494; x += 28) circ(g, x, 312, 20, '#d9738a');
      rrect(g, 382, 408, 56, 98, 26, '#6e4a2f'); // arched door
      circ(g, 410, 438, 11, '#bfe8ef');
      circ(g, 428, 462, 3.5, '#e8c15a');
      ell(g, 410, 512, 44, 9, '#c9a06a'); // step
      circ(g, 352, 384, 17, '#8a5a3a'); // left porthole, always lit
      circ(g, 352, 384, 13, '#ffd98a');
      line(g, 384, 304, 384, 330, '#6e4a2f', 5); // sign posts (sign is a diff)
      line(g, 436, 304, 436, 330, '#6e4a2f', 5);
      rrect(g, 358, 262, 104, 46, 9, '#f6ead2'); // sign board
      rrect(g, 358, 262, 104, 46, 9, 'rgba(0,0,0,0)');
      // Mailbox post and box (its flag is a diff).
      line(g, 262, 506, 262, 452, '#6e4a2f', 7);
      rrect(g, 230, 414, 64, 40, 11, '#3f7ac6');
      rrect(g, 242, 428, 40, 6, 3, '#2b5a96');
      circ(g, 262, 446, 3.5, '#e8c15a');
      // Fish school (one fish changes colour).
      fish(g, 122, 142, 0.9, '#35b5a8');
      fish(g, 196, 108, 0.75, '#ffd94d');
      fish(g, 256, 162, 0.65, '#35b5a8');
      fish(g, 566, 112, 0.7, '#ff9fb8', -1);
      fish(g, 626, 214, 0.8, '#35b5a8', -1);
      // Turtle courier (its cap is a diff).
      ell(g, 604, 176, 20, 9, '#6fae7a', 0.7); // flippers
      ell(g, 690, 178, 20, 9, '#6fae7a', -0.7);
      ell(g, 648, 150, 47, 31, '#4e8d5a'); // shell
      ell(g, 648, 146, 36, 22, '#5da068');
      circ(g, 632, 140, 9, 'rgba(30,80,45,0.45)');
      circ(g, 660, 152, 11, 'rgba(30,80,45,0.45)');
      circ(g, 644, 162, 7, 'rgba(30,80,45,0.45)');
      circ(g, 702, 142, 14, '#7ab884'); // head
      circ(g, 707, 138, 2.8, '#10222e');
      ell(g, 648, 186, 30, 9, '#e8dcc0'); // belly
      // Seaweed, anemones, rocks.
      seaweed(g, 752, 552, 1.15);
      seaweed(g, 40, 556, 0.95);
      seaweed(g, 548, 540, 0.8);
      rock(g, 706, 516, 1.05, '#7a8a8e'); // the crab's rock
      rock(g, 88, 486, 1.1, '#6e7f84'); // under the staghorn coral
      rock(g, 118, 500, 0.8, '#7a8a8e'); // bubble vent
      circ(g, 296, 532, 6, '#ff9fb8');
      circ(g, 312, 538, 5, '#c65b6e');
      circ(g, 530, 556, 6, '#ff9fb8');
      sparkle(g, 486, 196, 8, 'rgba(255,255,255,0.75)');
      sparkle(g, 150, 300, 7, 'rgba(255,255,255,0.6)');
    },
    diffs: [
      { x: 410, y: 285, r: 42, name: 'the sign envelope',
        a(g) { envelope(g, 410, 285, '#c63d3d'); },
        b(g) { envelope(g, 410, 285, '#3f7ac6'); } },
      { x: 462, y: 384, r: 32, name: 'the right porthole',
        a(g) { glow(g, 462, 384, 44, 'rgba(255,205,110,0.4)');
               circ(g, 462, 384, 17, '#8a5a3a');
               circ(g, 462, 384, 13, '#ffd98a'); },
        b(g) { circ(g, 462, 384, 17, '#8a5a3a');
               circ(g, 462, 384, 13, '#1d3a52'); } },
      { x: 304, y: 408, r: 32, name: 'the mailbox flag',
        a(g) { line(g, 298, 430, 298, 392, '#8a8a92', 4);
               rrect(g, 298, 390, 22, 15, 3, '#c63d3d'); },
        b(g) { line(g, 298, 430, 298, 392, '#8a8a92', 4);
               rrect(g, 298, 424, 22, 15, 3, '#c63d3d'); } },
      { x: 168, y: 212, r: 40, name: 'the orange fish',
        a(g) { fish(g, 168, 212, 0.95, '#ff8c42'); },
        b(g) { fish(g, 168, 212, 0.95, '#9b5de5'); } },
      { x: 702, y: 122, r: 30, name: "the turtle's cap",
        a(g) { g.beginPath();
               g.arc(702, 132, 15, Math.PI, 0);
               g.closePath();
               g.fillStyle = '#3f7ac6';
               g.fill();
               rrect(g, 700, 128, 24, 6, 3, '#2b5a96');
               circ(g, 702, 118, 4, '#e8c15a'); },
        b(g) { bubble(g, 712, 116, 6); } },
      { x: 118, y: 424, r: 42, name: 'the bubble column',
        a(g) { bubble(g, 118, 468, 7);
               bubble(g, 108, 442, 9);
               bubble(g, 122, 414, 11);
               bubble(g, 110, 384, 8);
               bubble(g, 120, 358, 6); },
        b(g) { bubble(g, 118, 468, 7);
               bubble(g, 110, 444, 8); } },
      { x: 88, y: 444, r: 52, name: 'the staghorn coral',
        a(g) { staghorn(g, '#ff8fab'); },
        b(g) { staghorn(g, '#9b5de5'); } },
      { x: 198, y: 548, r: 40, name: 'the clam',
        a(g) { ell(g, 198, 556, 34, 15, '#c98bb8');
               ell(g, 190, 532, 32, 14, '#e0a8cc', -0.5);
               glow(g, 200, 546, 30, 'rgba(255,255,255,0.55)');
               circ(g, 200, 546, 9, '#fdf6ec');
               circ(g, 197, 543, 3, '#ffffff'); },
        b(g) { ell(g, 198, 552, 34, 16, '#c98bb8');
               curve(g, [[168, 548], [198, 540], [228, 548]], 'rgba(120,60,110,0.5)', 3); } },
      { x: 604, y: 550, r: 32, name: 'the starfish',
        a(g) { star5(g, 604, 550, 24, '#ff8c42', -Math.PI / 2 + 0.3);
               circ(g, 604, 550, 3.5, '#e8c15a');
               circ(g, 596, 542, 2.4, '#e8c15a');
               circ(g, 613, 556, 2.4, '#e8c15a'); },
        b(g) { ell(g, 604, 554, 15, 9, '#f2d8c9');
               curve(g, [[594, 554], [604, 546], [614, 554]], 'rgba(170,120,100,0.6)', 2.5); } },
      { x: 706, y: 484, r: 38, name: 'the crab',
        a(g) { for (let i = -1; i <= 1; i++) {
                 line(g, 692, 492 + i * 5, 668, 502 + i * 7, '#c63d3d', 4);
                 line(g, 720, 492 + i * 5, 744, 502 + i * 7, '#c63d3d', 4);
               }
               ell(g, 706, 488, 21, 14, '#e05252');
               circ(g, 678, 472, 11, '#e05252');
               circ(g, 734, 472, 11, '#e05252');
               line(g, 690, 482, 680, 476, '#c63d3d', 6);
               line(g, 722, 482, 732, 476, '#c63d3d', 6);
               line(g, 698, 476, 696, 462, '#c63d3d', 3);
               line(g, 714, 476, 716, 462, '#c63d3d', 3);
               circ(g, 696, 460, 4.5, '#ffffff');
               circ(g, 716, 460, 4.5, '#ffffff');
               circ(g, 696, 460, 2.2, '#10222e');
               circ(g, 716, 460, 2.2, '#10222e'); },
        b(g) { ell(g, 706, 500, 13, 8, '#f2d8c9');
               curve(g, [[697, 500], [706, 493], [715, 500]], 'rgba(170,120,100,0.6)', 2.5); } },
    ],
  },
];

// Small shared props used by the scenes above.
function jar(g, x, y) {
  ell(g, x, y, 13, 16, '#b5651d');
  rrect(g, x - 6, y - 24, 12, 10, 3, '#a0522d');
  ell(g, x, y - 25, 8, 3.5, '#8a4526');
  curve(g, [[x - 12, y - 4], [x, y + 2], [x + 12, y - 4]], 'rgba(255,220,180,0.55)', 3);
}

function envelope(g, x, y, color) {
  rrect(g, x - 30, y - 19, 60, 38, 4, color);
  poly(g, [[x - 30, y - 19], [x + 30, y - 19], [x, y + 6]], 'rgba(255,255,255,0.35)');
  circ(g, x, y + 2, 6, '#e8c15a');
}

function seaweed(g, x, y, s) {
  for (let i = -1; i <= 1; i++) {
    curve(g, [[x + i * 12 * s, y], [x + i * 18 * s, y - 44 * s], [x + i * 10 * s, y - 88 * s]],
          i ? '#2e8b57' : '#359e63', 7 * s);
  }
}

function staghorn(g, color) {
  curve(g, [[88, 486], [86, 448], [80, 416]], color, 10);
  curve(g, [[86, 456], [62, 436], [52, 410]], color, 8);
  curve(g, [[87, 444], [112, 428], [122, 404]], color, 8);
  curve(g, [[80, 420], [66, 402], [64, 384]], color, 6);
  curve(g, [[112, 430], [130, 420], [138, 402]], color, 6);
  circ(g, 80, 414, 6, color);
  circ(g, 52, 408, 5, color);
  circ(g, 122, 402, 5, color);
}
