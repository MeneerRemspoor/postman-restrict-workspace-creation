import React, { useEffect, useMemo, useRef } from "react";

const PREVIEW_IMAGES: Record<"off" | "limited" | "full", string> = {
  off: "https://i.ibb.co/WXgpQ2r/Workspace-governance-off.png",
  limited: "https://i.ibb.co/YFGKhtF1/Workspace-governance-limited.png",
  full: "https://i.ibb.co/Y4XksxMC/Workspace-governance-fully-restricted.png",
};

export function usePreviewImage(governance: "off" | "limited" | "full") {
  return useMemo(() => PREVIEW_IMAGES[governance], [governance]);
}

export function ImageOverlay({
  isOpen,
  onClose,
  imgSrc,
  returnFocusRef,
}: {
  isOpen: boolean;
  onClose: () => void;
  imgSrc: string;
  returnFocusRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastActiveRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    lastActiveRef.current = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const t = setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      document.removeEventListener("keydown", onKey);
      clearTimeout(t);
      const target = returnFocusRef?.current || lastActiveRef.current;
      target?.focus();
    };
  }, [isOpen, onClose, returnFocusRef]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const root = containerRef.current;
    if (!root) return;
    const focusable = Array.from(
      root.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute("aria-hidden"));
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (e.shiftKey) {
      if (active === first || !root.contains(active)) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (active === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      aria-modal="true"
      role="dialog"
      aria-label="Preview of Create workspace page"
      className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center"
      onClick={onClose}
      onKeyDown={onKeyDown}
    >
      <div
        ref={containerRef}
        className="relative max-w-6xl w-[92vw] max-h-[85vh] bg-white rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-3 right-3">
          <button
            ref={closeRef}
            onClick={onClose}
            className="rounded-md px-3 py-1.5 text-sm font-medium bg-blue-500 text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            Close
          </button>
        </div>
        <img
          src={imgSrc}
          alt="Create workspace preview for selected governance"
          className="w-full h-full object-contain bg-neutral-50"
        />
      </div>
    </div>
  );
}

export function PreviewBar({
  governance,
  onPreview,
  buttonRef,
}: {
  governance: "off" | "limited" | "full";
  onPreview: () => void;
  buttonRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const label =
    governance === "off"
      ? "No restrictions"
      : governance === "limited"
      ? "Limited restrictions"
      : "Fully restricted";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50">
      <div className="rounded-none border-t border-neutral-800 bg-neutral-900 text-neutral-100 px-4 py-3 flex items-center gap-4 flex-wrap">
        <div className="text-sm md:text-base">
          <strong>Preview:</strong> How the <em>Create workspace</em> page looks with
          <span className="ml-1 underline decoration-dotted">{label}</span>.
        </div>
        <button
          ref={buttonRef as React.RefObject<HTMLButtonElement>}
          onClick={onPreview}
          className="shrink-0 rounded-md px-3 py-2 text-sm font-semibold bg-yellow-400 text-black hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-300"
        >
          Preview create page
        </button>
      </div>
    </div>
  );
}


