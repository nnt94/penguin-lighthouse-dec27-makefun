// The Penguin on the Night Shift at the Tiny Lighthouse
// One frame, no caption: a very sleepy penguin, far too big for his tiny
// lighthouse, hand-cranks the lamp so three sleepy boats can drift home.
// Drawn programmatically into a raw RGB buffer, PNG-encoded with node:zlib.
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { deflateSync } from "node:zlib";

const W = 1024, H = 1024;
const px = new Uint8Array(W * H * 3);
type C = [number, number, number];
const NAVY: C = [16, 24, 58], NAVY2: C = [38, 52, 102], INK: C = [24, 28, 44];
const CREAM: C = [255, 244, 214], WHITE: C = [250, 250, 246], RED: C = [214, 64, 58];
const TEAL: C = [32, 150, 150], ORANGE: C = [245, 145, 40], GOLD: C = [255, 196, 64];
const SEA: C = [18, 62, 96], SEA2: C = [26, 92, 128], ROCK: C = [70, 76, 96];

function set(x: number, y: number, c: C, a = 1) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = px[i] * (1 - a) + c[0] * a;
  px[i + 1] = px[i + 1] * (1 - a) + c[1] * a;
  px[i + 2] = px[i + 2] * (1 - a) + c[2] * a;
}
function rect(x0: number, y0: number, x1: number, y1: number, c: C, a = 1) {
  for (let y = Math.floor(y0); y < y1; y++) for (let x = Math.floor(x0); x < x1; x++) set(x, y, c, a);
}
function ellipse(cx: number, cy: number, rx: number, ry: number, c: C, a = 1) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (d <= 1) set(x, y, c, a);
    }
}
function ring(cx: number, cy: number, r: number, w: number, c: C, a = 1) {
  for (let y = Math.floor(cy - r - w); y <= cy + r + w; y++)
    for (let x = Math.floor(cx - r - w); x <= cx + r + w; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (Math.abs(d - r) <= w / 2) set(x, y, c, a);
    }
}
function poly(pts: [number, number][], c: C, a = 1) {
  const ys = pts.map(p => p[1]), y0 = Math.floor(Math.min(...ys)), y1 = Math.ceil(Math.max(...ys));
  for (let y = y0; y <= y1; y++) {
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, yy1] = pts[i], [x2, yy2] = pts[(i + 1) % pts.length];
      if ((yy1 <= y && yy2 > y) || (yy2 <= y && yy1 > y))
        xs.push(x1 + (y - yy1) / (yy2 - yy1) * (x2 - x1));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.ceil(xs[i]); x <= xs[i + 1]; x++) set(x, y, c, a);
  }
}
function line(x0: number, y0: number, x1: number, y1: number, w: number, c: C, a = 1) {
  const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i++) ellipse(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w / 2, w / 2, c, a);
}
function curve(pts: [number, number][], w: number, c: C, a = 1) {
  for (let i = 0; i + 1 < pts.length; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w, c, a);
}
// deterministic scatter
let seed = 27012026;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

// ---- sky ----
for (let y = 0; y < 780; y++) {
  const t = y / 780;
  rect(0, y, W, y + 1, [NAVY[0] + (NAVY2[0] - NAVY[0]) * t, NAVY[1] + (NAVY2[1] - NAVY[1]) * t, NAVY[2] + (NAVY2[2] - NAVY[2]) * t]);
}
for (let i = 0; i < 190; i++) {
  const x = rnd() * W, y = rnd() * 640, r = rnd() < 0.12 ? 3.2 : 1.8;
  ellipse(x, y, r, r, CREAM, 0.55 + rnd() * 0.45);
}
// crescent moon, top-left, itself half asleep
ellipse(112, 112, 56, 56, [255, 232, 160]);
ellipse(140, 96, 50, 50, [20, 30, 70]);
curve([[70, 128], [86, 138], [102, 128]], 6, INK); // closed moon eye

