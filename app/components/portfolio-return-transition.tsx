"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useLayoutEffect, useRef, useTransition, type ComponentProps, type ReactNode } from "react";
import styles from "./portfolio-return-transition.module.css";

const ReturnTransition = createContext<((href: string, scroll?: boolean) => boolean) | null>(null);
const reducedMotion = "(prefers-reduced-motion: reduce)";

export function PortfolioReturnTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const surfaceRef = useRef<HTMLDivElement>(null);
  const outgoingRef = useRef<{ animation: Animation; pathname: string; navigating: boolean } | null>(null);
  const [isPending, startTransition] = useTransition();

  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const outgoing = outgoingRef.current;
    if (!surface || !outgoing) return;
    if (outgoing.pathname === pathname && (!outgoing.navigating || isPending)) return;

    // The route has committed, or the navigation ended on the same route.
    const opacity = outgoing.pathname === pathname ? getComputedStyle(surface).opacity : 0;
    outgoingRef.current = null;
    outgoing.animation.cancel();

    if (window.matchMedia(reducedMotion).matches) {
      delete surface.dataset.portfolioFading;
      return;
    }

    const incoming = surface.animate([{ opacity }, { opacity: 1 }], {
      duration: 320,
      easing: "ease-out",
    });
    const clearBackdrop = () => {
      if (!outgoingRef.current) delete surface.dataset.portfolioFading;
    };
    void incoming.finished.then(clearBackdrop, clearBackdrop);
  }, [isPending, pathname]);

  function beginReturn(href: string, scroll?: boolean) {
    const surface = surfaceRef.current;
    if (outgoingRef.current) return true;
    if (!surface?.animate || !pathname || href === pathname || window.matchMedia(reducedMotion).matches) return false;

    const animation = surface.animate([{ opacity: getComputedStyle(surface).opacity }, { opacity: 0 }], {
      duration: 180,
      easing: "ease-in",
      fill: "forwards",
    });
    const outgoing = { animation, pathname, navigating: false };
    outgoingRef.current = outgoing;
    surface.dataset.portfolioFading = "";

    void animation.finished.then(() => {
      if (outgoingRef.current !== outgoing) return;
      outgoing.navigating = true;
      startTransition(() => router.push(href, { scroll }));
    }, () => {
      if (outgoingRef.current !== outgoing) return;
      outgoingRef.current = null;
      delete surface.dataset.portfolioFading;
    });
    return true;
  }

  return (
    <ReturnTransition.Provider value={beginReturn}>
      <div className={styles.backdrop}>
        <div ref={surfaceRef}>{children}</div>
      </div>
    </ReturnTransition.Provider>
  );
}

type ReturnLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

export function PortfolioReturnLink({ href, scroll, onNavigate, ...props }: ReturnLinkProps) {
  const beginReturn = useContext(ReturnTransition);

  return (
    <Link {...props} href={href} scroll={scroll} onNavigate={(event) => {
      let prevented = false;
      onNavigate?.({
        preventDefault() {
          prevented = true;
          event.preventDefault();
        },
      });
      if (!prevented && beginReturn?.(href, scroll)) event.preventDefault();
    }} />
  );
}
