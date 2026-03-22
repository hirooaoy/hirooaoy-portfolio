"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";

const DEFAULT_MEDIA_ASPECT_RATIO = 16 / 9;

const getMediaBounds = (containerWidth: number, containerHeight: number, mediaAspectRatio: number) => {
  if (!containerWidth || !containerHeight) {
    return {
      height: containerHeight,
      left: 0,
      top: 0,
      width: containerWidth,
    };
  }

  const containerAspectRatio = containerWidth / containerHeight;

  if (mediaAspectRatio > containerAspectRatio) {
    const width = containerWidth;
    const height = width / mediaAspectRatio;

    return {
      height,
      left: 0,
      top: (containerHeight - height) / 2,
      width,
    };
  }

  const height = containerHeight;
  const width = height * mediaAspectRatio;

  return {
    height,
    left: (containerWidth - width) / 2,
    top: 0,
    width,
  };
};

type ProjectComparisonThumbnailProps = {
  afterLabel?: string;
  afterSrc: string;
  alt: string;
  beforeLabel?: string;
  beforeSrc: string;
  href: string;
  isDarkMode: boolean;
  onNavigate: () => void;
};

export default function ProjectComparisonThumbnail({
  afterLabel = "New",
  afterSrc,
  alt,
  beforeLabel = "Old",
  beforeSrc,
  href,
  isDarkMode,
  onNavigate,
}: ProjectComparisonThumbnailProps) {
  const [sliderPosition, setSliderPosition] = useState(52);
  const [containerSize, setContainerSize] = useState({ height: 0, width: 0 });
  const [mediaAspectRatio, setMediaAspectRatio] = useState(DEFAULT_MEDIA_ASPECT_RATIO);
  const [isDragging, setIsDragging] = useState(false);
  const boundsRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const pointerStartRef = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);
  const suppressClickRef = useRef(false);

  useEffect(() => {
    if (!boundsRef.current) {
      return;
    }

    const node = boundsRef.current;
    const resizeObserver = new ResizeObserver(([entry]) => {
      if (!entry) {
        return;
      }

      setContainerSize({
        height: entry.contentRect.height,
        width: entry.contentRect.width,
      });
    });

    resizeObserver.observe(node);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  const updateSlider = (clientX: number) => {
    if (!boundsRef.current) {
      return;
    }

    const bounds = boundsRef.current.getBoundingClientRect();
    const mediaBounds = getMediaBounds(bounds.width, bounds.height, mediaAspectRatio);

    if (!mediaBounds.width) {
      return;
    }

    const nextPosition = ((clientX - bounds.left - mediaBounds.left) / mediaBounds.width) * 100;
    const clampedPosition = Math.min(100, Math.max(0, nextPosition));

    setSliderPosition(clampedPosition);
  };

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalHeight, naturalWidth } = event.currentTarget;

    if (naturalWidth && naturalHeight) {
      setMediaAspectRatio(naturalWidth / naturalHeight);
    }
  };

  const mediaBounds = getMediaBounds(containerSize.width, containerSize.height, mediaAspectRatio);
  const sliderOffset = mediaBounds.left + (mediaBounds.width * sliderPosition) / 100;

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!boundsRef.current) {
      return;
    }

    const bounds = boundsRef.current.getBoundingClientRect();

    pointerIdRef.current = event.pointerId;
    pointerStartRef.current = event.clientX;
    dragOffsetRef.current = event.clientX - (bounds.left + sliderOffset);
    suppressClickRef.current = true;
    setIsDragging(true);

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    if (pointerStartRef.current !== null && Math.abs(event.clientX - pointerStartRef.current) > 6) {
      suppressClickRef.current = true;
    }

    event.preventDefault();
    updateSlider(event.clientX - dragOffsetRef.current);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== event.pointerId) {
      return;
    }

    pointerIdRef.current = null;
    pointerStartRef.current = null;
    dragOffsetRef.current = 0;
    setIsDragging(false);

    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
      return;
    }

    onNavigate();
  };

  return (
    <a
      href={href}
      onClick={handleClick}
      onDragStart={(event) => event.preventDefault()}
      draggable={false}
      className="block w-full overflow-hidden rounded-lg transition-all duration-700 cursor-pointer"
    >
      <div
        className={`flex h-full w-full items-center justify-center transition-opacity duration-700 ${isDarkMode ? "bg-zinc-800 group-hover:opacity-90" : "bg-[#EEEEEE] group-hover:opacity-70"}`}
        style={{ aspectRatio: "1280/720" }}
      >
        <div
          ref={boundsRef}
          className="relative select-none overflow-hidden rounded-[15px] transition-transform duration-500 group-hover:scale-105 md:rounded-[20px]"
          style={{ width: "80%", height: "80%" }}
          onDragStart={(event) => event.preventDefault()}
          draggable={false}
        >
          <Image
            src={beforeSrc}
            alt={`${alt} ${beforeLabel.toLowerCase()} version`}
            fill
            sizes="(min-width: 1024px) 800px, 90vw"
            className="pointer-events-none object-contain"
            priority={false}
            draggable={false}
            onLoad={handleImageLoad}
          />

          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 0 0 ${sliderOffset}px)` }}
          >
            <Image
              src={afterSrc}
              alt={`${alt} ${afterLabel.toLowerCase()} version`}
              fill
              sizes="(min-width: 1024px) 800px, 90vw"
              className="object-contain"
              priority={false}
              draggable={false}
              onLoad={handleImageLoad}
            />
          </div>

          <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-black/70 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-white">
            {beforeLabel}
          </div>
          <div className="pointer-events-none absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.24em] text-black">
            {afterLabel}
          </div>

          <div
            className="pointer-events-none absolute"
            style={{
              height: mediaBounds.height,
              left: sliderOffset,
              top: mediaBounds.top,
              transform: "translateX(-50%)",
            }}
          >
            <div className="h-full w-px bg-white/90 shadow-[0_0_0_1px_rgba(15,23,42,0.1)]" />
            <div
              className={`absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-black/78 shadow-[0_10px_24px_rgba(15,23,42,0.28)] ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onDragStart={(event) => event.preventDefault()}
              draggable={false}
              style={{ pointerEvents: "auto", touchAction: "none" }}
            >
              <div className="flex items-center gap-1 text-white">
                <span className="text-sm">‹</span>
                <span className="text-sm">›</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}
