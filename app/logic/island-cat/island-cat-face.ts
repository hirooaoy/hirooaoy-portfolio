export const catFaceParts = ["outline", "leftEye", "rightEye", "leftPupil", "rightPupil", "nose"] as const;
export type CatFacePart = typeof catFaceParts[number];
type CatFace = Record<CatFacePart, string>;

export const paintedCatFace: CatFace = {
  outline: `M 282 40 C 299 38 311 65 319 94 C 332 90 345 90 357 99
    C 370 72 380 47 393 43 C 412 36 422 70 425 107 L 425 131
    C 441 143 446 163 445 191 C 444 226 423 251 387 269 C 365 283 306 285 271 276
    L 252 251 C 229 237 218 214 221 187 C 221 160 228 140 246 127 C 245 96 258 50 282 40 Z`,
  leftEye: "M 259 178 C 261 165 275 151 291 149 C 305 147 322 164 327 181 C 317 193 302 204 293 204 C 279 203 266 192 259 178 Z",
  rightEye: "M 364 179 C 365 165 378 151 393 149 C 406 146 422 156 429 173 C 424 189 406 201 395 203 C 383 202 370 190 364 179 Z",
  leftPupil: "M 292 149 C 301 157 303 184 295 203 C 287 193 284 160 292 149 Z",
  rightPupil: "M 393 149 C 402 155 405 185 396 202 C 389 192 386 161 393 149 Z",
  nose: "M 339 206 C 344 201 354 202 361 207 C 358 209 354 211 351 213 C 350 218 349 221 346 222 C 345 218 347 214 345 211 C 343 210 340 208 339 206 Z",
};

// Each view shares the painted face's path commands. The ears, cheeks, and
// features have their own contours, so the turn keeps its volume at every angle.
const lookingRight: CatFace = {
  outline: `M 277 43 C 296 35 311 63 320 93 C 338 90 351 92 364 100
    C 374 79 386 56 399 54 C 414 51 419 81 418 111 L 418 129
    C 433 146 440 157 445 184 C 449 214 433 240 396 260 C 372 278 322 287 282 276
    L 252 254 C 232 232 221 208 225 178 C 228 152 236 138 245 124 C 241 94 253 53 277 43 Z`,
  leftEye: "M 283 178 C 286 162 306 148 323 148 C 343 148 357 159 364 175 C 356 190 343 204 329 205 C 311 205 293 194 283 178 Z",
  rightEye: "M 399 172 C 400 157 408 148 416 149 C 425 149 434 159 437 171 C 433 186 424 195 417 198 C 409 194 404 184 399 172 Z",
  leftPupil: "M 335 150 C 344 158 346 186 337 203 C 328 192 327 159 335 150 Z",
  rightPupil: "M 420 150 C 426 156 428 182 422 196 C 415 185 414 162 420 150 Z",
  nose: "M 380 206 C 387 200 395 199 402 203 C 399 206 395 208 392 210 C 391 216 389 219 386 220 C 385 216 387 212 386 210 C 383 208 381 208 380 206 Z",
};

const lookingLeft: CatFace = {
  outline: `M 262 53 C 278 47 286 73 295 98 C 310 92 328 87 345 93
    C 362 68 375 43 392 40 C 409 35 423 69 425 107 L 425 127
    C 439 142 446 162 445 190 C 443 224 419 251 391 267 C 357 283 308 287 273 271
    L 242 251 C 223 233 209 213 213 185 C 216 157 231 138 242 130 C 240 102 244 59 262 53 Z`,
  leftEye: "M 220 176 C 223 161 233 150 242 149 C 252 149 264 160 268 175 C 263 189 251 199 243 199 C 233 198 225 189 220 176 Z",
  rightEye: "M 298 179 C 301 163 317 148 334 148 C 352 146 375 159 380 173 C 371 191 352 206 337 205 C 320 205 306 194 298 179 Z",
  leftPupil: "M 237 150 C 244 155 246 182 240 198 C 234 189 231 163 237 150 Z",
  rightPupil: "M 324 150 C 332 158 334 185 326 203 C 318 192 316 159 324 150 Z",
  nose: "M 261 206 C 266 200 277 200 284 205 C 281 207 277 210 274 212 C 273 217 271 219 268 220 C 267 216 269 213 268 210 C 265 209 262 207 261 206 Z",
};

const coordinate = /-?\d+(?:\.\d+)?/g;
const coordinatesFor = (face: CatFace) =>
  catFaceParts.map((part) => Array.from(face[part].matchAll(coordinate), ([number]) => Number(number)));
const rightCoordinates = coordinatesFor(lookingRight);
const leftCoordinates = coordinatesFor(lookingLeft);

export function drawCatFace(heading: number) {
  if (Math.abs(heading) < 0.001) return catFaceParts.map((part) => paintedCatFace[part]);

  const profile = heading > 0 ? rightCoordinates : leftCoordinates;
  const amount = Math.abs(heading);
  return catFaceParts.map((part, partIndex) => {
    let index = 0;
    return paintedCatFace[part].replace(coordinate, (number) => {
      const front = Number(number);
      return (front + (profile[partIndex][index++] - front) * amount).toFixed(1);
    });
  });
}
