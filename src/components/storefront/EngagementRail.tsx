"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Heart,
  MessageCircle,
  Share2,
  Send,
  X,
  Sparkles,
  Lightbulb,
  Check,
  Copy,
  Loader2,
  PartyPopper,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { PageCommentItem, PageCommentKind } from "@/lib/types";

interface EngagementRailProps {
  storeName: string;
  enabled?: boolean;
  hidden?: boolean;
  mobileElevated?: boolean;
}

const VISITOR_TOKEN_KEY = "hh_visitor_token_v1";
const LIKED_PAGES_KEY = "hh_liked_pages_v1";
const AUTHOR_NAME_KEY = "hh_comment_author_v1";

function getOrCreateVisitorToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing =
      window.localStorage.getItem(VISITOR_TOKEN_KEY) ||
      window.sessionStorage.getItem(VISITOR_TOKEN_KEY);
    if (existing && existing.length >= 8) {
      window.localStorage.setItem(VISITOR_TOKEN_KEY, existing);
      window.sessionStorage.setItem(VISITOR_TOKEN_KEY, existing);
      return existing;
    }
    const token = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_TOKEN_KEY, token);
    window.sessionStorage.setItem(VISITOR_TOKEN_KEY, token);
    return token;
  } catch {
    return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }
}

function getCachedLikedPages(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw =
      window.localStorage.getItem(LIKED_PAGES_KEY) ||
      window.sessionStorage.getItem(LIKED_PAGES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function markPageLikedInCache(pageKey: string) {
  if (typeof window === "undefined") return;
  try {
    const map = getCachedLikedPages();
    map[pageKey] = true;
    const serialized = JSON.stringify(map);
    window.localStorage.setItem(LIKED_PAGES_KEY, serialized);
    window.sessionStorage.setItem(LIKED_PAGES_KEY, serialized);
  } catch {
    // Ignore restricted storage
  }
}

function getPageDisplayName(pathname: string): string {
  if (pathname === "/") return "Welcome Page";
  if (pathname.startsWith("/shop/")) return "Product Showcase";
  if (pathname.startsWith("/shop")) return "All Products Catalog";
  if (pathname.startsWith("/services")) return "Our Services";
  if (pathname.startsWith("/gallery")) return "Projects & Gallery";
  if (pathname.startsWith("/about")) return "Our Company";
  if (pathname.startsWith("/contact")) return "Get in Touch";
  if (pathname.startsWith("/offers")) return "Special Offers";
  return "Hands Holding";
}

function formatCompactCount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 45) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-LK", { month: "short", day: "numeric" });
}

const KIND_META: Record<
  PageCommentKind,
  { label: string; pill: string; avatarBg: string; icon: React.ComponentType<{ className?: string }> }
> = {
  wish: {
    label: "Launch Wish",
    pill: "bg-amber-500/15 border-amber-400/40 text-amber-200",
    avatarBg: "from-amber-400 to-orange-500 text-[#120b02]",
    icon: PartyPopper,
  },
  suggestion: {
    label: "Suggestion",
    pill: "bg-sky-500/15 border-sky-400/40 text-sky-200",
    avatarBg: "from-sky-400 to-blue-600 text-white",
    icon: Lightbulb,
  },
  comment: {
    label: "Comment",
    pill: "bg-[#D91A1A]/18 border-[#D91A1A]/45 text-[#ff9ca2]",
    avatarBg: "from-[#D91A1A] to-[#8F1D1E] text-white",
    icon: MessageCircle,
  },
};