// ---- sea ----
rect(0, 770, W, H, SEA);
for (let i = 0; i < 46; i++) {
  const x = rnd() * W, y = 790 + rnd() * 215, len = 26 + rnd() * 60;
  curve([[x, y], [x + len / 2, y - 7], [x + len, y]], 5, SEA2, 0.8);
}

// ---- light beam: warm wedge aimed down onto the sleepy boats ----
poly([[468, 278], [1024, 540], [1024, 1024], [468, 352]], [255, 176, 56], 0.52);
poly([[468, 292], [1024, 640], [1024, 960], [468, 340]], [255, 214, 110], 0.50);
poly([[468, 306], [1024, 720], [1024, 900], [468, 330]], [255, 236, 170], 0.45);
ellipse(820, 930, 230, 46, [255, 214, 120], 0.22); // pool of light on water

// ---- rocky islet ----
poly([[40, 1024], [70, 860], [180, 800], [360, 790], [520, 830], [580, 920], [600, 1024]], ROCK);
poly([[70, 860], [180, 800], [360, 790], [520, 830], [470, 880], [200, 880], [110, 920]], [88, 94, 116]);
ellipse(150, 930, 90, 34, [58, 64, 84]); ellipse(470, 960, 110, 38, [58, 64, 84]);

// ---- tiny lighthouse (tower right of penguin, lamp at penguin head height) ----
// tapered tower with red/white bands, clipped by drawing band quads
const tower: [number, number][] = [[368, 810], [392, 420], [492, 420], [516, 810]];
poly(tower, WHITE);
for (let b = 0; b < 3; b++) {
  const y0 = 470 + b * 118, y1 = y0 + 58;
  const lx = (y: number) => 368 + (810 - y) / 390 * 24, rx = (y: number) => 516 - (810 - y) / 390 * 24;
  poly([[lx(y0), y0], [rx(y0), y0], [rx(y1), y1], [lx(y1), y1]], RED);
}
curve([[368, 810], [392, 420]], 7, INK); curve([[516, 810], [492, 420]], 7, INK);
// little door + window (warm)
poly([[418, 810], [418, 724], [442, 700], [466, 724], [466, 810]], [90, 52, 40]);
ellipse(442, 470, 17, 22, GOLD); ring(442, 470, 19, 6, INK);
// gallery + lamp room
rect(372, 398, 512, 424, INK);
rect(388, 268, 496, 400, [255, 214, 110]);
rect(388, 268, 496, 400, GOLD, 0.35);
for (const x of [388, 424, 460, 496]) rect(x - 5, 262, x + 5, 404, INK);
rect(382, 258, 502, 272, INK); rect(382, 392, 502, 406, INK);
// huge glowing bulb the penguin is keeping alive
ellipse(442, 332, 52, 52, [255, 240, 180]);
ellipse(442, 332, 34, 34, [255, 252, 230]);
ring(442, 332, 52, 7, ORANGE);
ellipse(442, 332, 15, 15, [255, 255, 240]); // bright core, not clock hands
for (let k = 0; k < 8; k++) { // short rays inside the glass
  const a = k * Math.PI / 4 + 0.2;
  line(442 + Math.cos(a) * 38, 332 + Math.sin(a) * 38, 442 + Math.cos(a) * 48, 332 + Math.sin(a) * 48, 6, ORANGE);
}
// roof cone + ball
poly([[366, 262], [442, 168], [518, 262]], RED);
curve([[366, 262], [442, 168], [518, 262]], 7, INK);
ellipse(442, 158, 13, 13, GOLD); ring(442, 158, 13, 5, INK);
// crank wheel beside the tower, low so the flipper reaches down to it
ring(552, 548, 58, 15, [140, 86, 48]);
for (let k = 0; k < 4; k++) {
  const a = k * Math.PI / 4 + 0.4;
  line(552 - Math.cos(a) * 55, 548 - Math.sin(a) * 55, 552 + Math.cos(a) * 55, 548 + Math.sin(a) * 55, 10, [140, 86, 48]);
}
ellipse(552, 548, 15, 15, INK);
line(552, 548, 552, 492, 12, [140, 86, 48]); // crank arm up to the knob
ellipse(552, 488, 16, 16, RED); ring(552, 488, 16, 5, INK); // knob at top of wheel

