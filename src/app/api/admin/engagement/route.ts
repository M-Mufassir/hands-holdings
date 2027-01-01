import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getLiveAdminSession } from "@/lib/auth";
import { PageCommentKind } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_KINDS: PageCommentKind[] = ["comment", "suggestion", "wish"];

function getPageLabel(pageKey: string): string {
  if (!pageKey || pageKey === "/") return "Home (Welcome Page)";
  if (pageKey === "/shop") return "Shop All";
  if (pageKey.startsWith("/shop/")) return `Product: ${pageKey.replace("/shop/", "")}`;
  if (pageKey === "/services") return "Services";
  if (pageKey === "/gallery") return "Projects & Gallery";
  if (pageKey === "/about") return "About Us";
  if (pageKey === "/contact") return "Contact Us";
  if (pageKey === "/offers") return "Special Offers";
  if (pageKey === "/checkout") return "Checkout";
  return pageKey;
}

export async function GET() {
  try {
    const session = await getLiveAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [likesByPage, comments] = await Promise.all([
      prisma.pageLike.groupBy({
        by: ["pageKey"],
        _count: { id: true },
      }),
      prisma.pageComment.findMany({
        orderBy: { createdAt: "desc" },
        take: 250,
      }),
    ]);

    const breakdownMap = new Map<
      string,
      { pageKey: string; label: string; likes: number; comments: number; visibleComments: number }
    >();

    let totalLikes = 0;
    for (const row of likesByPage) {
      const count = row._count.id;
      totalLikes += count;
      breakdownMap.set(row.pageKey, {
        pageKey: row.pageKey,
        label: getPageLabel(row.pageKey),
        likes: count,
        comments: 0,
        visibleComments: 0,
      });
    }

    let visibleCount = 0;
    let hiddenCount = 0;
    const kindCounts: Record<PageCommentKind, number> = {
      comment: 0,
      suggestion: 0,
      wish: 0,
    };

    const formattedComments = comments.map((c) => {
      const kind: PageCommentKind = VALID_KINDS.includes(c.kind as PageCommentKind)
        ? (c.kind as PageCommentKind)
        : "comment";
      const status: "visible" | "hidden" = c.status === "hidden" ? "hidden" : "visible";

      if (status === "visible") visibleCount += 1;
      else hiddenCount += 1;
      kindCounts[kind] += 1;

      const existing = breakdownMap.get(c.pageKey) || {
        pageKey: c.pageKey,
        label: getPageLabel(c.pageKey),
        likes: 0,
        comments: 0,
        visibleComments: 0,
      };
      existing.comments += 1;
      if (status === "visible") existing.visibleComments += 1;
      breakdownMap.set(c.pageKey, existing);

      return {
        id: c.id,
        pageKey: c.pageKey,
        pageLabel: getPageLabel(c.pageKey),
        authorName: c.authorName,
        kind,
        message: c.message,
        status,
        createdAt: c.createdAt.toISOString(),
      };
    });

    const pageBreakdown = Array.from(breakdownMap.values()).sort(
      (a, b) => b.likes + b.comments - (a.likes + a.comments)
    );

    return NextResponse.json(
      {
        summary: {
          totalLikes,
          totalComments: formattedComments.length,
          visibleCount,
          hiddenCount,
          kindCounts,
          activePagesCount: pageBreakdown.length,
        },
        pageBreakdown,
        comments: formattedComments,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/admin/engagement error:", err);
    return NextResponse.json(
      { error: "Failed to load visitor likes and comments." },
      { status: 500 }
    );
  }
}
