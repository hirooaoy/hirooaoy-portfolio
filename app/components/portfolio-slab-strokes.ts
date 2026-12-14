type Part = "lintel" | "left" | "right" | "face" | "rope" | "ground";
type Mark = "contour" | "detail" | "hatch" | "wash";
export type SlabStroke = { part: Part; mark: Mark; width: number; path: string };

export const sketchStyles = {
  contour: { label: "Contour first", hint: "The silhouette sets the shape, then the cracks and shading fill it in.", duration: 3000 },
  masonry: { label: "Stone by stone", hint: "Each block gets its own edges, chips, and shading before the next begins.", duration: 3200 },
  rising: { label: "Ground up", hint: "The sketch starts at the threshold and works up to the lintel.", duration: 3000 },
  pencil: { label: "Pencil to ink", hint: "Light construction lines guide the darker pen strokes.", duration: 3400 },
  cracks: { label: "Cracks first", hint: "The chips, cracks, and rope appear first, then the stone takes shape around them.", duration: 3100 },
} as const;

export type SketchStyle = keyof typeof sketchStyles;

function strokes(part: Part, mark: Mark, width: number, paths: string[]): SlabStroke[] {
  return paths.map((path) => ({ part, mark, width, path }));
}

function hatches(part: Part, x: number, y: number, stepX: number, stepY: number, slant: number, lengths: number[]) {
  return strokes(part, "hatch", 3.1, lengths.map((length, index) => {
    const startX = x + index * stepX;
    const startY = y + index * stepY;
    return `M${startX} ${startY}l${slant} ${length}`;
  }));
}