// ---- sleepy boats in the beam ----
function boat(cx: number, cy: number, s: number, hull: C, sail: C) {
  // droopy sail
  poly([[cx, cy - 118 * s], [cx + 8 * s, cy - 8 * s], [cx + 74 * s, cy - 14 * s]], sail);
  poly([[cx, cy - 118 * s], [cx - 6 * s, cy - 8 * s], [cx - 52 * s, cy - 20 * s]], sail);
  line(cx, cy - 126 * s, cx, cy + 6 * s, 8 * s, [90, 58, 38]);
  ellipse(cx, cy - 132 * s, 9 * s, 9 * s, GOLD); // tiny stern light
  // hull
  poly([[cx - 84 * s, cy], [cx + 88 * s, cy], [cx + 58 * s, cy + 44 * s], [cx - 54 * s, cy + 44 * s]], hull);
  rect(cx - 84 * s, cy - 8 * s, cx + 88 * s, cy + 4 * s, CREAM);
  // closed sleepy eye on hull + rosy cheek
  curve([[cx - 34 * s, cy + 20 * s], [cx - 18 * s, cy + 28 * s], [cx - 2 * s, cy + 20 * s]], 6 * s, WHITE);
  ellipse(cx + 34 * s, cy + 24 * s, 11 * s, 7 * s, [255, 150, 140], 0.8);
  // wake
  curve([[cx - 100 * s, cy + 52 * s], [cx, cy + 64 * s], [cx + 104 * s, cy + 52 * s]], 6, SEA2);
}
function zzz(x: number, y: number, s: number) {
  for (let i = 0; i < 3; i++) {
    const zx = x + i * 30 * s, zy = y - i * 34 * s, z = (15 + i * 7) * s;
    curve([[zx, zy], [zx + z, zy], [zx, zy + z], [zx + z, zy + z]], 6.5 * s, [190, 215, 255]);
  }
}
boat(700, 856, 0.92, [150, 70, 60], CREAM); zzz(742, 706, 0.9);
boat(884, 912, 1.08, TEAL, [255, 226, 190]); zzz(928, 748, 1.0);
boat(618, 946, 0.72, [96, 110, 180], WHITE); zzz(650, 842, 0.7);

