"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Send,
  Sparkles,
  ArrowRight,
  Compass,
  ShieldAlert,
  Crown,
  MessageCircle,
  Mail,
  RotateCcw,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import {
  ADMIN_HELP_GUIDES,
  AdminHelpGuide,
  QUICK_ASK_PROMPTS,
  searchAdminHelp,
} from "@/lib/admin-help-kb";
import { useTouchKeypad } from "@/components/admin/TouchKeypadOverlay";

interface ChatEntry {
  id: string;
  sender: "assistant" | "user";
  text: string;
  guides?: AdminHelpGuide[];
  suggestions?: string[];
  timestamp: string;
}

interface AdminHelpAssistantProps {
  open: boolean;
  onClose: () => void;
  isSuperAdmin: boolean;
  adminUsername: string;
  pendingApprovalsCount: number;
  unreadOrdersCount: number;
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function AdminHelpAssistant({
  open,
  onClose,
  isSuperAdmin,
  adminUsername,
  pendingApprovalsCount,
  unreadOrdersCount,
}: AdminHelpAssistantProps) {
  const router = useRouter();
  const { setOpen: setKeypadOpen } = useTouchKeypad();
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [input, setInput] = useState("");
  const [viewMode, setViewMode] = useState<"chat" | "directory">("chat");
  const [messages, setMessages] = useState<ChatEntry[]>(() => [
    {
      id: "welcome",
      sender: "assistant",
      text: `Hi ${adminUsername || "Admin"}! Ask me anything about managing Hands Holding — like "I need to change the Banner, how?", "edit About page", or "send a price quote" — and I'll give you exact steps and direct route links.`,
      suggestions: QUICK_ASK_PROMPTS.slice(0, 6),
      timestamp: nowTime(),
    },
  ]);

  useEffect(() => {
    if (open && viewMode === "chat") {
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  }, [open, messages, viewMode]);

  const askQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    setViewMode("chat");

    const userMsg: ChatEntry = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: nowTime(),
    };

    const matches = searchAdminHelp(trimmed);
    let replyMsg: ChatEntry;

    if (matches.length > 0) {
      const primary = matches[0];
      const followUps = Array.from(
        new Set(matches.flatMap((m) => m.relatedPrompts || []))
      ).slice(0, 3);
      replyMsg = {
        id: `a-${Date.now() + 1}`,
        sender: "assistant",
        text:
          matches.length === 1
            ? `Here is the exact guide & direct route for "${primary.title}":`
            : `I found ${matches.length} matching guides with direct routes for you:`,
        guides: matches,
        suggestions: followUps.length > 0 ? followUps : QUICK_ASK_PROMPTS.slice(0, 3),
        timestamp: nowTime(),
      };
    } else {
      replyMsg = {
        id: `a-${Date.now() + 1}`,
        sender: "assistant",
        text: `I didn't find an exact shortcut for "${trimmed}", so here are our most-used admin sections — or browse All Routes above / contact TechTitude Labs support below:`,
        guides: [ADMIN_HELP_GUIDES[0], ADMIN_HELP_GUIDES[1], ADMIN_HELP_GUIDES[3]],
        suggestions: QUICK_ASK_PROMPTS.slice(2, 6),
        timestamp: nowTime(),
      };
    }

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    askQuestion(input);
  };

