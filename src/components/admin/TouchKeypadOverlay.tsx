"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Delete,
  CornerDownLeft,
  Keyboard,
  ArrowUp,
  ArrowDown,
  X,
  Lock,
  Calculator,
  Space,
  ShieldCheck,
  ShieldOff,
} from "lucide-react";

interface TouchKeypadContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  textPadOpen: boolean;
  setTextPadOpen: React.Dispatch<React.SetStateAction<boolean>>;
  blockOsKeyboard: boolean;
  setBlockOsKeyboard: React.Dispatch<React.SetStateAction<boolean>>;
}

const TouchKeypadContext = createContext<TouchKeypadContextValue>({
  open: false,
  setOpen: () => {},
  textPadOpen: false,
  setTextPadOpen: () => {},
  blockOsKeyboard: true,
  setBlockOsKeyboard: () => {},
});

export function useTouchKeypad() {
  return useContext(TouchKeypadContext);
}

const OS_KBD_STORAGE_KEY = "hh_pos_block_os_kbd";

export function TouchKeypadProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [textPadOpen, setTextPadOpen] = useState(false);
  const [blockOsKeyboard, setBlockOsKeyboard] = useState(true);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(OS_KBD_STORAGE_KEY);
      if (saved === "false") setBlockOsKeyboard(false);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(OS_KBD_STORAGE_KEY, String(blockOsKeyboard));
    } catch {
      // ignore storage errors
    }
  }, [blockOsKeyboard]);

  return (
    <TouchKeypadContext.Provider
      value={{
        open,
        setOpen,
        textPadOpen,
        setTextPadOpen,
        blockOsKeyboard,
        setBlockOsKeyboard,
      }}
    >
      {children}
    </TouchKeypadContext.Provider>
  );
}

const NON_TEXT_INPUT_TYPES = new Set([
  "checkbox",
  "radio",
  "file",
  "range",
  "color",
  "button",
  "submit",
  "reset",
  "hidden",
  "date",
  "datetime-local",
  "month",
  "week",
  "time",
]);

function isEditableElement(el: Element | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (!el) return false;
  if (el instanceof HTMLTextAreaElement) return true;
  if (el instanceof HTMLInputElement) {
    return !NON_TEXT_INPUT_TYPES.has((el.type || "text").toLowerCase());
  }
  return false;
}

/** True ONLY for fields that are genuinely locked/disabled (e.g. locked catalog prices), NOT our POS OS-keyboard soft-lock. */
function isGenuinelyLocked(el: HTMLInputElement | HTMLTextAreaElement): boolean {
  if (el.disabled) return true;
  return Boolean(el.readOnly && el.dataset.posSoftLock !== "1");
}

function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(pointer: coarse)").matches ||
    window.matchMedia?.("(hover: none)").matches ||
    navigator.maxTouchPoints > 0
  );
}

function suppressInputOsKeyboard(
  el: HTMLInputElement | HTMLTextAreaElement,
  softLockForTouch: boolean
) {
  if (el.closest("[data-touch-keypad='true']")) return;
  if (!("origInputmode" in el.dataset)) {
    el.dataset.origInputmode = el.getAttribute("inputmode") ?? "__none__";
  }
  el.setAttribute("inputmode", "none");

  // On touch tablets (iPadOS Safari + Android Chrome), setting soft-lock readOnly guarantees
  // the native system virtual keyboard NEVER pops up when tapping an input box!
  if (softLockForTouch && !el.disabled && !el.readOnly) {
    el.dataset.posSoftLock = "1";
    el.readOnly = true;
  }
}

function restoreInputOsKeyboard(el: HTMLInputElement | HTMLTextAreaElement) {
  if ("origInputmode" in el.dataset) {
    const orig = el.dataset.origInputmode;
    if (orig === "__none__" || !orig) {
      el.removeAttribute("inputmode");
    } else {
      el.setAttribute("inputmode", orig);
    }
    delete el.dataset.origInputmode;
  }
  if (el.dataset.posSoftLock === "1") {
    el.readOnly = false;
    delete el.dataset.posSoftLock;
  }
}

