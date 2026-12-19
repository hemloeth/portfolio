"use client";
import { useEffect, useRef, useState, useCallback, type PointerEvent } from "react";
import { projects, wrap } from "@/data/projects";
import type { tour } from "@/lib/gallery/tour";

type Mode = "pending" | "walk" | "unsupported";
export type Panel = "index" | "about" | "case" | null;
const end = projects.length - 1;
const key = "ra-reduce-motion";

function address() {
  const [slug, dialog] = window.location.hash.slice(1).split("/");
  const id =
    (!slug || slug === "entrance") && dialog !== "case"
      ? -1
      : Math.max(
          0,
          projects.findIndex((p) => p.id === slug),
        );
  const panel: Panel = dialog === "index" || dialog === "about" || dialog === "case" ? dialog : null;
  return { id, panel };
}
function url(id: number, panel: Panel = null) {
  return "#" + (id === -1 ? "entrance" : projects[id].id) + (panel ? "/" + panel : "");
}

export function useExhibition() {
  const [mode, setMode] = useState<Mode>("pending");
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);
  const [panel, setPanel] = useState<Panel>(null);
  const [reduced, setReduced] = useState(false);
  const view = useRef<Awaited<ReturnType<typeof tour>> | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const progress = useRef(-1);
  // Ignore residual momentum from a swipe after a direct navigation tap.
  const pinned = useRef(false);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const full = mode === "walk";

  const place = useCallback((id: number) => {
    const track = scroll.current!;
    pinned.current = matchMedia("(pointer: coarse)").matches;
    progress.current = id;
    track.scrollTo({
      top: ((track.scrollHeight - track.clientHeight) * (id + 1)) / projects.length,
      behavior: "instant",
    });
    track.style.setProperty("--position", ((id + 1) / projects.length) * 100 + "%");
    view.current?.set(id, true);
    setActive(id);
  }, []);
  const go = useCallback(
    (value: number, dialog: Panel = null, direct = false) => {
      const id = value === -1 && dialog !== "case" ? -1 : wrap(value);
      const track = scroll.current!;
      const distance = Math.abs(id - progress.current);
      if (direct || !full || reduced || dialog || panel || distance > 1.1) place(id);
      else {
        pinned.current = false;
        track.scrollTo({
          top: ((track.scrollHeight - track.clientHeight) * (id + 1)) / projects.length,
          behavior: "smooth",
        });
      }
      if (dialog && !panel) history.pushState(null, "", url(id, dialog));
      else history.replaceState(null, "", url(id, dialog));
      setPanel(dialog);
    },
    [full, reduced, place, panel],
  );

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      let value: string | null = null;
      try {
        value = localStorage.getItem(key);
      } catch {}
      setReduced(value === null ? media.matches : value === "yes");
    };
    const restore = () => {
      const { id, panel } = address();
      place(id);
      setPanel(panel);
    };
    const initial = () => {
      restore();
      sync();
      setMode("walk");
    };
    initial();
    window.addEventListener("hashchange", restore);
    media.addEventListener("change", sync);
    return () => {
      window.removeEventListener("hashchange", restore);
      media.removeEventListener("change", sync);
    };
  }, [place]);

  useEffect(() => {
    if (!full) return;
    let disposed = false;
    const element = canvas.current!;
    function onFailure() {
      if (!disposed) {
        setReady(false);
        setMode("unsupported");
      }
    }
    element.addEventListener("webglcontextlost", onFailure);
    import("@/lib/gallery/tour")
      .then(async ({ tour }) => {
        if (disposed) return;
        const instance = await tour(element);
        if (disposed) {
          instance.dispose();
          return;
        }
        view.current = instance;
        instance.set(progress.current, true);
        setReady(true);
      })
      .catch((err) => {
        console.error(err);
        onFailure();
      });
    return () => {
      disposed = true;
      element.removeEventListener("webglcontextlost", onFailure);
      view.current?.dispose();
      view.current = null;
    };
  }, [full]);
  useEffect(() => {
    view.current?.animate(ready && !reduced && !panel);
  }, [ready, reduced, panel]);

  useEffect(() => {
    const track = scroll.current!;
    const align = () => {
      track.scrollTop =
        ((progress.current + 1) * (track.scrollHeight - track.clientHeight)) / projects.length;
      track.style.setProperty(
        "--position",
        String(((progress.current + 1) / projects.length) * 100) + "%",
      );
    };
    const update = () => {
      if (!full || reduced || panel) return;
      if (pinned.current) {
        const target =
          ((progress.current + 1) * (track.scrollHeight - track.clientHeight)) / projects.length;
        if (Math.abs(track.scrollTop - target) > 1) track.scrollTop = target;
        return;
      }
      const raw =
        (track.scrollTop * projects.length) / Math.max(1, track.scrollHeight - track.clientHeight) - 1;
      const p = Math.abs(raw - Math.round(raw)) < 0.0006 ? Math.round(raw) : raw;
      const id = Math.min(end, Math.max(-1, Math.round(p)));
      if (Math.round(progress.current) !== id) history.replaceState(null, "", url(id));
      progress.current = p;
      view.current?.set(p);
      track.style.setProperty("--position", String(((p + 1) / projects.length) * 100) + "%");
      setActive(id);
    };
    let lock = 0;
    const wheel = (e: WheelEvent) => {
      if (panel || e.ctrlKey || e.metaKey) return;
      pinned.current = false;
      if (!full || reduced) {
        e.preventDefault();
        if (Math.abs(e.deltaY) > 10 && performance.now() > lock) {
          lock = performance.now() + 420;
          go(Math.min(end, Math.max(-1, Math.round(progress.current) + Math.sign(e.deltaY))));
        }
      }
    };
    const keyboard = (e: KeyboardEvent) => {
      if (panel || e.metaKey || e.ctrlKey || e.altKey) return;
      pinned.current = false;
      const directions: Record<string, number> = {
        ArrowUp: -1,
        ArrowDown: 1,
        ArrowLeft: -1,
        ArrowRight: 1,
        PageDown: 1,
        PageUp: -1,
      };
      if (e.key === "Home" || e.key === "End" || directions[e.key]) {
        e.preventDefault();
        if (e.key === "Home" || e.key === "End") {
          go(e.key === "Home" ? -1 : end, null, true);
        } else {
          go(Math.round(progress.current) + directions[e.key]);
        }
      }
    };
    align();
    if (reduced) place(Math.round(progress.current));
    const observer = new ResizeObserver(align);
    observer.observe(track);
    track.addEventListener("scroll", update);
    track.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", keyboard);
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", update);
      track.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keyboard);
    };
  }, [go, reduced, full, panel, place]);

  // Track short taps separately from swipes. Some mobile browsers suppress
  // the compatibility click immediately after a kinetic scroll.
  useEffect(() => {
    const root = scroll.current!;
    let tap: { button: HTMLButtonElement; x: number; y: number } | null = null;
    function down(event: TouchEvent) {
      const button = (event.target as Element).closest("button");
      const t = event.touches[0];
      tap = button && event.touches.length === 1 ? { button, x: t.clientX, y: t.clientY } : null;
    }
    function up(event: TouchEvent) {
      const start = tap;
      tap = null;
      if (!start || !event.cancelable || event.touches.length) return;
      const t = event.changedTouches[0];
      if (Math.hypot(t.clientX - start.x, t.clientY - start.y) > 9) return;
      if (!start.button.contains(document.elementFromPoint(t.clientX, t.clientY))) return;
      event.preventDefault();
      start.button.click();
    }
    root.addEventListener("touchstart", down, { passive: true });
    root.addEventListener("touchend", up, { passive: false });
    return () => {
      root.removeEventListener("touchstart", down);
      root.removeEventListener("touchend", up);
    };
  }, []);
  function press(e: PointerEvent) {
    pinned.current = false;
    if (panel || !e.isPrimary || (e.target as Element).closest("button,dialog")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
  }
  function release(e: PointerEvent) {
    const start = drag.current;
    drag.current = null;
    if (!start || e.pointerId !== start.id) return;
    const dx = start.x - e.clientX,
      dy = start.y - e.clientY;
    if (Math.hypot(dx, dy) < 8) {
      const id = view.current?.hit(e.clientX, e.clientY);
      if (id === active) go(active, "case");
      else if (id != null) go(id, null, active < 0 && id !== 0);
    } else if (!full || reduced) {
      if (Math.max(Math.abs(dy), Math.abs(dx)) > 30)
        go(active + Math.sign(Math.abs(dy) > Math.abs(dx) ? dy : dx));
    }
    view.current?.turn(0);
  }
  const toggle = () => {
    try {
      localStorage.setItem(key, reduced ? "no" : "yes");
    } catch {}
    setReduced(!reduced);
  };
  const handlers = {
    onPointerDown: press,
    onPointerUp: release,
    onPointerCancel: () => {
      drag.current = null;
      view.current?.turn(0);
    },
    onPointerMove: (e: PointerEvent) => {
      if (drag.current && !reduced && full) view.current?.turn((drag.current.x - e.clientX) * 0.09);
    },
  };
  return { active, mode, reduced, ready, full, panel, canvas, scroll, go, toggle, handlers };
}
export type Controls = ReturnType<typeof useExhibition>;
