import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { PageCommentKind } from "@/lib/types";

export const dynamic = "force-dynamic";

function normalizePageKey(raw?: string | null): string {
  const cleaned = (raw || "/").trim().split("?")[0].split("#")[0];
  if (!cleaned || cleaned === "/") return "/";
  const normalized = cleaned.replace(/\/+$/, "");
  return normalized.slice(0, 120) || "/";
}

function normalizeVisitorToken(raw?: string | null): string {
  const cleaned = (raw || "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned.slice(0, 80);
}

const VALID_KINDS: PageCommentKind[] = ["comment", "suggestion", "wish"];

export async function GET(request: NextRequest) {
  try {
    const pageKey = normalizePageKey(request.nextUrl.searchParams.get("pageKey"));
    const visitorToken = normalizeVisitorToken(request.nextUrl.searchParams.get("visitorToken"));
    const scope = request.nextUrl.searchParams.get("scope") === "all" ? "all" : "page";

    const [pageLikes, totalSiteLikes, existingLike, pageComments, allCommentsCount] =
      await Promise.all([
        prisma.pageLike.count({ where: { pageKey } }),
        prisma.pageLike.count(),
        visitorToken
          ? prisma.pageLike.findUnique({
              where: { pageKey_visitorToken: { pageKey, visitorToken } },
              select: { id: true },
            })
          : Promise.resolve(null),
        prisma.pageComment.findMany({
          where:
            scope === "all"
              ? { status: "visible" }
              : { pageKey, status: "visible" },
          orderBy: { createdAt: "desc" },
          take: 50,
          select: {
            id: true,
            pageKey: true,
            authorName: true,
            kind: true,
            message: true,
            createdAt: true,
          },
        }),
        prisma.pageComment.count({ where: { status: "visible" } }),
      ]);

    const pageCommentCount =
      scope === "page"
        ? pageComments.length
        : await prisma.pageComment.count({ where: { pageKey, status: "visible" } });

    return NextResponse.json(
      {
        pageKey,
        pageLikes,
        totalSiteLikes,
        hasLiked: Boolean(existingLike),
        pageCommentCount,
        allCommentsCount,
        comments: pageComments.map((c) => ({
          id: c.id,
          pageKey: c.pageKey,
          authorName: c.authorName,
          kind: (VALID_KINDS.includes(c.kind as PageCommentKind)
            ? c.kind
            : "comment") as PageCommentKind,
          message: c.message,
          createdAt: c.createdAt.toISOString(),
        })),
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/engagement error:", err);
    return NextResponse.json(
      {
        pageKey: "/",
        pageLikes: 0,
        totalSiteLikes: 0,
        hasLiked: false,
        pageCommentCount: 0,
        allCommentsCount: 0,
        comments: [],
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
      pageKey?: string;
      visitorToken?: string;
      authorName?: string;
      kind?: string;
      message?: string;
    };

    const action = body.action === "comment" ? "comment" : "like";
    const pageKey = normalizePageKey(body.pageKey);
    const visitorToken = normalizeVisitorToken(body.visitorToken);

    if (action === "like") {
      if (!visitorToken || visitorToken.length < 6) {
        return NextResponse.json({ error: "Invalid visitor session token." }, { status: 400 });
      }

      let alreadyVoted = false;
      try {
        await prisma.pageLike.create({
          data: { pageKey, visitorToken },
        });
      } catch {
        // Unique constraint (pageKey, visitorToken) ensures strictly 1 vote per user per page
        alreadyVoted = true;
      }

      const [pageLikes, totalSiteLikes] = await Promise.all([
        prisma.pageLike.count({ where: { pageKey } }),
        prisma.pageLike.count(),
      ]);

      return NextResponse.json(
        {
          ok: true,
          alreadyVoted,
          hasLiked: true,
          pageKey,
          pageLikes,
          totalSiteLikes,
        },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    // action === "comment"
    const authorName = (body.authorName || "").trim().slice(0, 60);
    const message = (body.message || "").trim().slice(0, 500);
    const kind: PageCommentKind = VALID_KINDS.includes(body.kind as PageCommentKind)
      ? (body.kind as PageCommentKind)
      : "comment";

    if (authorName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your name (at least 2 characters)." },
        { status: 400 }
      );
    }
    if (message.length < 2) {
      return NextResponse.json(
        { error: "Please write a short comment, suggestion, or launch wish." },
        { status: 400 }
      );
    }

    const created = await prisma.pageComment.create({
      data: {
        pageKey,
        visitorToken,
        authorName,
        kind,
        message,
        status: "visible",
      },
    });

    const [pageCommentCount, allCommentsCount] = await Promise.all([
      prisma.pageComment.count({ where: { pageKey, status: "visible" } }),
      prisma.pageComment.count({ where: { status: "visible" } }),
    ]);

    return NextResponse.json(
      {
        ok: true,
        pageCommentCount,
        allCommentsCount,
        comment: {
          id: created.id,
          pageKey: created.pageKey,
          authorName: created.authorName,
          kind,
          message: created.message,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("POST /api/engagement error:", err);
    return NextResponse.json(
      { error: "Could not save your feedback right now. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