function getFieldLabel(el: HTMLInputElement | HTMLTextAreaElement): string {
  const aria = el.getAttribute("aria-label");
  if (aria) return aria;
  if (el.id) {
    const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
    if (lbl?.textContent?.trim()) return lbl.textContent.trim();
  }
  const parentLabel = el.closest("div")?.querySelector("label");
  if (parentLabel?.textContent?.trim()) {
    return parentLabel.textContent.trim().replace(/\s*\*$/, "");
  }
  if (el.placeholder) return el.placeholder.slice(0, 32);
  return el instanceof HTMLTextAreaElement ? "Text Area" : "Active Field";
}

function setNativeReactValue(
  el: HTMLInputElement | HTMLTextAreaElement,
  nextValue: string
) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : window.HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  if (descriptor?.set) {
    descriptor.set.call(el, nextValue);
  } else {
    el.value = nextValue;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

const QWERTY_ROWS = [
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m", "-", "/"],
];

export function TouchKeypadOverlay() {
  const {
    open,
    setOpen,
    textPadOpen,
    setTextPadOpen,
    blockOsKeyboard,
    setBlockOsKeyboard,
  } = useTouchKeypad();
  const activeElRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const [activeLabel, setActiveLabel] = useState<string>("Tap any input field");
  const [activeValue, setActiveValue] = useState<string>("");
  const [activeLocked, setActiveLocked] = useState<boolean>(false);
  const [hasTarget, setHasTarget] = useState<boolean>(false);
  const [shiftOn, setShiftOn] = useState<boolean>(false);

  const clearActiveRing = useCallback(() => {
    document
      .querySelectorAll("[data-pos-active='true']")
      .forEach((n) => n.removeAttribute("data-pos-active"));
  }, []);

  const syncDisplayFromEl = useCallback(
    (el: HTMLInputElement | HTMLTextAreaElement | null, markHighlight = false) => {
      clearActiveRing();
      if (!el || !document.contains(el)) {
        activeElRef.current = null;
        setHasTarget(false);
        setActiveLabel("Tap any input field");
        setActiveValue("");
        setActiveLocked(false);
        return;
      }
      if (markHighlight) {
        el.setAttribute("data-pos-active", "true");
      }
      setHasTarget(true);
      setActiveLabel(getFieldLabel(el));
      setActiveValue(el.value || "");
      setActiveLocked(isGenuinelyLocked(el));
    },
    [clearActiveRing]
  );

  // GLOBAL TABLET SYSTEM KEYBOARD SUPPRESSION ENGINE
  // While POS Touch Pad is open & OS Keyboard Blocking is ON:
  // 1. Stamps inputMode="none" on all inputs/textareas (plus dynamically opened modals via MutationObserver).
  // 2. On touch devices (iPadOS Safari & Android tablets), applies a non-destructive soft-lock readOnly
  //    so tapping or moving focus between fields NEVER pops up the tablet's native OS keyboard.
  // 3. Restores all attributes immediately when POS Pad closes or user unlocks OS Keyboard.
  useEffect(() => {
    const shouldSuppress = open && blockOsKeyboard;
    if (!shouldSuppress) {
      document.querySelectorAll("input, textarea").forEach((node) => {
        if (isEditableElement(node)) restoreInputOsKeyboard(node);
      });
      clearActiveRing();
      return;
    }

    const softLockTouch = isTouchDevice();

    // If an input already had the OS keyboard open before opening POS Pad, blur once to dismiss it cleanly
    const prevActive = document.activeElement;
    if (isEditableElement(prevActive) && !prevActive.closest("[data-touch-keypad='true']")) {
      activeElRef.current = prevActive;
      if (softLockTouch) {
        prevActive.blur();
      }
    }

    const applyToTree = (root: ParentNode) => {
      root.querySelectorAll("input, textarea").forEach((node) => {
        if (isEditableElement(node)) {
          suppressInputOsKeyboard(node, softLockTouch);
        }
      });
    };

    applyToTree(document);

    // Re-sync highlight ring onto active field
    if (activeElRef.current && document.contains(activeElRef.current)) {
      syncDisplayFromEl(activeElRef.current, true);
    }

    // Intercept touch taps BEFORE native OS keyboard activation (guarantees zero flicker even on hybrid devices)
    const onPointerDownCapture = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (!target || target.closest("[data-touch-keypad='true']")) return;
      if (!isEditableElement(target)) return;

      const isTouch = e.pointerType === "touch" || e.pointerType === "pen";
      suppressInputOsKeyboard(target, softLockTouch || isTouch);
      activeElRef.current = target;
      syncDisplayFromEl(target, true);
    };

    // Watch dynamically opened modals (Invoice Editor, Add Product, Quote Builder, etc.)
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const added of m.addedNodes) {
          if (added instanceof HTMLElement) {
            if (isEditableElement(added)) {
              suppressInputOsKeyboard(added, softLockTouch);
            } else {
              applyToTree(added);
            }
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerdown", onPointerDownCapture, true);

    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", onPointerDownCapture, true);
      document.querySelectorAll("input, textarea").forEach((node) => {
        if (isEditableElement(node)) restoreInputOsKeyboard(node);
      });
      clearActiveRing();
    };
  }, [open, blockOsKeyboard, clearActiveRing, syncDisplayFromEl]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as Element | null;
      if (target && target.closest("[data-touch-keypad='true']")) return;
      if (isEditableElement(target)) {
        if (open && blockOsKeyboard) {
          suppressInputOsKeyboard(target, isTouchDevice());
        }
        activeElRef.current = target;
        syncDisplayFromEl(target, open);
      }
    };

    const onInput = (e: Event) => {
      const target = e.target as Element | null;
      if (target && target === activeElRef.current) {
        syncDisplayFromEl(activeElRef.current, open);
      }
    };

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("input", onInput, true);
    return () => {
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("input", onInput, true);
    };
  }, [open, blockOsKeyboard, syncDisplayFromEl]);

  // Keep display in sync when keypad is opened while an input is already focused
  useEffect(() => {
    if (open) {
      const cur = document.activeElement;
      if (isEditableElement(cur) && !cur.closest("[data-touch-keypad='true']")) {
        activeElRef.current = cur;
      }
      syncDisplayFromEl(activeElRef.current, true);
    } else {
      clearActiveRing();
    }
  }, [open, syncDisplayFromEl, clearActiveRing]);

  const getTarget = (): HTMLInputElement | HTMLTextAreaElement | null => {
    const el = activeElRef.current;
    if (!el || !document.contains(el)) {
      syncDisplayFromEl(null);
      return null;
    }
    if (isGenuinelyLocked(el)) {
      setActiveLocked(true);
      return null;
    }
    if (open && blockOsKeyboard) {
      suppressInputOsKeyboard(el, isTouchDevice());
    }
    // Only focus when not soft-locked on touch, or focus safely while readOnly=true so OS kbd stays closed
    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
    }
    el.setAttribute("data-pos-active", "true");
    return el;
  };

  const insertText = (text: string) => {
    const el = getTarget();
    if (!el) return;

    const isNumberInput =
      el instanceof HTMLInputElement && el.type.toLowerCase() === "number";

    if (isNumberInput) {
      const cur = el.value || "";
      if (!/^[\d.]+$/.test(text)) return;
      if (text === "." && cur.includes(".")) return;

      let next: string;
      if (cur === "0" && text !== ".") {
        next = text === "00" ? "0" : text;
      } else {
        next = cur + text;
      }
      setNativeReactValue(el, next);
      setActiveValue(el.value);
      return;
    }

    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    const next = el.value.slice(0, start) + text + el.value.slice(end);
    setNativeReactValue(el, next);
    const nextCaret = start + text.length;
    try {
      el.setSelectionRange(nextCaret, nextCaret);
    } catch {
      // ignore on input types that disallow selectionRange
    }
    setActiveValue(el.value);
  };

  const handleBackspace = () => {
    const el = getTarget();
    if (!el) return;

    const isNumberInput =
      el instanceof HTMLInputElement && el.type.toLowerCase() === "number";

    if (isNumberInput) {
      const next = (el.value || "").slice(0, -1);
      setNativeReactValue(el, next);
      setActiveValue(el.value);
      return;
    }

    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? el.value.length;
    let next: string;
    let nextCaret: number;
    if (start !== end) {
      next = el.value.slice(0, start) + el.value.slice(end);
      nextCaret = start;
    } else if (start > 0) {
      next = el.value.slice(0, start - 1) + el.value.slice(end);
      nextCaret = start - 1;
    } else {
      return;
    }
    setNativeReactValue(el, next);
    try {
      el.setSelectionRange(nextCaret, nextCaret);
    } catch {
      // ignore
    }
    setActiveValue(el.value);
  };

  const handleClear = () => {
    const el = getTarget();
    if (!el) return;
    setNativeReactValue(el, "");
    setActiveValue("");
  };

  const stepFocusField = (direction: 1 | -1) => {
    const current = activeElRef.current;
    const scopeRoot =
      current?.closest("[role='dialog'], form, .fixed") || document.body;
    const allInputs = Array.from(
      scopeRoot.querySelectorAll("input, textarea")
    ).filter((node): node is HTMLInputElement | HTMLTextAreaElement => {
      if (!isEditableElement(node)) return false;
      if (isGenuinelyLocked(node)) return false;
      if (node.closest("[data-touch-keypad='true']")) return false;
      const rect = node.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });

    if (allInputs.length === 0) return;
    const idx = current ? allInputs.indexOf(current) : -1;
    const nextIdx =
      idx === -1
        ? direction === 1
          ? 0
          : allInputs.length - 1
        : (idx + direction + allInputs.length) % allInputs.length;

    const nextEl = allInputs[nextIdx];
    if (open && blockOsKeyboard) {
      suppressInputOsKeyboard(nextEl, isTouchDevice());
    }
    nextEl.focus({ preventScroll: true });
    nextEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    activeElRef.current = nextEl;
    syncDisplayFromEl(nextEl, true);
  };

  const preventFocusLoss = (e: React.PointerEvent | React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    /* Visible ONLY on Tablet & Desktop screens (hidden on small mobile phones < 768px) */
    <div
      data-touch-keypad="true"
      className="hidden md:block fixed bottom-4 right-4 z-[180] select-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* COLLAPSED: Sleek Right-Bottom Corner Arrow Trigger */}
      {!open ? (
        <button
          type="button"
          onPointerDown={preventFocusLoss}
          onClick={() => setOpen(true)}
          title="Open Tablet Touch Numpad (Disables System Keyboard)"
          className="group flex items-center gap-2 rounded-2xl border border-[#7F7F7F]/45 bg-gradient-to-r from-[#212224] to-[#0D0D0E] hover:from-[#462022] hover:to-[#212224] px-3.5 py-2.5 text-white shadow-2xl shadow-black/45 backdrop-blur-md transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#D91A1A] text-white shadow-sm group-hover:-translate-x-0.5 transition-transform">
            <ChevronLeft className="h-4 w-4" />
          </span>
          <div className="text-left pr-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold leading-none">
              <Calculator className="h-3.5 w-3.5 text-emerald-400" />
              <span>POS Numpad</span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-400 leading-none">
              Blocks Tablet Keyboard
            </div>
          </div>
        </button>
      ) : (
        /* EXPANDED: Display-Viewable POS Numpad + Optional Hidden QWERTY Text Pad */
        <div className="animate-fade-scale flex flex-col desk:flex-row items-end gap-2.5">
          {/* OPTIONAL EXPANDABLE TEXT PAD (Hidden by default — for rare text-entry cases) */}
          {textPadOpen && (
            <div className="w-[385px] xl:w-[410px] overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0f1520]/96 text-white shadow-2xl shadow-black/50 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#161f2e] px-3.5 py-2">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-200">
                  <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                  <span>POS Text Keyboard (QWERTY)</span>
                </div>
                <button
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => setTextPadOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1 text-[10px] font-bold text-slate-200 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                  <span>Hide ABC</span>
                </button>
              </div>

              <div className="p-2.5 space-y-1.5">
                {QWERTY_ROWS.map((row, rowIdx) => (
                  <div key={rowIdx} className="flex justify-center gap-1">
                    {rowIdx === 2 && (
                      <button
                        type="button"
                        onPointerDown={preventFocusLoss}
                        onClick={() => setShiftOn((s) => !s)}
                        className={`flex h-10 px-2.5 items-center justify-center rounded-lg text-[11px] font-extrabold transition cursor-pointer active:scale-95 ${
                          shiftOn
                            ? "bg-sky-500 text-slate-950"
                            : "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10"
                        }`}
                      >
                        SHIFT
                      </button>
                    )}
                    {row.map((ch) => {
                      const out = shiftOn ? ch.toUpperCase() : ch;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onPointerDown={preventFocusLoss}
                          onClick={() => {
                            insertText(out);
                            if (shiftOn) setShiftOn(false);
                          }}
                          className="flex h-10 flex-1 min-w-[31px] items-center justify-center rounded-lg border border-white/10 bg-slate-800/90 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-sm font-bold text-white transition active:scale-95 cursor-pointer"
                        >
                          {out}
                        </button>
                      );
                    })}
                  </div>
                ))}

                {/* Bottom Space & Special Characters Row */}
                <div className="flex gap-1 pt-0.5">
                  {["@", ".", ","].map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onPointerDown={preventFocusLoss}
                      onClick={() => insertText(sym)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-slate-800 hover:bg-slate-700 font-mono text-sm font-bold text-slate-200 active:scale-95 cursor-pointer"
                    >
                      {sym}
                    </button>
                  ))}
                  <button
                    type="button"
                    onPointerDown={preventFocusLoss}
                    onClick={() => insertText(" ")}
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 active:scale-95 cursor-pointer"
                  >
                    <Space className="h-3.5 w-3.5" />
                    <span>Space</span>
                  </button>
                  <button
                    type="button"
                    onPointerDown={preventFocusLoss}
                    onClick={handleBackspace}
                    className="flex h-10 w-14 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-950/60 hover:bg-rose-800 text-rose-200 active:scale-95 cursor-pointer"
                    title="Backspace"
                  >
                    <Delete className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MAIN DISPLAY-VIEWABLE POS NUMPAD */}
          <div className="w-[308px] sm:w-[318px] overflow-hidden rounded-2xl border border-[#7F7F7F]/45 bg-[#141416]/96 text-white shadow-2xl shadow-black/60 backdrop-blur-xl">
            {/* Top Bar */}
            <div className="flex items-center justify-between gap-1.5 border-b border-white/10 bg-gradient-to-r from-[#212224] to-[#462022] px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#D91A1A] text-white">
                  <Calculator className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-200 truncate">
                  POS Pad
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {/* System On-Screen Keyboard Blocker Toggle */}
                <button
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => setBlockOsKeyboard((v) => !v)}
                  title={
                    blockOsKeyboard
                      ? "System tablet keyboard is BLOCKED. Tap to allow native keyboard."
                      : "System tablet keyboard is allowed. Tap to block it while using POS Pad."
                  }
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[9.5px] font-extrabold transition cursor-pointer ${
                    blockOsKeyboard
                      ? "bg-emerald-500/20 border border-emerald-400/45 text-emerald-300"
                      : "bg-amber-500/20 border border-amber-400/45 text-amber-200"
                  }`}
                >
                  {blockOsKeyboard ? (
                    <ShieldCheck className="h-3 w-3" />
                  ) : (
                    <ShieldOff className="h-3 w-3" />
                  )}
                  <span>{blockOsKeyboard ? "Sys Kbd Off" : "Sys Kbd On"}</span>
                </button>

                {/* Hidden Text Pad Expand Toggle */}
                <button
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => setTextPadOpen((v) => !v)}
                  title={textPadOpen ? "Hide Text Keyboard" : "Expand Text Keyboard (ABC)"}
                  className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                    textPadOpen
                      ? "bg-sky-400 text-slate-950"
                      : "bg-white/10 hover:bg-white/20 text-slate-200"
                  }`}
                >
                  <Keyboard className="h-3 w-3" />
                  <span>ABC</span>
                </button>

                {/* Collapse Arrow to Right-Bottom Corner */}
                <button
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => {
                    setTextPadOpen(false);
                    setOpen(false);
                  }}
                  title="Collapse Numpad"
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 hover:bg-[#d4181f] text-white transition cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Live Digital Readout Display */}
            <div className="border-b border-white/10 bg-[#080c12] px-3.5 py-2.5">
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider">
                <span className="truncate text-slate-400">{activeLabel}</span>
                {activeLocked ? (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] text-amber-300 shrink-0">
                    <Lock className="h-2.5 w-2.5" /> Locked
                  </span>
                ) : hasTarget ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Ready
                  </span>
                ) : (
                  <span className="text-slate-500 shrink-0">No Field</span>
                )}
              </div>
              <div className="mt-1 min-h-[30px] overflow-x-auto whitespace-nowrap text-right font-mono text-xl font-extrabold tracking-tight text-emerald-300 no-scrollbar">
                {activeLocked ? (
                  <span className="text-xs font-sans font-semibold text-amber-300">
                    Catalog price locked — use Req. Override
                  </span>
                ) : hasTarget ? (
                  activeValue || <span className="text-slate-600">0</span>
                ) : (
                  <span className="text-xs font-sans font-normal text-slate-500">
                    Tap any box to enter numbers
                  </span>
                )}
              </div>
            </div>

            {/* 4x4 Tactile Numpad Buttons */}
            <div className="p-2.5 grid grid-cols-4 gap-1.5">
              {["7", "8", "9"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => insertText(d)}
                  className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-lg font-extrabold text-white shadow-xs transition active:scale-95 cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={handleBackspace}
                title="Backspace"
                className="flex h-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-950/60 hover:bg-rose-800 text-rose-200 transition active:scale-95 cursor-pointer"
              >
                <Delete className="h-5 w-5" />
              </button>

              {["4", "5", "6"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => insertText(d)}
                  className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-lg font-extrabold text-white shadow-xs transition active:scale-95 cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={handleClear}
                title="Clear Field"
                className="flex h-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-950/60 hover:bg-amber-800 font-mono text-xs font-extrabold uppercase text-amber-200 transition active:scale-95 cursor-pointer"
              >
                CLR
              </button>

              {["1", "2", "3"].map((d) => (
                <button
                  key={d}
                  type="button"
                  onPointerDown={preventFocusLoss}
                  onClick={() => insertText(d)}
                  className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-lg font-extrabold text-white shadow-xs transition active:scale-95 cursor-pointer"
                >
                  {d}
                </button>
              ))}
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => stepFocusField(-1)}
                title="Previous Input Field"
                className="flex h-12 items-center justify-center gap-0.5 rounded-xl border border-white/10 bg-slate-900 hover:bg-slate-800 text-[11px] font-bold text-slate-300 transition active:scale-95 cursor-pointer"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => insertText("0")}
                className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-lg font-extrabold text-white shadow-xs transition active:scale-95 cursor-pointer"
              >
                0
              </button>
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => insertText("00")}
                className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-base font-extrabold text-slate-200 shadow-xs transition active:scale-95 cursor-pointer"
              >
                00
              </button>
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => insertText(".")}
                className="flex h-12 items-center justify-center rounded-xl border border-white/10 bg-slate-800/95 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-xl font-extrabold text-white shadow-xs transition active:scale-95 cursor-pointer"
              >
                .
              </button>
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => stepFocusField(1)}
                title="Next Input Field"
                className="flex h-12 items-center justify-center gap-0.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[11px] font-extrabold text-white shadow-sm transition active:scale-95 cursor-pointer"
              >
                <span>Next</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Compact Footer Hint */}
            <div className="flex items-center justify-between border-t border-white/10 bg-[#121822] px-3 py-1.5 text-[10px] text-slate-400">
              <span>
                {blockOsKeyboard
                  ? "System keyboard blocked · Tap ABC for text"
                  : "System keyboard enabled · Tap ABC for text"}
              </span>
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => {
                  const el = activeElRef.current;
                  if (el) el.blur();
                  setTextPadOpen(false);
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer shrink-0 ml-2"
              >
                <CornerDownLeft className="h-3 w-3" />
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
