"use client";

import { useId, useImperativeHandle, useRef, type Ref } from "react";
import type { CatPose } from "./cat-motion";
import { catFaceParts, drawCatFace, paintedCatFace, type CatFacePart } from "./island-cat-face";
import { seatedBody, seatedFeet, strideOffsets, wallCatDrawing, type WallRigPose } from "./wall-cat-drawing";

export type { WallRigPose } from "./wall-cat-drawing";

export type IslandCatRig = {
  draw: (pose: CatPose, phase: number, pace: number, direction: number, showFrontTurn?: boolean, wallRig?: WallRigPose) => void;
};

export default function IslandCat({ ref, idPrefix }: { ref: Ref<IslandCatRig>; idPrefix?: string }) {
  const generatedId = useId();
  const id = idPrefix ?? generatedId;
  const shading = `${id}-body`;
  const faceShading = `${id}-face`;
  const eyeShading = `${id}-eyes`;
  const texture = `${id}-texture`;
  const walker = useRef<SVGGElement>(null);
  const front = useRef<SVGGElement>(null);
  const head = useRef<SVGGElement>(null);
  const face = useRef<Partial<Record<CatFacePart, SVGPathElement | null>>>({});
  const body = useRef<SVGPathElement>(null);
  const tail = useRef<SVGPathElement>(null);
  const legs = useRef<(SVGPathElement | null)[]>([]);

  useImperativeHandle(ref, () => ({
    draw(pose, phase, pace, direction, showFrontTurn, wallRig) {
      if (!walker.current || !head.current || !body.current || !tail.current) return;

      if (wallRig) {
        const frame = wallCatDrawing(pose, phase, pace, wallRig);
        front.current?.setAttribute("transform", "scale(0 1)");
        walker.current.setAttribute("transform", "translate(42 37)");
        body.current.setAttribute("d", frame.body);
        tail.current.setAttribute("d", frame.tail);
        head.current.setAttribute("transform", frame.head);
        const facePaths = drawCatFace(frame.heading);
        catFaceParts.forEach((part, index) => face.current[part]?.setAttribute("d", facePaths[index]));
        legs.current.forEach((leg, index) => leg?.setAttribute("d", frame.paws[index]));
        return;
      }

      const { alert, crouch, frontStep, headTurn, reach, shake, stretch, stride, tuck } = pose;
      const gait = pace * (1 - tuck) * (1 - crouch);
      const step = phase * Math.PI * 2;
      const bob = Math.cos(step * 2) * 8 * gait;
      const hipX = 119;
      const hipY = 326 + bob - stretch * 20 + Math.abs(shake) * 9;
      const shoulderX = 267 + stretch * 25;
      const shoulderY = 313 - bob * 0.45 + stretch * 51 + frontStep * 13;
      const seated = (walking: number, resting: number) => walking + (resting - walking) * crouch;

      // Keep a rounded chest visible as the profile turns through the front-facing pose.
      const side = Math.abs(direction);
      const frontProgress = showFrontTurn ? Math.min(1, (1 - side) / 0.63) : 0;
      const frontWidth = frontProgress * frontProgress * (3 - 2 * frontProgress);
      const profile = showFrontTurn ? direction * (1 + 0.45 * (1 - side * side)) : direction;
      front.current?.setAttribute("transform", `translate(246 ${37 + bob * 0.32}) scale(${frontWidth} 1)`);
      walker.current.setAttribute("transform", `translate(246 37) scale(${profile} 1) translate(-204 0)`);
      const walkingBody = [
        [62, hipY + 2],
        [60, hipY - 65, 107, hipY - 99, 162, hipY - 76],
        [207, hipY - 72, shoulderX - 1, shoulderY - 81, shoulderX + 36, shoulderY - 42],
        [shoulderX + 58, shoulderY - 25, shoulderX + 66, shoulderY + 12, shoulderX + 57, shoulderY + 38],
        [shoulderX + 49, shoulderY + 67, shoulderX + 27, shoulderY + 91, shoulderX, shoulderY + 96],
        [shoulderX - 29, shoulderY + 110, 209, hipY + 104, 176, hipY + 103],
        [144, hipY + 105, 109, hipY + 103, 88, hipY + 81],
        [70, hipY + 65, 62, hipY + 49, 59, hipY + 32],
        [57, hipY + 21, 59, hipY + 10, 62, hipY + 2],
      ];
      const contours = walkingBody.map((points, index) => {
        const coordinates = points.map((coordinate, point) => seated(coordinate, seatedBody[index][point]));
        return `${index === 0 ? "M" : "C"} ${coordinates.join(" ")}`;
      });
      body.current.setAttribute("d", `${contours.join(" ")} Z`);

      const tailWave = Math.sin(step) * 23 * gait - stretch * 36 + shake * 43 - alert * 75;
      tail.current.setAttribute("d", `M ${seated(70, 174)} ${seated(hipY + 12, 426)}
        C ${seated(2, 119)} ${seated(hipY + 12, 444)} ${seated(10, 42)} ${seated(hipY - 23, 451)} ${seated(13, 26)} ${seated(hipY - 78 + tailWave, 416)}
        Q ${seated(15, 17)} ${seated(hipY - 100 + tailWave, 391 - alert * 28)} ${seated(37, 33)} ${seated(hipY - 108 + tailWave, 374 - alert * 45)}`);

      const headScale = seated(0.96, 1);
      const headTilt = seated(5, 0) + Math.sin(step) * 4 * gait + stretch * 12 + headTurn * 20 + shake * 19 - reach * 6 - alert * 9;
      const headShift = reach * 11 + headTurn * 48 + shake * 19;
      const headX = 246 + (seated(shoulderX + 19 + headShift, 289) - 204) * direction;
      const headY = 37 + seated(shoulderY - 42 + bob * 0.3, 210);
      const headWidth = headScale * (1 - Math.abs(headTurn) * 0.21);
      head.current.setAttribute("transform", `translate(${headX} ${headY}) rotate(${headTilt * direction}) scale(${headWidth} ${headScale}) translate(-331 -247)`);

      legs.current.forEach((leg, index) => {
        const front = index % 2 === 1;
        const far = index < 2;
        const cycle = (phase + strideOffsets[index]) % 1;
        const swinging = Math.max(0, (cycle - 0.59) / 0.41);
        const swing = cycle < 0.59 ? 1 - 2 * cycle / 0.59 : 2 * swinging - 1;
        const lift = Math.sin(swinging * Math.PI) * (37 + (1 - stride) * 70) * gait;
        const pawReach = index === 3 ? reach : 0;
        const stepDown = front ? frontStep * (far ? 0.69 : 1) : 0;
        const jointX = (front ? shoulderX : hipX) + (far ? 12 : -9);
        const jointY = (front ? shoulderY : hipY) + (far ? 8 : 16);
        const rest = seatedFeet[index];
        const rootX = seated(jointX, rest.rootX);
        const rootY = seated(jointY, rest.rootY);
        const footX = seated(jointX + (front ? 12 + stretch * 52 : -16), rest.x)
          + swing * 42 * gait * stride + (front ? 37 : -28) * tuck + pawReach * 82 + stepDown * 41;
        const footY = seated(far ? 431 : 449, rest.y)
          - lift - tuck * (front ? 49 : 59) - pawReach * 34 + stepDown * 47;
        const elbowX = (rootX + footX) / 2 + (front ? -16 : 28);
        const elbowY = (rootY + footY) / 2 + (front ? 6 : -7);
        leg?.setAttribute("d", `M ${rootX} ${rootY} Q ${elbowX} ${elbowY} ${footX - 9} ${footY - 3} l 9 3`);
      });
    },
  }), []);

  return (
    <svg viewBox="42 37 408 465" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={shading} x2="0" y2="1">
          <stop stopColor="#514d47" />
          <stop offset="1" stopColor="#433f3a" />
        </linearGradient>
        <radialGradient id={faceShading} cx=".46" cy=".53" r=".63">
          <stop stopColor="#55514b" />
          <stop offset="1" stopColor="#433f3a" />
        </radialGradient>
        <linearGradient id={eyeShading} x2="0" y2="1">
          <stop stopColor="#f5e8cc" />
          <stop offset="1" stopColor="#e8d1aa" />
        </linearGradient>
        <filter id={texture} x="-18" y="0" width="540" height="550" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".25" numOctaves="3" seed="7" />
          <feColorMatrix type="saturate" values="0" />
          <feComposite in2="SourceAlpha" operator="in" />
          <feComponentTransfer>
            <feFuncA type="linear" slope=".27" />
          </feComponentTransfer>
          <feBlend in2="SourceGraphic" mode="soft-light" />
        </filter>
      </defs>
      <g filter={`url(#${texture})`}>
        <g ref={front} transform="scale(0 1)">
          <ellipse cy="367" rx="105" ry="85" fill={`url(#${shading})`} />
          <path d="M -43 412 Q -50 432 -44 448 M 43 412 Q 50 432 44 448" fill="none"
            stroke="#49443e" strokeWidth="33" strokeLinecap="round" />
        </g>
        <g ref={walker} data-cat-body strokeLinejoin="round">
          <g fill="none" stroke="#37332f" strokeWidth="31" strokeLinecap="round">
            <path data-cat-paw="far-hind" ref={(node) => { legs.current[0] = node; }} />
            <path data-cat-paw="far-front" ref={(node) => { legs.current[1] = node; }} />
          </g>
          <path ref={tail} data-cat-tail fill="none" stroke="#47423d" strokeWidth="34" strokeLinecap="round" />
          <path ref={body} data-cat-torso fill={`url(#${shading})`} stroke="#38342e" strokeWidth="3" />
          <path data-cat-paw="near-hind" ref={(node) => { legs.current[2] = node; }} fill="none" stroke="#49443e" strokeWidth="37" strokeLinecap="round" />
          <path data-cat-paw="near-front" ref={(node) => { legs.current[3] = node; }} fill="none" stroke="#504a44" strokeWidth="34" strokeLinecap="round" />
        </g>
        <g ref={head} data-cat-head>
          <path ref={(node) => { face.current.outline = node; }} d={paintedCatFace.outline}
            fill={`url(#${faceShading})`} stroke="#3c3934" strokeWidth="2.5" />
          <g fill={`url(#${eyeShading})`}>
            <path ref={(node) => { face.current.leftEye = node; }} d={paintedCatFace.leftEye} />
            <path ref={(node) => { face.current.rightEye = node; }} d={paintedCatFace.rightEye} />
          </g>
          <g fill="#39342e">
            <path ref={(node) => { face.current.leftPupil = node; }} d={paintedCatFace.leftPupil} />
            <path ref={(node) => { face.current.rightPupil = node; }} d={paintedCatFace.rightPupil} />
          </g>
          <path ref={(node) => { face.current.nose = node; }} d={paintedCatFace.nose} fill="#d7c5a9" />
        </g>
      </g>
    </svg>
  );
}