// ---- the penguin: BIG, sleepy, on duty ----
const PX = 238, PY = 540;
// feet
ellipse(PX - 66, 806, 52, 20, ORANGE); ellipse(PX + 70, 806, 52, 20, ORANGE);
curve([[PX - 100, 800], [PX - 66, 792], [PX - 34, 800]], 5, INK);
curve([[PX + 38, 800], [PX + 70, 792], [PX + 104, 800]], 5, INK);
// body
ellipse(PX, PY, 152, 232, INK);
ellipse(PX, PY + 62, 104, 168, WHITE); // belly
// left flipper down, holding a steaming mug clear of the body
curve([[PX - 128, PY - 30], [PX - 186, PY + 70], [PX - 176, PY + 150]], 46, INK);
rect(PX - 214, PY + 138, PX - 142, PY + 208, RED);
ring(PX - 132, PY + 173, 19, 10, RED);
ellipse(PX - 178, PY + 140, 36, 10, [120, 72, 44]); // cocoa
curve([[PX - 194, PY + 116], [PX - 206, PY + 92], [PX - 192, PY + 70]], 7, CREAM, 0.9);
curve([[PX - 162, PY + 116], [PX - 150, PY + 92], [PX - 164, PY + 70]], 7, CREAM, 0.9);
// right flipper stretched to the crank knob, tapered so it reads as a flipper
curve([[PX + 116, PY - 56], [PX + 226, PY - 62], [PX + 314, PY - 52]], 38, INK);
ellipse(552, 488, 19, 16, INK); // flipper tip gripping knob atop the wheel
ellipse(556, 486, 9, 9, RED);
// face: white mask, droopy eyelids, tiny yawn
ellipse(PX, PY - 168, 104, 96, WHITE);
// eyes nearly shut: soft downward lid arcs, a sliver of pupil under each
const lid = (cx: number) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([cx - 30 + 60 * t, PY - 188 + Math.sin(t * Math.PI) * 15]); }
  curve(pts, 8, INK);
};
lid(PX - 44); lid(PX + 44); // fully closed, dreaming on duty
ellipse(PX - 82, PY - 118, 20, 12, [255, 150, 140], 0.75);
ellipse(PX + 82, PY - 118, 20, 12, [255, 150, 140], 0.75);
// beak, slightly open mid-yawn
poly([[PX - 30, PY - 138], [PX + 30, PY - 138], [PX, PY - 104]], ORANGE);
ellipse(PX, PY - 112, 13, 10, [140, 60, 50]);
// nightcap: red, flopped over, pompom
poly([[PX - 108, PY - 222], [PX + 104, PY - 222], [PX + 60, PY - 306], [PX - 40, PY - 318]], RED);
curve([[PX - 40, PY - 318], [PX - 130, PY - 300], [PX - 158, PY - 226]], 44, RED);
rect(PX - 112, PY - 238, PX + 108, PY - 208, CREAM);
ellipse(PX - 160, PY - 214, 27, 27, CREAM); ring(PX - 160, PY - 214, 27, 5, [220, 200, 170]);
// scarf, teal with cream stripes, tail blowing
rect(PX - 116, PY - 92, PX + 116, PY - 44, TEAL);
for (let i = 0; i < 4; i++) rect(PX - 116 + i * 62, PY - 92, PX - 92 + i * 62, PY - 44, CREAM);
poly([[PX - 116, PY - 60], [PX - 188, PY - 16], [PX - 172, PY + 34], [PX - 104, PY - 14]], TEAL);
line(PX - 180, PY + 2, PX - 112, PY - 38, 12, CREAM);
for (let i = 0; i < 3; i++) line(PX - 178 + i * 10, PY + 30, PX - 172 + i * 10, PY + 58, 6, TEAL);

// ---- night-shift kit on the rock: thermos + alarm clock, kept apart ----
rect(524, 716, 572, 802, TEAL); rect(532, 694, 564, 720, [200, 205, 215]);
rect(524, 748, 572, 762, CREAM);
ellipse(132, 876, 42, 42, CREAM); ring(132, 876, 42, 10, RED);
ellipse(98, 828, 17, 13, GOLD); ellipse(166, 828, 17, 13, GOLD); // bells
line(132, 876, 132, 846, 7, INK); line(132, 876, 155, 888, 7, INK); // ~3am-ish
ellipse(132, 876, 7, 7, INK);
line(106, 910, 95, 934, 8, INK); line(158, 910, 169, 934, 8, INK);
// penguin's own little Zzz escaping despite duty
zzz(96, 300, 0.85);

// ---- PNG encode (node:zlib only) ----
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c; }
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0; raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1); }
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0)),
]);
const out = process.env.ENTRY_OUT || "/output/entry.png";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
const back = readFileSync(out);
const ok = back.length <= 1048576 && back.readUInt32BE(16) === 1024 && back.readUInt32BE(20) === 1024
  && back[0] === 137 && back[1] === 80 && back[2] === 78 && back[3] === 71;
console.log(`wrote ${out}: ${back.length} bytes, 1024x1024, gate ${ok ? "PASS" : "FAIL"}`);
if (!ok) process.exit(1);
