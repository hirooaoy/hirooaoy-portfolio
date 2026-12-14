export const woodlandDuration = 2850;

type InkLine = {
  path: string;
  weight: number;
  opacity: number;
};

function lines(weight: number, paths: string[], opacity = 1): InkLine[] {
  return paths.map((path) => ({ path, weight, opacity }));
}

const outline = lines(2.8, [
  // The threshold and the inner edges of the two trees define the doorway.
  "M119 491C115 422 122 358 118 299L119 220C154 191 214 157 299 131",
  "M299 131C374 154 438 187 481 217L481 319C477 381 485 444 481 490",
  "M122 492Q207 495 296 492Q397 493 480 490",
  // Roots, trunks, and the two boughs that join at the crown.
  "M36 510Q65 494 72 470C95 430 75 382 88 341C95 315 80 289 85 259C90 229 79 209 71 190L66 162",
  "M70 189C88 206 99 203 109 179C122 152 131 134 142 132",
  "M86 243C104 204 128 186 157 164C190 140 203 120 224 109Q239 96 247 84",
  "M132 179C171 144 195 144 224 125C255 104 273 103 299 88C318 107 340 109 366 128C389 143 420 149 454 177",
  "M564 510Q532 490 523 466C505 418 527 389 514 344C505 313 522 287 515 251C509 220 525 211 534 180L537 160",
  "M520 205Q500 202 492 175C486 152 471 139 462 134",
  "M516 244C494 202 469 187 443 163C418 140 397 124 379 111Q360 98 350 83",
  "M118 460Q100 478 89 496Q77 499 66 512Q91 502 105 506Q123 505 132 493",
  "M481 456Q499 481 511 490Q527 496 535 511Q517 502 498 505Q482 506 470 492",
]);

const branches = lines(1.65, [
  "M87 338C96 310 108 288 94 266Q76 240 54 232",
  "M89 341Q74 339 66 325Q54 309 45 316",
  "M512 344C497 322 497 296 510 273Q525 246 549 236",
  "M516 348C531 337 533 315 550 313",
  "M92 417C101 389 103 360 99 342",
  "M503 418C500 392 496 369 504 348",
  "M117 203Q152 175 174 162Q223 139 263 113",
  "M338 110Q368 137 403 149Q452 173 482 202",
  "M155 133Q164 122 174 105",
  "M201 126Q207 111 196 105",
  "M270 108Q279 93 275 80",
  "M327 108Q315 93 319 79",
  "M410 132Q398 113 406 104",
  "M465 140Q472 143 478 134",
  "M102 185Q98 168 89 167",
  "M494 180Q508 171 518 170",
  "M71 469Q71 453 61 451Q49 449 53 427",
  "M526 469Q537 456 546 456Q554 454 554 436",
  "M57 490Q49 487 47 480Q45 469 47 464",
  "M545 494Q554 489 557 481",
]);

// Each clump uses a different rhythm of broad upper lobes and small lower leaves.
function foliage(cx: number, cy: number, rx: number, ry: number, lobes: number, seed: number) {
  const point = (angle: number, radius: number) =>
    `${(cx + Math.cos(angle) * rx * radius).toFixed(1)} ${(cy + Math.sin(angle) * ry * radius).toFixed(1)}`;
  const start = Math.PI * 0.81;
  const crown = Math.PI * 1.38;
  const underside = 5;
  let path = `M${point(start, 0.83)}`;
  for (let i = 0; i < lobes + underside; i += 1) {
    const upper = i < lobes;
    const turn = upper ? crown / lobes : (Math.PI * 2 - crown) / underside;
    const from = upper ? start + i * turn : start + crown + (i - lobes) * turn;
    const rise = (upper ? 1.2 : 0.95) + Math.sin(i * 2.1 + seed) * 0.16;
    path += `C${point(from + turn * 0.03, rise)} ${point(from + turn * 0.83, rise + 0.17)} ${point(from + turn, 0.83)}`;
  }
  return path;
}

