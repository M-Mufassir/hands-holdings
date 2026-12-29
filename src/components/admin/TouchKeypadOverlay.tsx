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
} from "lucide-react";

interface TouchKeypadContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  textPadOpen: boolean;
  setTextPadOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const TouchKeypadContext = createContext<TouchKeypadContextValue>({
  open: false,
  setOpen: () => {},
  textPadOpen: false,
  setTextPadOpen: () => {},
});

export function useTouchKeypad() {
  return useContext(TouchKeypadContext);
}

export function TouchKeypadProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [textPadOpen, setTextPadOpen] = useState(false);

  return (
    <TouchKeypadContext.Provider value={{ open, setOpen, textPadOpen, setTextPadOpen }}>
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
  const { open, setOpen, textPadOpen, setTextPadOpen } = useTouchKeypad();
  const activeElRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const [activeLabel, setActiveLabel] = useState<string>("Tap any input field");
  const [activeValue, setActiveValue] = useState<string>("");
  const [activeLocked, setActiveLocked] = useState<boolean>(false);
  const [hasTarget, setHasTarget] = useState<boolean>(false);
  const [shiftOn, setShiftOn] = useState<boolean>(false);

  const syncDisplayFromEl = useCallback((el: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (!el || !document.contains(el)) {
      activeElRef.current = null;
      setHasTarget(false);
      setActiveLabel("Tap any input field");
      setActiveValue("");
      setActiveLocked(false);
      return;
    }
    setHasTarget(true);
    setActiveLabel(getFieldLabel(el));
    setActiveValue(el.value || "");
    setActiveLocked(Boolean(el.readOnly || el.disabled));
  }, []);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as Element | null;
      if (target && target.closest("[data-touch-keypad='true']")) return;
      if (isEditableElement(target)) {
        activeElRef.current = target;
        syncDisplayFromEl(target);
      }
    };

    const onInput = (e: Event) => {
      const target = e.target as Element | null;
      if (target && target === activeElRef.current) {
        syncDisplayFromEl(activeElRef.current);
      }
    };

    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("input", onInput, true);
    return () => {
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("input", onInput, true);
    };
  }, [syncDisplayFromEl]);

  // Keep display in sync when keypad is opened while an input is already focused
  useEffect(() => {
    if (open) {
      const cur = document.activeElement;
      if (isEditableElement(cur)) {
        activeElRef.current = cur;
      }
      syncDisplayFromEl(activeElRef.current);
    }
  }, [open, syncDisplayFromEl]);

  const getTarget = (): HTMLInputElement | HTMLTextAreaElement | null => {
    const el = activeElRef.current;
    if (!el || !document.contains(el)) {
      syncDisplayFromEl(null);
      return null;
    }
    if (el.readOnly || el.disabled) {
      setActiveLocked(true);
      return null;
    }
    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
    }
    return el;
  };

  const insertText = (text: string) => {
    const el = getTarget();
    if (!el) return;

    const isNumberInput =
      el instanceof HTMLInputElement && el.type.toLowerCase() === "number";

    if (isNumberInput) {
      const cur = el.value || "";
      // Only allow digits and single decimal point on number inputs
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
    // Scope to nearest modal/dialog if open, otherwise full document
    const scopeRoot =
      current?.closest("[role='dialog'], form, .fixed") || document.body;
    const allInputs = Array.from(
      scopeRoot.querySelectorAll("input, textarea")
    ).filter((node): node is HTMLInputElement | HTMLTextAreaElement => {
      if (!isEditableElement(node)) return false;
      if (node.disabled || node.readOnly) return false;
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
    nextEl.focus();
    nextEl.scrollIntoView({ block: "nearest", behavior: "smooth" });
    activeElRef.current = nextEl;
    syncDisplayFromEl(nextEl);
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
          title="Open Tablet Touch Numpad"
          className="group flex items-center gap-2 rounded-2xl border border-slate-700/90 bg-[#0d1117]/95 hover:bg-[#1a2230] px-3.5 py-3 text-white shadow-2xl shadow-black/40 backdrop-blur-md transition-all hover:scale-[1.03] active:scale-95 cursor-pointer"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#d4181f] text-white shadow-sm group-hover:-translate-x-0.5 transition-transform">
            <ChevronLeft className="h-4 w-4" />
          </span>
          <div className="text-left pr-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold leading-none">
              <Calculator className="h-3.5 w-3.5 text-emerald-400" />
              <span>Touch Numpad</span>
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-400 leading-none">
              Tablet POS Keypad
            </div>
          </div>
        </button>
      ) : (
        /* EXPANDED: Display-Viewable POS Numpad + Optional Hidden QWERTY Text Pad */
        <div className="animate-fade-scale flex flex-col lg:flex-row items-end gap-2.5">
          {/* OPTIONAL EXPANDABLE TEXT PAD (Hidden by default — for rare text-entry cases) */}
          {textPadOpen && (
            <div className="w-[410px] overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0f1520]/96 text-white shadow-2xl shadow-black/50 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#161f2e] px-3.5 py-2">
                <div className="flex items-center gap-2 text-[11px] font-bold text-slate-200">
                  <Keyboard className="h-3.5 w-3.5 text-sky-400" />
                  <span>Text Keyboard (QWERTY)</span>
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
                          className="flex h-10 flex-1 min-w-[33px] items-center justify-center rounded-lg border border-white/10 bg-slate-800/90 hover:bg-slate-700 active:bg-[#d4181f] font-mono text-sm font-bold text-white transition active:scale-95 cursor-pointer"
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
          <div className="w-[314px] overflow-hidden rounded-2xl border border-slate-700/90 bg-[#0d1117]/96 text-white shadow-2xl shadow-black/55 backdrop-blur-xl">
            {/* Top Bar */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#151c28] px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#d4181f] text-white">
                  <Calculator className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-200 truncate">
                  POS Numpad
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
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
              {/* Row 1 */}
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

              {/* Row 2 */}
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

              {/* Row 3 */}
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

              {/* Row 4 */}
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
              <span>Tap ABC for rare text typing</span>
              <button
                type="button"
                onPointerDown={preventFocusLoss}
                onClick={() => {
                  const el = activeElRef.current;
                  if (el) el.blur();
                  setTextPadOpen(false);
                  setOpen(false);
                }}
                className="inline-flex items-center gap-1 font-bold text-emerald-400 hover:text-emerald-300 cursor-pointer"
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
