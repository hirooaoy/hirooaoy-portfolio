"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import captainCat from "../../public/book-studies/captain-cat-direction.webp";
import styles from "./about-editorial.module.css";

type InlinePreviewProps = {
  name: ReactNode;
  punctuation?: string;
} & (
  | { href: string; image: string; alt?: never; diagram?: never }
  | { href?: never; image: StaticImageData; alt: string; diagram?: never }
  | { href?: never; image?: never; alt?: never; diagram: ReactNode }
);

function InlinePreview({ name, image, alt, href, diagram, punctuation }: InlinePreviewProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ offset: number; below: boolean; hoverable: boolean } | null>(null);

  function showPreview(hoverable = false) {
    if (!anchor.current || !panel.current) return;

    const bounds = anchor.current.getBoundingClientRect();
    const { offsetWidth, offsetHeight } = panel.current;
    const previewViewport = anchor.current.closest("[data-editorial-viewport]")?.getBoundingClientRect();
    const viewport = previewViewport
      ?? { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight };
    const margin = previewViewport ? 14 : 20;
    const preferredLeft = href ? bounds.left + (bounds.width - offsetWidth) / 2 : bounds.left;
    const left = Math.min(
      Math.max(viewport.left + margin, preferredLeft),
      viewport.right - offsetWidth - margin,
    );
    const spaceAbove = bounds.top - viewport.top;
    const spaceBelow = viewport.bottom - bounds.bottom;

    setPosition({
      offset: left - bounds.left,
      below: (!href && spaceBelow >= offsetHeight) || (spaceAbove < offsetHeight && spaceBelow > spaceAbove),
      hoverable: hoverable || !href,
    });
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;

    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    function dismissOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !anchor.current?.contains(event.target)) setOpen(false);
    }

    function dismissOnResize() {
      setOpen(false);
    }

    window.addEventListener("keydown", dismissOnEscape);
    window.addEventListener("pointerdown", dismissOnOutsidePress);
    window.addEventListener("resize", dismissOnResize);
    return () => {
      window.removeEventListener("keydown", dismissOnEscape);
      window.removeEventListener("pointerdown", dismissOnOutsidePress);
      window.removeEventListener("resize", dismissOnResize);
    };
  }, [open]);

  const triggerContent = (
    <>
      <span className={styles.underlined}>{name}</span>
      <span className={styles.thumbnail} aria-hidden="true">
        {image ? <Image src={image} alt="" fill sizes="64px" /> : (
          <span className={styles.diagramThumbnail}>
            <span />
            <span />
            <span />
          </span>
        )}
      </span>
    </>
  );

  return (
    <span
      ref={anchor}
      className={styles.inlinePreview}
      data-open={open}
      data-positioned={position !== null}
      data-below={position?.below}
      data-hoverable={position?.hoverable}
      style={{ "--preview-offset": `${position?.offset ?? 0}px` } as CSSProperties}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" || event.pointerType === "pen") showPreview(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch" && !event.currentTarget.querySelector(":focus-visible")) {
          setOpen(false);
        }
      }}
      onFocus={(event) => {
        if (event.target.matches(":focus-visible")) showPreview();
      }}
      onBlur={() => setOpen(false)}
    >
      {href ? <Link className={styles.trigger} href={href}>{triggerContent}</Link> : (
        <button
          type="button"
          className={styles.trigger}
          aria-controls={panelId}
          aria-expanded={open}
          onClick={() => {
            if (open) setOpen(false);
            else showPreview();
          }}
        >
          {triggerContent}
        </button>
      )}
      {punctuation}
      <span
        ref={panel}
        id={panelId}
        className={href ? styles.previewPanel : `${styles.previewPanel} ${styles.editorialPanel}`}
        aria-hidden={Boolean(href) || !open}
      >
        {image ? (
          <span className={styles.previewImage}>
            <Image
              src={image}
              alt={alt ?? ""}
              fill
              sizes={href ? "(max-width: 344px) calc(100vw - 40px), 304px" : "(max-width: 376px) calc(100vw - 40px), 336px"}
            />
          </span>
        ) : diagram}
      </span>
    </span>
  );
}