const canopy = lines(2.15, [
  foliage(69, 153, 33, 28, 6, 12),
  foliage(122, 111, 36, 31, 7, 2),
  foliage(186, 82, 34, 30, 7, 21),
  foliage(258, 60, 36, 29, 7, 6),
  foliage(331, 58, 35, 31, 6, 17),
  foliage(406, 80, 36, 31, 7, 8),
  foliage(475, 110, 36, 32, 7, 4),
  foliage(532, 151, 33, 28, 6, 5),
]);

const grain = lines(1.28, [
  "M105 214Q99 236 103 250Q110 272 108 289",
  "M95 361Q92 388 94 395",
  "M95 407Q97 435 86 461Q81 472 72 483",
  "M106 414Q104 441 97 458",
  "M124 185Q137 163 150 154",
  "M161 152Q179 142 191 132",
  "M219 134Q239 122 253 120",
  "M263 120Q281 107 294 101",
  "M308 100Q319 113 335 118",
  "M391 140Q410 148 424 159",
  "M438 165Q455 177 465 190",
  "M500 210Q504 225 502 247",
  "M501 255Q494 274 491 292",
  "M505 357Q514 388 509 410",
  "M508 418Q507 444 521 467",
  "M517 472Q521 486 533 495",
  "M135 226Q202 178 297 144Q390 177 466 224",
  "M135 230Q139 263 134 294",
  "M464 227Q464 264 467 295",
  "M134 369Q138 415 134 478",
  "M467 370Q463 417 467 477",
]);

const leaves = lines(1.65, [
  "M58 232Q41 235 32 226Q46 222 58 232",
  "M57 232Q42 226 45 214Q56 220 57 232",
  "M68 327Q52 329 47 339Q61 341 68 327",
  "M67 324Q50 321 52 309Q64 311 67 324",
  "M548 236Q555 225 570 226Q567 236 548 236",
  "M548 236Q545 222 552 217Q558 227 548 236",
  "M549 313Q557 299 570 303Q565 313 549 313",
  "M549 314Q556 320 565 319Q562 310 549 314",
  "M54 450Q42 450 37 440Q49 440 54 450",
  "M62 453Q69 442 62 434Q56 443 62 453",
  "M547 454Q551 445 567 444Q562 453 547 454",
  "M554 445Q546 437 551 429Q559 437 554 445",
]);

const engraving = lines(1.85, [
  "M298 189L305 230L335 240L306 245L299 282L293 245L264 239L292 231Z",
  "M298 189L298 239L335 240",
  "M299 282L298 239L264 239",
  "M281 219L296 234L315 221L304 237L316 256L299 244L281 256L292 239Z",
  "M299 164L303 170L299 176L295 170Z",
  "M299 384L303 391L299 398L295 391Z",
  "M299 412L303 418L299 424L295 418Z",
  "M299 437L299 458",
]);

const seams = lines(1.25, [
  "M179 193Q176 241 179 289", "M179 376Q176 433 179 488",
  "M238 164Q242 226 238 290", "M238 373Q241 428 238 490",
  "M361 160Q358 223 361 291", "M361 372Q358 429 361 491",
  "M419 185Q420 239 418 291", "M418 372Q420 432 418 488",
], 0.59);

const ground = lines(1.8, [
  "M25 513Q34 510 45 513", "M53 522Q59 519 70 520", "M89 519L104 518",
  "M115 511Q138 508 153 511Q175 509 181 507", "M183 517Q206 515 219 517",
  "M224 504Q244 502 261 504", "M281 511L304 510", "M318 504L355 503",
  "M369 514Q390 516 411 512", "M423 503Q443 502 456 506", "M446 519L471 520",
  "M484 514L505 517", "M523 520Q531 518 541 521", "M554 514L574 513",
  "M53 502Q45 496 46 489", "M144 506Q143 497 150 500Q155 500 156 505",
  "M456 502Q457 495 463 497L467 504", "M554 501Q561 493 569 498",
]);

function hatching(x: number, y: number, stepX: number, stepY: number, slant: number, lengths: number[]) {
  return lines(1.03, lengths.map((length, i) => {
    const startX = x + i * stepX;
    const startY = y + i * stepY;
    return `M${startX} ${startY}q${slant * 0.4} ${length * 0.6} ${slant} ${length}`;
  }), 0.75);
}

