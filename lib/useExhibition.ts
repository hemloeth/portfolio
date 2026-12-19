"use client";
import { useCallback, useEffect, useRef, useState, type TouchEvent } from "react";
import { projects, wrap } from "@/data/projects";

export type Panel = "case" | "index" | "about" | null;
type Location = { active: number; panel: Panel };
const preferenceKey = "ra-reduce-motion";

function readLocation(): Location {
  const [id, detail] = window.location.hash.slice(1).split("/");
  const active = Math.max(
    0,
    projects.findIndex((p) => p.id === id),
  );
  const panel = detail === "case" || detail === "about" || detail === "index" ? detail : null;
  return { active, panel };
}

export function useExhibition() {
  const [location, setLocation] = useState<Location>({ active: 0, panel: null });
  const [reduced, setReduced] = useState(false);
  const current = useRef(location);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const preventTap = useRef(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      let value = null;
      try {
        value = localStorage.getItem(preferenceKey);
      } catch {
        /* storage can be disabled */
      }
      setReduced(value === null ? media.matches : value === "yes");
    };
    const restore = () => {
      current.current = readLocation();
      setLocation(current.current);
    };
    sync();
    restore();
    media.addEventListener("change", sync);
    window.addEventListener("hashchange", restore);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("hashchange", restore);
    };
  }, []);

  const toggle = () => {
    setReduced(!reduced);
    try {
      localStorage.setItem(preferenceKey, reduced ? "no" : "yes");
    } catch {
      /* keep in memory */
    }
  };

  const go = useCallback((i: number, panel: Panel = null) => {
    const active = wrap(i);
    const fromGallery = !current.current.panel;
    const url = "#" + projects[active].id + (panel ? "/" + panel : "");
    if (fromGallery && panel) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    current.current = { active, panel };
    setLocation(current.current);
  }, []);
  const advance = useCallback((steps: number) => go(current.current.active + steps), [go]);

  useEffect(() => {
    let total = 0,
      last = 0,
      locked = 0;
    const key = (event: KeyboardEvent) => {
      if (current.current.panel || event.ctrlKey || event.metaKey || event.altKey) return;
      if (
        [
          "ArrowRight",
          "ArrowDown",
          "PageDown",
          "ArrowLeft",
          "ArrowUp",
          "PageUp",
          "Home",
          "End",
        ].includes(event.key)
      ) {
        event.preventDefault();
        if (event.key === "Home") go(0);
        else if (event.key === "End") go(-1);
        else advance(["ArrowRight", "ArrowDown", "PageDown"].includes(event.key) ? 1 : -1);
      }
    };
    const wheel = (event: WheelEvent) => {
      if (current.current.panel || event.ctrlKey || event.metaKey) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (horizontal && (event.target as Element)?.closest("nav")) return;
      if (!horizontal && document.documentElement.scrollHeight > window.innerHeight + 2) return;
      event.preventDefault();
      const now = performance.now();
      const delta = (horizontal ? event.deltaX : event.deltaY) * (event.deltaMode === 0 ? 1 : 18);
      const idle = now - last;
      if (idle > 150 || Math.sign(delta) !== Math.sign(total)) total = 0;
      last = now;
      if (now < locked || (idle < 85 && locked && Math.abs(delta) < 10)) return;
      if (idle > 150) locked = 0;
      total += delta;
      if (Math.abs(total) >= 36) {
        advance(Math.sign(total));
        total = 0;
        locked = now + (reduced ? 240 : 470);
      }
    };
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
    };
  }, [advance, go, reduced]);

  const swipe = {
    onTouchStart(e: TouchEvent) {
      const t = e.touches[0];
      gesture.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchCancel() {
      gesture.current = null;
    },
    onTouchEnd(e: TouchEvent) {
      const start = gesture.current;
      gesture.current = null;
      if (!start || e.touches.length) return;
      const dx = start.x - e.changedTouches[0].clientX;
      const dy = start.y - e.changedTouches[0].clientY;
      const distance = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(distance) < 34) return;
      preventTap.current = performance.now() + 350;
      advance(Math.sign(distance));
    },
    onClickCapture(e: React.MouseEvent) {
      if (performance.now() < preventTap.current && e.detail) e.stopPropagation();
    },
  };
  return { ...location, go, advance, swipe, reduced, toggle };
}