  const handleNavigateRoute = (href: string, action?: "open_keypad") => {
    if (action === "open_keypad") {
      setKeypadOpen(true);
      onClose();
      return;
    }
    router.push(href);
    onClose();
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: "assistant",
        text: `Chat cleared! Ask me any question about banners, products, quotes, invoices, page content, or settings.`,
        suggestions: QUICK_ASK_PROMPTS.slice(0, 6),
        timestamp: nowTime(),
      },
    ]);
    setViewMode("chat");
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[160] flex justify-end bg-slate-950/55 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Admin Help & Route Support Assistant"
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-right flex h-full w-full max-w-md sm:max-w-[460px] flex-col bg-[#f4f7fc] text-slate-900 shadow-2xl border-l border-slate-300"
      >
        {/* Top Vibrant Gradient Header */}
        <div className="bg-gradient-to-r from-[#0d1324] via-[#1b1838] to-[#5e1022] px-4 py-3.5 text-white shrink-0 border-b border-white/15">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#d4181f] via-[#f43f5e] to-indigo-500 shadow-lg ring-1 ring-white/25">
                <Sparkles className="h-4.5 w-4.5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display text-sm font-extrabold tracking-tight truncate">
                    Hands Holding Admin Guide
                  </h2>
                  <span className="rounded-full bg-emerald-400/20 border border-emerald-400/40 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-emerald-300">
                    Instant
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 truncate">
                  Ask how to do anything · Direct route launcher
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleResetChat}
                title="Reset chat"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 transition cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Guide"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 hover:bg-[#d4181f] text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Role Context Strip + Chat / All Routes Mode Switch */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="inline-flex rounded-xl bg-black/35 p-0.5 border border-white/15">
              <button
                type="button"
                onClick={() => setViewMode("chat")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "chat"
                    ? "bg-white text-[#0d1324] shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span>Ask Chat</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("directory")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  viewMode === "directory"
                    ? "bg-white text-[#0d1324] shadow-xs"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>All Guides ({ADMIN_HELP_GUIDES.length})</span>
              </button>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                isSuperAdmin
                  ? "bg-amber-400/20 border border-amber-300/45 text-amber-200"
                  : "bg-sky-400/20 border border-sky-300/45 text-sky-200"
              }`}
            >
              {isSuperAdmin ? <Crown className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
              <span>{isSuperAdmin ? "Super Admin" : "Admin Role"}</span>
            </span>
          </div>
        </div>

        {/* Live Context Alert Strip (if unread orders or pending approvals exist) */}
        {(pendingApprovalsCount > 0 || unreadOrdersCount > 0) && (
          <div className="flex flex-wrap items-center gap-1.5 border-b border-indigo-200/80 bg-indigo-50/90 px-4 py-2 text-[11px] shrink-0">
            <span className="font-extrabold text-indigo-950">Live:</span>
            {unreadOrdersCount > 0 && (
              <button
                type="button"
                onClick={() => handleNavigateRoute("/admin/orders")}
                className="inline-flex items-center gap-1 rounded-full bg-red-100 hover:bg-red-200 border border-red-200 px-2.5 py-0.5 font-bold text-[#b91c1c] transition cursor-pointer"
              >
                <span>{unreadOrdersCount} new order(s)</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
            {pendingApprovalsCount > 0 && (
              <button
                type="button"
                onClick={() => handleNavigateRoute("/admin/approvals")}
                className="inline-flex items-center gap-1 rounded-full bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2.5 py-0.5 font-bold text-amber-900 transition cursor-pointer"
              >
                <span>{pendingApprovalsCount} approval(s)</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {/* MAIN BODY: CHAT VIEW OR FULL DIRECTORY */}
        {viewMode === "directory" ? (
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            <p className="text-xs text-slate-600">
              Tap any topic below to view step-by-step instructions and jump straight to its page.
            </p>
            {ADMIN_HELP_GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => askQuestion(g.title)}
                className="w-full text-left rounded-xl border border-slate-200/90 bg-white hover:border-indigo-400 hover:shadow-md p-3.5 transition cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700">
                    {g.category}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#d4181f] group-hover:translate-x-0.5 transition" />
                </div>
                <div className="mt-1.5 font-display text-xs font-extrabold text-slate-900 group-hover:text-[#d4181f] transition">
                  {g.title}
                </div>
                <p className="mt-1 text-[11px] text-slate-500 line-clamp-2">{g.summary}</p>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[94%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                    msg.sender === "user"
                      ? "bg-gradient-to-r from-[#0d1324] to-[#232e4d] text-white rounded-br-sm font-medium"
                      : "bg-white border border-slate-200/90 text-slate-800 rounded-bl-sm"
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Rich Guide Cards + Direct Route Navigation Buttons */}
                  {msg.guides && msg.guides.length > 0 && (
                    <div className="mt-3 space-y-3">
                      {msg.guides.map((guide) => (
                        <div
                          key={guide.id}
                          className="rounded-xl border border-indigo-100 bg-gradient-to-br from-slate-50 to-indigo-50/40 p-3 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="inline-block rounded bg-indigo-100 px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-indigo-800">
                                {guide.category}
                              </span>
                              <h3 className="mt-1 font-display text-xs font-extrabold text-[#0d1324]">
                                {guide.title}
                              </h3>
                            </div>
                          </div>

                          <ol className="space-y-1.5 pl-4 list-decimal text-[11.5px] text-slate-700">
                            {guide.steps.map((step, i) => (
                              <li key={i} className="leading-snug">
                                {step}
                              </li>
                            ))}
                          </ol>

                          {/* Role-Aware Approval Note */}
                          {guide.requiresSuperAdminApproval && (
                            <div
                              className={`flex items-start gap-1.5 rounded-lg px-2.5 py-1.5 text-[10.5px] font-semibold ${
                                isSuperAdmin
                                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                                  : "bg-amber-50 border border-amber-200 text-amber-900"
                              }`}
                            >
                              {isSuperAdmin ? (
                                <Crown className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              ) : (
                                <ShieldAlert className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                              )}
                              <span>
                                {isSuperAdmin
                                  ? "Super Admin: Your changes publish live immediately."
                                  : "Admin Role: Submitting this queues an Approval Request for Super Admin review."}
                              </span>
                            </div>
                          )}

                          {/* Direct Clickable Route Cards */}
                          <div className="space-y-1.5 pt-0.5">
                            {guide.routes.map((route) => (
                              <button
                                key={`${guide.id}-${route.href}-${route.label}`}
                                type="button"
                                onClick={() => handleNavigateRoute(route.href, route.action)}
                                className="group flex w-full items-center justify-between gap-2 rounded-xl border border-indigo-200/90 bg-white hover:border-[#d4181f] hover:bg-red-50/40 px-3 py-2 text-left shadow-2xs transition cursor-pointer"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#0d1324] group-hover:text-[#d4181f]">
                                    <Compass className="h-3.5 w-3.5 text-indigo-600 group-hover:text-[#d4181f] shrink-0" />
                                    <span className="truncate">{route.label}</span>
                                  </div>
                                  <div className="mt-0.5 font-mono text-[9.5px] text-slate-500 truncate">
                                    {route.breadcrumb}
                                  </div>
                                </div>
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0d1324] group-hover:bg-[#d4181f] text-white transition">
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Follow-Up Chips */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {msg.suggestions.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => askQuestion(q)}
                          className="rounded-full border border-indigo-200 bg-indigo-50/70 hover:bg-[#d4181f] hover:border-[#d4181f] hover:text-white px-2.5 py-1 text-[10.5px] font-bold text-indigo-900 transition cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="mt-1 px-1 text-[9.5px] font-medium text-slate-400">
                  {msg.sender === "user" ? "You" : "Admin Guide"} • {msg.timestamp}
                </span>
              </div>
            ))}
            <div ref={scrollEndRef} />
          </div>
        )}

        {/* Bottom Input Bar + Direct Developer Escalation Strip */}
        <div className="border-t border-slate-200 bg-white p-3 space-y-2.5 shrink-0">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Ask e.g. "I need to change the Banner, how?"'
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#d4181f] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#d4181f] to-[#b11218] hover:brightness-110 disabled:opacity-45 text-white shadow-md transition cursor-pointer"
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-500 px-0.5">
            <span>Need developer help?</span>
            <div className="flex items-center gap-2">
              <a
                href="https://wa.me/94740747677?text=Hello%20TechTitude%20Labs%20Support!%20I%20need%20help%20with%20the%20Hands%20Holding%20Admin%20Portal."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 font-bold text-emerald-700 transition"
              >
                <MessageCircle className="h-3 w-3" />
                <span>WhatsApp Support</span>
              </a>
              <a
                href="mailto:info@techtitudelabs.com"
                className="inline-flex items-center gap-1 rounded-md bg-sky-50 hover:bg-sky-100 border border-sky-200 px-2 py-0.5 font-bold text-sky-700 transition"
              >
                <Mail className="h-3 w-3" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