const textures = [
  ...hatching(139, 219, 4.9, -3.4, 0.6, [16, 25, 30, 23, 34, 17, 28, 23, 31, 23, 19, 27]),
  ...hatching(202, 179, 5.4, -2.9, -0.4, [21, 14, 23, 18, 31, 22, 16, 14, 20, 26, 16, 23, 22, 15]),
  ...hatching(326, 142, 5.5, 2.0, 0.7, [15, 22, 29, 13, 23, 17, 19, 34, 23, 31, 16, 22, 25, 32, 19]),
  ...hatching(412, 181, 4.9, 3.0, 0.5, [25, 17, 12, 31, 26, 21, 30, 23, 13, 25, 20]),
  ...hatching(140, 480, 5.2, 0.2, -0.45, [-13, -22, -15, -28, -12, -17, -23, -12, -21]),
  ...hatching(390, 482, 5.1, -0.21, 0.5, [-15, -11, -24, -20, -12, -18, -20, -24, -11, -17, -25, -12, -16, -12]),
  ...hatching(96, 208, 3.8, -3.1, -8, [15, 13, 13, 14, 13, 10, 10]),
  ...hatching(476, 191, 3.3, 3.3, 7, [12, 12, 15, 19, 16, 14, 12]),
  ...hatching(80, 472, 2.8, 0.9, -6, [10, 12, 14, 16, 13]),
  ...hatching(510, 470, 2.8, -1, 7, [17, 14, 13, 12, 16, 14]),
  ...lines(1.1, [
    "M70 153l2 1", "M83 146l2 -1", "M120 108l2 1", "M135 118l2 -1", "M185 85l1 2",
    "M202 74l2 2", "M255 58l2 1", "M276 66l1 -1", "M326 54l2 3", "M345 64l1 -1",
    "M400 80l2 1", "M418 89l2 1", "M460 112l2 -1", "M483 121l2 1", "M536 156l2 1",
    "M151 255l-1 17", "M194 230l-1 26", "M209 259l1 21", "M248 245l-1 13",
    "M345 238l-1 17", "M384 256l1 27", "M407 224l-1 31", "M449 263l-1 12",
    "M151 386l-1 37", "M163 442l1 16", "M193 402l-1 15", "M215 417l1 25",
    "M252 413l-1 18", "M341 428l1 24", "M371 387l-1 19", "M404 411l-1 18",
    "M438 401l1 22", "M455 433l-1 16",
  ], 0.72),
];

export function prepareWoodlandSketch() {
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const stages = [
    { ink: outline, start: 0, duration: 880 },
    { ink: branches, start: 440, duration: 940 },
    { ink: canopy, start: 730, duration: 870 },
    { ink: engraving, start: 1240, duration: 380 },
    { ink: grain, start: 1280, duration: 740 },
    { ink: seams, start: 1390, duration: 630 },
    { ink: leaves, start: 1660, duration: 440 },
    { ink: ground, start: 2000, duration: 440 },
    { ink: textures, start: 1930, duration: 920 },
  ];
  const strokes = stages.flatMap((stage) => {
    const measured = stage.ink.map((line) => {
      guide.setAttribute("d", line.path);
      const length = guide.getTotalLength();
      return { ...line, shape: new Path2D(line.path), length, share: Math.sqrt(length) };
    });
    const speed = stage.duration / measured.reduce((total, line) => total + line.share, 0);
    let start = stage.start;
    return measured.map((line) => {
      const duration = speed * line.share;
      const timed = { ...line, start, end: start + duration * 1.18 };
      start += duration;
      return timed;
    });
  });

  return (context: CanvasRenderingContext2D, time: number) => {
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#292117";
    for (const stroke of strokes) {
      if (time <= stroke.start) continue;
      const progress = time >= woodlandDuration ? 1 : Math.min(1, (time - stroke.start) / (stroke.end - stroke.start));
      context.lineWidth = stroke.weight;
      context.globalAlpha = stroke.opacity;
      context.setLineDash(progress < 1 ? [stroke.length * progress, stroke.length] : []);
      context.stroke(stroke.shape);
    }
    context.globalAlpha = 1;
    context.setLineDash([]);
  };
}