export const slabStrokes: SlabStroke[] = [
  ...strokes("lintel", "contour", 5, [
    "M113 189L124 169 140 157 154 143 183 136 188 154 216 135 237 126 249 110 260 98 294 88 323 65 331 57 424 33",
    "M424 33L432 51 445 67 448 78 469 92 472 105 461 132 458 136 435 148 413 155 400 168 368 175",
    "M112 189L119 207 142 218 169 208 192 197 220 193 246 188 274 181 293 170 323 160 350 152 372 144 400 138",
    "M119 205Q147 191 171 183L192 185 209 182 233 180 260 171 280 169 310 154 329 136 350 124 381 117 408 110 432 104 444 91 453 100 468 97",
  ]),
  ...strokes("left", "contour", 5, [
    "M149 218L156 228 153 237 174 250 200 244 212 235 216 219 211 205",
    "M155 231L174 225 194 218 215 219 222 228 212 235 191 237 171 242 155 241Z",
    "M176 247L167 280 160 310 152 339 143 359 138 385 150 393 143 411 127 417 124 437",
    "M208 240L207 273 199 306 199 339 185 387 180 429 176 468 179 504",
    "M125 438L147 432 177 428 187 440 179 463 180 498 170 509 143 510 117 514 106 512 100 507Z",
  ]),
  ...strokes("right", "contour", 4.8, [
    "M429 158L426 171 420 184 437 189 440 197 433 214 414 219 382 213 377 202 384 191",
    "M378 207L405 204 433 207 432 214 413 219 389 217 378 214",
    "M417 220L414 250 417 279 418 306 402 316 402 327 420 322 424 347 430 376 425 386 430 417",
    "M382 216L377 248 378 291 375 334 372 374 373 415 376 463 373 507",
    "M390 511L398 451 422 418 447 408 469 419 473 446 481 505 471 518 437 515 415 510Z",
  ]),
  ...strokes("face", "contour", 5.2, [
    "M220 205L239 192 274 180 304 170 327 160 348 151 359 159",
    "M359 158L353 204 347 248 344 281 339 311 337 350 333 401 331 466 329 526",
    "M329 526L311 530 287 525 263 520 237 517 210 514 183 508",
    "M183 508L187 469 190 429 195 387 200 351 205 316 209 278 214 242 219 205",
    "M374 159L369 210 366 271 363 317 361 368 360 424 360 477 368 507",
  ]),
  ...strokes("ground", "contour", 4.9, [
    "M45 524L66 519 90 516 110 513 142 512 170 510 186 511",
    "M313 529L342 525 367 520 395 515 427 515 454 516 480 514 505 517 527 518",
    "M113 537L120 524 143 517 166 521 173 534 150 542 133 544Z",
    "M364 537L373 533 379 533 381 539 366 541Z",
  ]),
  ...strokes("lintel", "detail", 3.9, [
    "M262 172L279 160 286 150 294 145 303 134 312 123 321 116 327 106 331 98 330 92 341 79 348 72 351 59 354 51",
    "M317 151L334 131 343 125 355 123 374 116",
    "M201 116Q198 110 204 108Q210 107 209 113Q206 116 201 116Z",
    "M267 130Q271 124 274 127Q276 130 270 133Z",
    "M409 83Q411 79 416 77Q421 78 416 83Q411 86 409 83Z",
  ]),
  ...strokes("left", "detail", 3.6, [
    "M153 341L162 336 175 323 182 317 190 318 198 309",
    "M141 385L149 382 154 388 158 401 154 408 145 411",
    "M116 470L109 486 104 498 102 507",
    "M178 286L182 284M177 281L180 281M98 455L103 452",
  ]),
  ...strokes("right", "detail", 4.3, [
    "M394 338L390 354 394 361M402 316L417 306M424 387L428 383",
    "M402 440L424 429 449 425 466 418M449 427L449 454 443 470 446 485 436 502",
    "M385 268L389 267M388 270L386 272M463 370L467 372M447 385L452 386",
  ]),
  ...strokes("face", "detail", 4, [
    "M343 240L341 248 331 253 320 264 315 274 309 279 300 291 288 301 279 312",
    "M245 290L232 302 226 307 238 304 228 315 242 307 248 309 253 304",
    "M203 424L211 417 214 412 223 405 228 399M226 412L234 405 239 396 247 388",
    "M233 515L242 500 255 497 267 487 277 486 282 480 291 480 295 466 293 451 301 441 312 437 326 430",
    "M325 430L329 417 328 402 333 391 326 384 328 370 327 357 333 344 331 333 337 327 335 314 341 303",
    "M346 257L348 268 347 279M222 348L225 342M308 188L307 191M287 216L285 219M290 207L286 212M322 410L320 417M249 446Q256 446 251 451Q245 460 240 455Q242 450 249 446Z",
  ]),
  ...strokes("rope", "detail", 4.6, [
    "M319 283Q309 282 311 273Q311 266 320 263Q330 259 331 270Q334 278 325 285",
    "M320 280L317 298 316 311 311 323M325 281L322 300 321 315 317 329",
    "M304 330Q307 320 316 318Q323 320 323 327Q321 337 312 338Q304 337 304 330Z",
    "M307 328L316 331 322 324M310 338L305 351 294 365 303 350M316 339L312 356 315 379 316 384",
    "M321 338L317 356 320 375M300 351L298 366M312 357L308 374M316 361L322 384",
  ]),
  ...strokes("ground", "detail", 4.5, [
    "M70 520L64 512 70 512 78 518 75 505 79 504 88 514 92 509 99 516",
    "M483 513L488 504 494 504 490 516 500 506 507 509 504 515 513 515",
    "M184 542L192 539 198 540 194 546 183 547ZM331 552L335 549 341 550M439 548L447 549",
    "M99 545L105 548 109 548M271 541L282 542M493 526L502 526",
  ]),
  ...hatches("lintel", 119, 203, 2.6, 0.7, 4, [8, 9, 10, 10, 10, 10, 11, 13, 12, 11]),
  ...hatches("lintel", 354, 128, 3.2, -0.7, -13, [13, 15, 14, 16, 15, 14, 15, 16, 17, 16, 14]),
  ...hatches("lintel", 449, 99, 3.1, 0, 7, [22, 24, 25, 22, 20, 14]),
  ...hatches("lintel", 360, 148, 3.2, -0.9, -8, [11, 15, 15, 17, 17, 15, 14, 15, 16]),
  ...hatches("left", 183, 190, 3, -0.7, 5, [22, 23, 26, 27, 24, 20, 16, 15]),
  ...hatches("left", 216, 190, 2.3, -0.5, -4, [28, 31, 30, 27, 24, 20, 17, 13, 12, 10]),
  ...hatches("left", 190, 236, 2.4, -0.7, -1, [13, 17, 18, 20, 22, 25, 27, 26, 21]),
  ...hatches("left", 170, 439, 2, -0.8, -4, [29, 34, 37, 32, 31, 27, 22]),
  ...hatches("left", 102, 491, 3, -0.3, -2, [15, 17, 17, 15, 15, 14]),
  ...hatches("right", 384, 219, 2.7, -0.3, -3, [24, 23, 21, 17, 16, 14, 13, 12]),
  ...hatches("right", 404, 307, 2.5, -1, -2, [19, 20, 18, 16, 17, 15]),
  ...hatches("right", 428, 500, 3, -1.1, -6, [14, 15, 17, 16, 13, 15, 13]),
  ...hatches("right", 447, 434, 3, -1.5, -2, [14, 16, 16, 14, 13, 12]),
  ...hatches("face", 326, 449, -2.6, -0.1, -5, [21, 16, 13, 17, 21, 22, 20, 21, 20, 18]),
  ...hatches("face", 330, 477, -2.6, 0.2, -1, [15, 16, 13, 13, 15, 17, 14]),
  ...hatches("ground", 154, 527, 2.4, 0.6, -8, [11, 12, 12, 10, 8, 6]),
  ...strokes("lintel", "wash", 21, ["M147 196L180 189 215 190 257 175 297 162 326 142 370 124 405 116 447 107"]),
  ...strokes("left", "wash", 20, ["M223 197L212 239 200 285 191 333 180 400 173 457 169 506"]),
  ...strokes("right", "wash", 20, ["M402 223L394 259 390 313 385 360 383 421 374 484 368 506", "M453 422L454 464 447 506"]),
  ...strokes("face", "wash", 22, ["M366 161L358 225 355 300 352 367 350 418 348 476 346 510", "M239 202L229 229 216 263 206 316 193 378", "M327 440Q287 462 244 513"]),
  ...strokes("rope", "wash", 13, ["M324 269L321 282 318 313 312 332"]),
  ...strokes("ground", "wash", 17, ["M66 521Q168 508 238 521T415 518L540 526"]),
];