function GoalLayersDiagram() {
  return (
    <span className={styles.goalDiagram}>
      <span className={styles.surfaceGoal}>
        <span className={styles.goalCaption}>Surface goal</span>
        Learn a language
      </span>
      <span className={styles.goalBranch} aria-hidden="true" />
      <span className={styles.deeperGoals} role="group" aria-label="Deeper goals">
        <span>Feel confident on my next trip</span>
        <span>Build a good habit</span>
      </span>
      <span className={styles.goalCaption} aria-hidden="true">Deeper goals</span>
    </span>
  );
}

export default function AboutEditorial({ study = false }: { study?: boolean } = {}) {
  const Heading = study ? "h2" : "h1";
  const Subheading = study ? "h3" : "h2";
  const aboutId = study ? "cat-study-about" : "about";
  const workId = study ? "cat-study-work" : "about-work";

  return (
    <section className={styles.about} aria-labelledby={aboutId} data-study={study || undefined}>
      <div className={styles.foreword}>
        <div className={styles.row}>
          <Heading id={aboutId} className={styles.label}>Foreword</Heading>
          <p className={styles.copy}>
            I believe the <strong>best design</strong> happens when you’re having fun—when you&apos;re in the{" "}
            <strong>flow state</strong> and lost in trying things. And logic helps you{" "}
            <strong>anchor explorations to a</strong>{" "}
            <InlinePreview
              name={<strong>direction</strong>}
              image={captainCat}
              alt="A black cat in a captain’s hat points ahead from a small wooden boat."
              punctuation="."
            /> Here are a few frameworks I learned that guide my logical thinking.
          </p>
        </div>
        <div className={styles.row}>
          <Subheading className={styles.label}>Framework 1</Subheading>
          <p className={styles.copy}>
            It&apos;s <strong>never just a goal</strong>, <strong>but it&apos;s</strong>{" "}
            <InlinePreview name={<strong>layers of goals</strong>} diagram={<GoalLayersDiagram />} punctuation="." /> This is important because... you want to build... core reason. core delight. not be distracted.
          </p>
        </div>
        <div className={styles.row}>
          <Subheading className={styles.label}>Framework 2</Subheading>
          <p className={styles.copy}>
            Hypos and experiments are great culture, but design also needs principles to continuously
            anchor on. You may run many experiments and hypothesis. But don&apos;t lose sight of the
            overall principles. A product page should be relevant and not overwhelming. Not full of
            experiments that ran well and end up pushing down
          </p>
        </div>
        <div className={styles.row}>
          <Subheading className={styles.label}>Framework 3</Subheading>
        </div>
      </div>
      <section className={styles.row} aria-labelledby={workId}>
        <Subheading id={workId} className={styles.label}>The work</Subheading>
        <div>
          <p className={styles.copy}>
            Who are all the users, and what are their goals? In{" "}
            <InlinePreview
              name="Adobe Acrobat"
              image="/acrobat-presentation-ui-optimized.jpg"
              href="/adobe-acrobat"
              punctuation=","
            /> I helped people get more out of what they read. On{" "}
            <InlinePreview name="WhatsApp" image="/whatsapp-image-1.jpg" href="/whatsapp-payments" punctuation="," /> I looked at how sellers already do business. On{" "}
            <InlinePreview name="Instagram Live" image="/instagram-image-1.jpg" href="/instagram-live" punctuation="," /> I explored what makes fans feel appreciated. I made{" "}
            <InlinePreview name="Stampbook" image="/stampbook.png" href="/stampbook" /> to remember where I’ve been.
          </p>
          <p className={styles.hint}>
            <span className={styles.hoverHint}>Hover or focus the underlined words for a preview</span>
            <span className={styles.touchHint}>Tap the underlined words to see the work</span>
          </p>
        </div>
      </section>
    </section>
  );
}
