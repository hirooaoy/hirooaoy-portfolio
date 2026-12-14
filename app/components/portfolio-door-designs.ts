export type DoorDrawing = {
  outline: string;
  opening: string;
  // Coordinates refer to the illustration fitted to a 600 × 600 square.
  baseline: number;
  threshold: [left: number, right: number];
  bounds: [left: number, right: number];
  stretch: [left: number, right: number];
};

export type DoorDesign = "woodland" | "fallen-slab";

export const woodlandDoor: DoorDrawing = {
  outline: "M119 491C115 422 122 358 118 299L119 220C154 191 214 157 299 131C374 154 438 187 481 217L481 319C477 381 485 444 481 490C383 495 220 493 119 491Z",
  opening: "M119 491C115 422 122 358 118 299L119 220C154 191 214 157 299 131C374 154 438 187 481 217L481 319C477 381 485 444 481 490C383 495 220 493 119 491Z",
  baseline: 330,
  threshold: [119, 481],
  bounds: [26, 574],
  stretch: [133, 467],
};

export const fallenSlab: DoorDrawing = {
  outline: "M219 208L346 151L359 159L345 269L336 369L330 527L182 508L189 458L194 401L200 332L209 266Z",
  opening: "M214 201L365 150L380 209L378 299L376 396L369 513L183 510L189 418L198 328L208 246Z",
  baseline: 417,
  threshold: [198, 336],
  bounds: [58, 525],
  stretch: [222, 298],
};
