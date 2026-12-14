"use client";

import { Liquid } from "liquid-gooey";
import { Reenie_Beanie } from "next/font/google";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import PortfolioGlyphMorph from "./portfolio-glyph-morph";
import { portfolioGlyphs } from "./portfolio-glyphs";
import PortfolioProjects, { type ProjectReveal } from "./portfolio-projects";
import PortfolioSmile from "./portfolio-smile";
import styles from "./portfolio-headline.module.css";

const handwriting = Reenie_Beanie({ weight: "400", subsets: ["latin"], preload: false });

export type PortfolioWord = keyof typeof portfolioGlyphs;
export type PortfolioProfileVariant = "lift" | "cameo" | "pop" | "swing" | "beside";
export type PortfolioProfileMotion = "fade" | "rise" | "zoom" | "reveal" | "tilt";
type LogicLink = {
  href: string;
  portal?: { active: boolean; enter: () => void; preview?: (visible: boolean) => void };
};

// WebKit captures drags on links and Chromium does the same on focusable text.
// Let the browser place the caret before restoring the control for clicks and Tab.
function allowTextSelection(event: React.MouseEvent<HTMLElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest('a[draggable="false"], [data-intro-word][role="button"]');
  if (!control) return;
  const attribute = control.tagName === "A" ? "href" : "tabindex";
  const value = control.getAttribute(attribute);
  if (value === null) return;
  control.removeAttribute(attribute);
  window.setTimeout(() => control.setAttribute(attribute, value), 0);
}

function HeadlineWord({ word, alternateClass, morph, link, hoverOnly }: {
  word: PortfolioWord;
  alternateClass: string;
  morph: boolean;
  link?: LogicLink;
  hoverOnly: boolean;
}) {
  const portal = link?.portal;
  const [hovered, setHovered] = useState(false);
  const [keyboardFocused, setKeyboardFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const active = hovered || keyboardFocused || pinned || Boolean(portal?.active);
  const hasSmile = morph && word === "Wonder";
  const label = word.toLowerCase();

  const wordProps = {
    className: styles.word,
    "data-hovered": hovered || portal?.active || undefined,
    "data-letter-morph": morph || undefined,
    "data-smile": hasSmile || undefined,
    onPointerEnter: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "touch") return;
      setHovered(true);
      portal?.preview?.(true);
    },
    onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType === "touch") return;
      setHovered(false);
      portal?.preview?.(keyboardFocused);
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      const focused = event.currentTarget.matches(":focus-visible");
      setKeyboardFocused(focused);
      portal?.preview?.(hovered || focused);
    },
    onBlur: () => {
      setKeyboardFocused(false);
      portal?.preview?.(hovered);
    },
  };

  const content = (
    <>
      {hasSmile && <PortfolioSmile />}
      {morph && <PortfolioGlyphMorph active={active} outlines={portfolioGlyphs[word]} />}
      <span className={styles.original} data-intro-word>{label}</span>
      {!morph && <span aria-hidden="true" className={`${styles.alternate} ${alternateClass}`}>{label}</span>}
      {!hasSmile && (
        <span aria-hidden="true" className={styles.underline}>
          <Liquid.Item observe radius={99}>
            <span className={styles.stroke} />
          </Liquid.Item>
          <Liquid.Item observe radius={99}>
            <span className={styles.droplet} />
          </Liquid.Item>
        </span>
      )}
    </>
  );

  if (link) {
    return (
      <Link
        {...wordProps}
        href={link.href}
        draggable={false}
        onNavigate={portal && ((event) => {
          event.preventDefault();
          portal.enter();
        })}
      >
        {content}
      </Link>
    );
  }

  if (hoverOnly) return <span {...wordProps}>{content}</span>;

  return (
    <button {...wordProps} type="button" aria-pressed={pinned} onClick={() => setPinned(!pinned)}>
      {content}
    </button>
  );
}

export default function PortfolioHeadline({
  as: Text = "h1",
  className = "text-[1.375rem]",
  morph = false,
  hoverOnly = false,
  logicLink,
  introLink,
  projects,
  profile,
}: {
  as?: "h1" | "p";
  className?: string;
  morph?: boolean;
  hoverOnly?: boolean;
  logicLink?: LogicLink;
  introLink?: { href: string; play: () => boolean };
  projects?: ProjectReveal;
  profile?: {
    image: StaticImageData;
    variant?: PortfolioProfileVariant;
    motion?: PortfolioProfileMotion;
    preview?: boolean;
  };
}) {
  const headline = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = headline.current;
    if (!morph || !element) return;
    const owner = element.ownerDocument;

    const syncSelection = () => {
      const selection = owner.getSelection();
      const selected = selection && !selection.isCollapsed
        && Array.from({ length: selection.rangeCount }, (_, index) => selection.getRangeAt(index)).some((range) => range.intersectsNode(element));
      element.toggleAttribute("data-headline-selecting", Boolean(selected));
    };

    owner.addEventListener("selectionchange", syncSelection);
    syncSelection();
    return () => {
      owner.removeEventListener("selectionchange", syncSelection);
      element.removeAttribute("data-headline-selecting");
    };
  }, [morph]);

  const profileContent = profile && (
    <>
      <span className={styles.profileLetter} data-intro-word>I</span>
      <Image
        className={styles.portrait}
        data-intro-portrait={introLink ? "source" : undefined}
        src={profile.image}
        alt=""
        width={profile.variant ? 44 : 24}
        height={profile.variant ? 44 : 24}
        loading="eager"
      />
    </>
  );
  const profileProps = {
    className: styles.profile,
    "data-profile-variant": profile?.variant,
    "data-profile-motion": profile?.motion,
    "data-profile-preview": profile?.preview || undefined,
  };
  const sentenceRemainder = (
    <>
      {projects ? <PortfolioProjects {...projects} /> : introLink ? <span data-intro-word>design</span> : "design"}{" "}
      {introLink || projects ? <span data-intro-word>with</span> : "with"}{" "}
      <HeadlineWord word="Logic" morph={morph} hoverOnly={hoverOnly} alternateClass={styles.monospace} link={logicLink} />{" "}
      {introLink || projects ? <span data-intro-word>and</span> : "and"}{" "}
      <HeadlineWord word="Wonder" morph={morph} hoverOnly={hoverOnly} alternateClass={`${handwriting.className} ${styles.handwriting}`} />
    </>
  );

  return (
    <Liquid blur={1.3} contrast={20} fill="currentColor">
      <Text
        ref={(element) => { headline.current = element; }}
        className={`font-normal ${className}`}
        onMouseDown={allowTextSelection}
        onClickCapture={(event) => {
          const selection = window.getSelection();
          if (event.detail && selection && !selection.isCollapsed && selection.containsNode(event.currentTarget, true)) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {introLink ? (
          <Link
            {...profileProps}
            href={introLink.href}
            draggable={false}
            aria-label="I — About Hiroo"
            onNavigate={(event) => {
              if (introLink.play()) event.preventDefault();
            }}
          >
            {profileContent ?? <span data-intro-word>I</span>}
          </Link>
        ) : profile ? <span {...profileProps}>{profileContent}</span> : "I"}{" "}
        {introLink || projects ? <span className={styles.sentenceRemainder} data-intro-remainder>{sentenceRemainder}</span> : sentenceRemainder}
      </Text>
    </Liquid>
  );
}