export function EngagementRail({
  storeName,
  enabled = true,
  hidden = false,
  mobileElevated = false,
}: EngagementRailProps) {
  const pathname = usePathname() || "/";
  const pageKey = useMemo(() => {
    if (!pathname || pathname === "/") return "/";
    return pathname.replace(/\/+$/, "");
  }, [pathname]);
  const pageLabel = useMemo(() => getPageDisplayName(pageKey), [pageKey]);

  const [visitorToken, setVisitorToken] = useState<string>("");
  const [pageLikes, setPageLikes] = useState<number>(0);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [likeBurst, setLikeBurst] = useState<boolean>(false);
  const [likeNotice, setLikeNotice] = useState<string>("");
  const [liking, setLiking] = useState<boolean>(false);

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const [commentScope, setCommentScope] = useState<"page" | "all">("all");
  const [comments, setComments] = useState<PageCommentItem[]>([]);
  const [pageCommentCount, setPageCommentCount] = useState<number>(0);
  const [allCommentsCount, setAllCommentsCount] = useState<number>(0);
  const [loadingComments, setLoadingComments] = useState<boolean>(false);

  const [authorName, setAuthorName] = useState<string>("");
  const [commentKind, setCommentKind] = useState<PageCommentKind>("wish");
  const [messageText, setMessageText] = useState<string>("");
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);
  const [commentFeedback, setCommentFeedback] = useState<string>("");
  const [commentError, setCommentError] = useState<string>("");

  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const token = getOrCreateVisitorToken();
    setVisitorToken(token);
    try {
      const savedName = window.localStorage.getItem(AUTHOR_NAME_KEY);
      if (savedName) setAuthorName(savedName);
    } catch {
      // Ignore
    }
  }, []);

  const fetchEngagement = useCallback(
    async (scopeToLoad: "page" | "all", tokenVal: string) => {
      if (!tokenVal) return;
      setLoadingComments(true);
      try {
        const res = await fetch(
          `/api/engagement?pageKey=${encodeURIComponent(pageKey)}&visitorToken=${encodeURIComponent(
            tokenVal
          )}&scope=${scopeToLoad}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          pageLikes?: number;
          hasLiked?: boolean;
          pageCommentCount?: number;
          allCommentsCount?: number;
          comments?: PageCommentItem[];
        };
        setPageLikes(typeof data.pageLikes === "number" ? data.pageLikes : 0);
        const cached = Boolean(getCachedLikedPages()[pageKey]);
        setHasLiked(Boolean(data.hasLiked) || cached);
        setPageCommentCount(typeof data.pageCommentCount === "number" ? data.pageCommentCount : 0);
        setAllCommentsCount(typeof data.allCommentsCount === "number" ? data.allCommentsCount : 0);
        if (Array.isArray(data.comments)) setComments(data.comments);
      } catch {
        // Ignore transient offline error
      } finally {
        setLoadingComments(false);
      }
    },
    [pageKey]
  );

  useEffect(() => {
    if (!visitorToken) return;
    setHasLiked(Boolean(getCachedLikedPages()[pageKey]));
    setShareOpen(false);
    fetchEngagement(commentScope, visitorToken);
  }, [pageKey, visitorToken, commentScope, fetchEngagement]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  // Broadcast live like state so LaunchWeekBanner stays in sync
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent("hh:engagement-state", {
        detail: { pageKey, pageLikes, hasLiked, allCommentsCount },
      })
    );
  }, [pageKey, pageLikes, hasLiked, allCommentsCount]);

  // Allow external triggers (e.g. Launching Week banner) to trigger Like or open Comments directly
  const likeClickRef = useRef<() => void>(() => {});
  useEffect(() => {
    if (!enabled) return;
    const onOpenComments = () => {
      setShareOpen(false);
      setDrawerOpen(true);
    };
    const onTriggerLike = () => {
      likeClickRef.current();
    };
    window.addEventListener("hh:open-engagement-comments", onOpenComments);
    window.addEventListener("hh:trigger-page-like", onTriggerLike);
    return () => {
      window.removeEventListener("hh:open-engagement-comments", onOpenComments);
      window.removeEventListener("hh:trigger-page-like", onTriggerLike);
    };
  }, [enabled]);

  const flashNotice = (msg: string) => {
    setLikeNotice(msg);
    if (noticeTimerRef.current) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setLikeNotice(""), 2200);
  };

  const handleLikeClick = async () => {
    if (liking) return;
    const token = visitorToken || getOrCreateVisitorToken();
    if (!visitorToken) setVisitorToken(token);

    if (hasLiked || getCachedLikedPages()[pageKey]) {
      setHasLiked(true);
      setLikeBurst(true);
      window.setTimeout(() => setLikeBurst(false), 600);
      flashNotice("Liked this page ✓");
      return;
    }

    setLiking(true);
    setHasLiked(true);
    setPageLikes((c) => c + 1);
    setLikeBurst(true);
    markPageLikedInCache(pageKey);
    flashNotice("Thanks for the love! ❤️");
    window.setTimeout(() => setLikeBurst(false), 750);

    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "like",
          pageKey,
          visitorToken: token,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { pageLikes?: number };
        if (typeof data.pageLikes === "number") setPageLikes(data.pageLikes);
      }
    } catch {
      // Optimistic count already cached locally
    } finally {
      setLiking(false);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingComment) return;
    const nameTrim = authorName.trim();
    const msgTrim = messageText.trim();
    if (nameTrim.length < 2) {
      setCommentError("Please enter your name.");
      return;
    }
    if (msgTrim.length < 2) {
      setCommentError("Please write a comment, suggestion, or launch wish.");
      return;
    }

    setSubmittingComment(true);
    setCommentError("");
    setCommentFeedback("");
    const token = visitorToken || getOrCreateVisitorToken();

    try {
      const res = await fetch("/api/engagement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "comment",
          pageKey,
          visitorToken: token,
          authorName: nameTrim,
          kind: commentKind,
          message: msgTrim,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        comment?: PageCommentItem;
        pageCommentCount?: number;
        allCommentsCount?: number;
      };
      if (!res.ok || !data.comment) {
        setCommentError(data.error || "Could not submit right now.");
      } else {
        try {
          window.localStorage.setItem(AUTHOR_NAME_KEY, nameTrim);
        } catch {
          // Ignore
        }
        setComments((prev) => [data.comment!, ...prev]);
        if (typeof data.pageCommentCount === "number") setPageCommentCount(data.pageCommentCount);
        if (typeof data.allCommentsCount === "number") setAllCommentsCount(data.allCommentsCount);
        setMessageText("");
        setCommentFeedback("Posted! Thank you for sharing your feedback 🎉");
        window.setTimeout(() => setCommentFeedback(""), 3200);
      }
    } catch {
      setCommentError("Network issue — please try again.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const getShareDetails = () => {
    const url =
      typeof window !== "undefined" ? window.location.href : `https://handsholding.lk${pageKey}`;
    const text = `🎉 Check out the newly launched ${storeName} website (${pageLabel})! Electronics, Arduino & Robotics, LED & Solar Lighting, SHARP ACs, Elevators & Zee Computer Solutions in Negombo, Sri Lanka:\n\n${url}`;
    return { url, text };
  };

  const handleWhatsAppShare = () => {
    const { text } = getShareDetails();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setShareOpen(false);
  };

  const handleCopyLink = async () => {
    const { url } = getShareDetails();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => {
        setCopiedLink(false);
        setShareOpen(false);
      }, 1400);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    const { url, text } = getShareDetails();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${storeName} — ${pageLabel}`,
          text,
          url,
        });
        setShareOpen(false);
      } catch {
        // User dismissed share sheet
      }
    } else {
      handleWhatsAppShare();
    }
  };

  likeClickRef.current = handleLikeClick;

  if (!enabled) return null;

  const visibleRail = !hidden && !drawerOpen;

  const railButtons = (
    <div className="relative flex flex-col items-center gap-2">
      {/* Subtle Live Toast Bubble (e.g. "Thanks for the love! ❤️") */}
      {likeNotice && (
        <div className="animate-fade-scale pointer-events-none absolute -top-9 right-0 whitespace-nowrap rounded-full border border-[#D91A1A]/50 bg-[#0b0d12]/95 px-3 py-1 text-[10.5px] font-extrabold text-white shadow-xl backdrop-blur-md">
          {likeNotice}
        </div>
      )}

      {/* Compact WhatsApp & Copy Share Popover */}
      {shareOpen && (
        <div className="animate-fade-scale absolute bottom-0 right-[58px] w-60 overflow-hidden rounded-2xl border border-white/15 bg-[#0b0809]/96 p-2.5 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-white/10">
            <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-zinc-300">
              Share {pageLabel}
            </span>
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              className="rounded-md p-0.5 text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Close share menu"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-2 space-y-1.5">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="flex w-full items-center gap-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] px-3 py-2.5 text-xs font-extrabold text-white transition cursor-pointer"
            >
              <FaWhatsapp className="h-4 w-4 shrink-0" />
              <span>Share on WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex w-full items-center gap-2.5 rounded-xl border border-white/14 bg-white/[0.06] hover:bg-white/15 px-3 py-2 text-xs font-bold text-white transition cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="text-emerald-300">Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-zinc-300 shrink-0" />
                  <span>Copy Page Link</span>
                </>
              )}
            </button>
            {typeof navigator !== "undefined" && typeof navigator.share === "function" && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="flex w-full items-center gap-2.5 rounded-xl border border-white/14 bg-white/[0.06] hover:bg-white/15 px-3 py-2 text-xs font-bold text-zinc-200 transition cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <span>More Share Options</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TikTok / Instagram Frosted Glass Vertical Capsule */}
      <div className="flex flex-col items-center gap-2.5 rounded-full border border-white/15 bg-[#0b0809]/88 p-1.5 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        {/* 1. LIKE BUTTON + COUNT */}
        <button
          type="button"
          onClick={handleLikeClick}
          aria-label={hasLiked ? "You liked this page" : "Like this page"}
          title={hasLiked ? "Liked ✓ (1 vote per page)" : "Like this page"}
          className="group relative flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span
            className={`relative flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border transition-all duration-300 ${
              hasLiked
                ? "border-rose-300/70 bg-gradient-to-br from-[#FF2636] to-[#B41C1C] text-white shadow-[0_0_20px_-2px_rgba(255,38,54,0.85)] scale-105"
                : "border-white/15 bg-white/[0.08] text-white hover:border-[#FF2636]/75 hover:bg-[#D91A1A]/25"
            }`}
          >
            {likeBurst && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#ff5a63] animate-ping"
              />
            )}
            <Heart
              className={`h-4 w-4 md:h-[18px] md:w-[18px] transition-transform duration-200 group-active:scale-125 ${
                hasLiked ? "fill-white text-white" : "text-rose-200 group-hover:text-white"
              }`}
            />
          </span>
          <span className="font-mono text-[9.5px] font-extrabold text-white/90 leading-none">
            {formatCompactCount(pageLikes)}
          </span>
        </button>

        {/* 2. COMMENTS & SUGGESTIONS BUTTON + COUNT */}
        <button
          type="button"
          onClick={() => {
            setShareOpen(false);
            setDrawerOpen(true);
            if (visitorToken) fetchEngagement(commentScope, visitorToken);
          }}
          aria-label="Open Comments and Suggestions"
          title="Comments, Suggestions & Launch Wishes"
          className="group relative flex flex-col items-center gap-0.5 cursor-pointer"
        >
          <span className="flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-sky-200 hover:border-sky-400/75 hover:bg-sky-500/25 hover:text-white transition-all duration-200">
            <MessageCircle className="h-4 w-4 md:h-[18px] md:w-[18px] transition-transform group-active:scale-110" />
          </span>
          <span className="font-mono text-[9.5px] font-extrabold text-white/90 leading-none">
            {formatCompactCount(allCommentsCount)}
          </span>
        </button>

        {/* 3. WHATSAPP SHARE BUTTON */}
        <button
          type="button"
          onClick={() => setShareOpen((v) => !v)}
          aria-label="Share this page on WhatsApp"
          title="Share on WhatsApp"
          className="group relative flex flex-col items-center gap-0.5 pb-0.5 cursor-pointer"
        >
          <span
            className={`flex h-9 w-9 md:h-10 md:w-10 items-center justify-center rounded-full border transition-all duration-200 ${
              shareOpen
                ? "border-emerald-300 bg-[#16a34a] text-white shadow-md"
                : "border-white/15 bg-white/[0.08] text-emerald-300 hover:border-emerald-400/75 hover:bg-emerald-500/25 hover:text-white"
            }`}
          >
            <Share2 className="h-4 w-4 md:h-[17px] md:w-[17px]" />
          </span>
          <span className="font-mono text-[8.5px] font-bold uppercase tracking-wider text-zinc-300 leading-none">
            Share
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* DESKTOP / TABLET FLOATING RAIL — Right Above Contact / WhatsApp Button */}
      <div
        className={`hidden md:flex fixed right-6 z-40 transition-all duration-300 ${
          mobileElevated ? "bottom-[136px]" : "bottom-[78px]"
        } ${
          visibleRail
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        {railButtons}
      </div>

      {/* MOBILE FLOATING RAIL — Bottom-Right Corner Above Bottom Bar / Scroll Orb */}
      <div
        className={`md:hidden fixed right-2.5 z-30 transition-all duration-300 ${
          mobileElevated ? "bottom-[128px]" : "bottom-[72px]"
        } ${
          visibleRail
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-4 pointer-events-none"
        }`}
      >
        {railButtons}
      </div>

      {/* INSTAGRAM / TIKTOK STYLE SLIDE-UP / SIDE COMMENTS & SUGGESTIONS DRAWER */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-[115] flex items-end md:items-center md:justify-end bg-black/70 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="animate-fade-scale w-full md:w-[430px] max-h-[86vh] md:h-[calc(100vh-2rem)] md:mr-4 flex flex-col overflow-hidden rounded-t-3xl md:rounded-3xl border border-white/15 bg-[#0b0809] text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Grab Handle (Mobile) + Header */}
            <div className="border-b border-white/10 bg-gradient-to-r from-[#120c0d] via-[#1b1015] to-[#120c0d] px-5 pt-3 pb-4">
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/20 md:hidden" />
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#ff8b92]">
                    <Sparkles className="h-3 w-3 text-[#ff3b47]" />
                    <span>Live Launch Wall · {pageLabel}</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-extrabold text-white">
                    Comments, Suggestions &amp; Wishes
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close comments drawer"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 hover:bg-[#D91A1A] text-white transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Interactive Stats + Scope Switch */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-white/12 bg-black/40 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setCommentScope("all")}
                    className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                      commentScope === "all"
                        ? "bg-[#D91A1A] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    All Launch Wall ({allCommentsCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCommentScope("page")}
                    className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                      commentScope === "page"
                        ? "bg-white text-[#0b0d12]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    This Page ({pageCommentCount})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleLikeClick}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold transition cursor-pointer ${
                    hasLiked
                      ? "border-rose-400/60 bg-[#D91A1A]/25 text-rose-200"
                      : "border-white/15 bg-white/8 text-white hover:border-[#D91A1A]"
                  }`}
                >
                  <Heart className={`h-3.5 w-3.5 ${hasLiked ? "fill-[#ff3b47] text-[#ff3b47]" : ""}`} />
                  <span className="font-mono">{pageLikes} Likes</span>
                </button>
              </div>
            </div>

            {/* Scrollable Live Feed */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {loadingComments && comments.length === 0 ? (
                <div className="py-12 text-center text-xs text-zinc-400 flex flex-col items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-[#ff5a63]" />
                  <span>Loading live comments...</span>
                </div>
              ) : comments.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center space-y-2">
                  <PartyPopper className="mx-auto h-8 w-8 text-amber-400" />
                  <div className="font-display text-sm font-extrabold text-white">
                    Be the first to leave a wish or suggestion!
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Share your thoughts about the new {storeName} experience, request a product, or
                    drop a launch congratulation below.
                  </p>
                </div>
              ) : (
                comments.map((item) => {
                  const meta = KIND_META[item.kind] || KIND_META.comment;
                  const KindIcon = meta.icon;
                  const initial = (item.authorName || "G").trim().charAt(0).toUpperCase();
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-extrabold ${meta.avatarBg}`}
                          >
                            {initial}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-white truncate">
                              {item.authorName}
                            </div>
                            <div className="text-[10px] text-zinc-400">
                              {formatRelativeTime(item.createdAt)} ·{" "}
                              <span className="text-zinc-500">
                                {getPageDisplayName(item.pageKey)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-bold shrink-0 ${meta.pill}`}
                        >
                          <KindIcon className="h-2.5 w-2.5" />
                          <span>{meta.label}</span>
                        </span>
                      </div>

                      <p className="text-xs sm:text-[13px] text-zinc-200 leading-relaxed whitespace-pre-wrap break-words">
                        {item.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Instant Composer */}
            <form
              onSubmit={handlePostComment}
              className="border-t border-white/12 bg-[#0b0809] p-4 space-y-2.5"
            >
              {/* Tag Selector */}
              <div className="flex items-center gap-1.5">
                {(["wish", "suggestion", "comment"] as PageCommentKind[]).map((k) => {
                  const meta = KIND_META[k];
                  const Icon = meta.icon;
                  const active = commentKind === k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCommentKind(k)}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-extrabold transition cursor-pointer ${
                        active
                          ? "border-[#D91A1A] bg-[#D91A1A] text-white"
                          : "border-white/14 bg-white/[0.05] text-zinc-300 hover:border-white/35"
                      }`}
                    >
                      <Icon className="h-3 w-3" />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>

              {commentError && (
                <div className="text-[11px] font-semibold text-rose-300">{commentError}</div>
              )}
              {commentFeedback && (
                <div className="text-[11px] font-semibold text-emerald-300">{commentFeedback}</div>
              )}

              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Your Name *"
                  className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs text-white placeholder:text-zinc-400 focus:border-[#D91A1A] focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    maxLength={500}
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={
                      commentKind === "suggestion"
                        ? "Share a suggestion or product request..."
                        : commentKind === "wish"
                          ? "Write a launch congratulation or wish..."
                          : "Leave a comment about this page..."
                    }
                    className="flex-1 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-400 focus:border-[#D91A1A] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#D91A1A] to-[#B41C1C] hover:brightness-110 disabled:opacity-60 px-4 py-2.5 text-xs font-extrabold text-white transition cursor-pointer shrink-0"
                  >
                    {submittingComment ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Post</span>
                  </button>
                </div>
              </div>

              {/* Quick WhatsApp Share Strip inside Drawer */}
              <div className="pt-1 flex items-center justify-between gap-2 text-[10.5px] text-zinc-400">
                <span>Love the new site? Invite friends!</span>
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#16a34a]/20 border border-emerald-400/35 hover:bg-[#16a34a] px-2.5 py-1 text-[10.5px] font-bold text-emerald-300 hover:text-white transition cursor-pointer"
                >
                  <FaWhatsapp className="h-3 w-3" />
                  <span>Share on WhatsApp</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