export const pencilGuides = [
  "M114 195L426 35L470 99L146 221Z",
  "M171 237L105 512L182 512L218 202M419 174L427 413L481 514L371 508",
  "M218 210L351 148L331 529L183 510Z",
  "M367 155L363 513M82 516Q283 526 520 516",
  "M312 263Q332 254 333 273L321 336L316 383",
];

const parts: Part[] = ["ground", "left", "right", "lintel", "face", "rope"];
const marks: Mark[] = ["contour", "detail", "hatch", "wash"];

export type TimedStroke = {
  shape: Path2D;
  points: DOMPoint[];
  width: number;
  start: number;
  end: number;
};

export function planSlabStrokes(style: SketchStyle) {
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const end = sketchStyles[style].duration;
  const geometry = slabStrokes.map((stroke) => {
    guide.setAttribute("d", stroke.path);
    const length = guide.getTotalLength();
    const count = Math.max(2, Math.ceil(length / 2.5));
    const points = Array.from({ length: count + 1 }, (_, i) => guide.getPointAtLength(length * i / count));
    return { ...stroke, shape: new Path2D(stroke.path), points, length, middle: points[Math.floor(count / 2)].y };
  });
  const sortKey = (stroke: (typeof geometry)[number]) => {
    if (style === "masonry") return parts.indexOf(stroke.part) * 10 + marks.indexOf(stroke.mark);
    if (style === "rising") return (stroke.mark === "wash" ? 750 : 0) + 600 - stroke.middle;
    if (style === "cracks") return ["detail", "contour", "hatch", "wash"].indexOf(stroke.mark);
    return marks.indexOf(stroke.mark);
  };
  const weight = (length: number) => Math.sqrt(Math.max(5, length));
  const totalWeight = geometry.reduce((sum, stroke) => sum + weight(stroke.length), 0);
  const firstInk = style === "pencil" ? 370 : 0;
  const inkWindow = end - firstInk - 210;
  let time = firstInk;

  return geometry.sort((a, b) => sortKey(a) - sortKey(b)).map((stroke) => {
    const span = inkWindow * weight(stroke.length) / totalWeight;
    const start = time;
    time += span;
    return { ...stroke, start, end: start + span * 1.19 } satisfies TimedStroke;
  });
}
