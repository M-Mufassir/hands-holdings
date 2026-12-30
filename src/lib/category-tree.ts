import type { BadgeColorTone, Category, Product, ProductBadgeOption } from "./types";

export interface CategoryTreeNode extends Category {
  depth: number;
  children: CategoryTreeNode[];
}

export interface FlatCategoryOption extends Category {
  depth: number;
  pathLabel: string;
  indentLabel: string;
}

/**
 * Builds a clean multi-level category tree (Parent -> Child -> Sub-Child)
 * safely handling orphaned parentIds by promoting them to root.
 */
export function buildCategoryTree(categories: Category[]): CategoryTreeNode[] {
  const byId = new Map<string, Category>();
  for (const c of categories) {
    byId.set(c.id, c);
  }

  const childrenMap = new Map<string, Category[]>();
  const roots: Category[] = [];

  for (const c of categories) {
    const pid = c.parentId || null;
    if (!pid || !byId.has(pid) || pid === c.id) {
      roots.push(c);
    } else {
      const list = childrenMap.get(pid) || [];
      list.push(c);
      childrenMap.set(pid, list);
    }
  }

  const visited = new Set<string>();

  const buildNode = (cat: Category, depth: number): CategoryTreeNode => {
    visited.add(cat.id);
    const rawKids = childrenMap.get(cat.id) || [];
    const kids: CategoryTreeNode[] = [];
    for (const k of rawKids) {
      if (!visited.has(k.id) && depth < 3) {
        kids.push(buildNode(k, depth + 1));
      }
    }
    return {
      ...cat,
      depth,
      children: kids,
    };
  };

  return roots.map((r) => buildNode(r, 0));
}

/**
 * Flattens the tree in visual depth-first order with breadcrumb path & indented dropdown labels.
 */
export function flattenCategoryTree(categories: Category[]): FlatCategoryOption[] {
  const tree = buildCategoryTree(categories);
  const out: FlatCategoryOption[] = [];

  const walk = (nodes: CategoryTreeNode[], ancestors: string[]) => {
    for (const node of nodes) {
      const pathParts = [...ancestors, node.name];
      const prefix = node.depth === 0 ? "" : node.depth === 1 ? "└─ " : "   └─ ";
      out.push({
        ...node,
        depth: node.depth,
        pathLabel: pathParts.join(" › "),
        indentLabel: `${prefix}${node.name}`,
      });
      if (node.children.length > 0) {
        walk(node.children, pathParts);
      }
    }
  };

  walk(tree, []);
  return out;
}

/**
 * Returns the target category slug PLUS all descendant slugs (children, grandchildren)
 * so filtering by a Parent Category includes every product in its entire subtree!
 */
export function getDescendantCategorySlugs(
  categories: Category[],
  targetSlug: string
): Set<string> {
  const result = new Set<string>([targetSlug]);
  const target = categories.find((c) => c.slug === targetSlug);
  if (!target) return result;

  const queue: string[] = [target.id];
  const visited = new Set<string>([target.id]);

  while (queue.length > 0) {
    const curId = queue.shift()!;
    for (const c of categories) {
      if (c.parentId === curId && !visited.has(c.id)) {
        visited.add(c.id);
        result.add(c.slug);
        queue.push(c.id);
      }
    }
  }

  return result;
}

/**
 * Returns all descendant category IDs of a category (used for cycle prevention when editing parentId).
 */
export function getDescendantCategoryIds(categories: Category[], categoryId: string): Set<string> {
  const result = new Set<string>();
  const queue: string[] = [categoryId];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    for (const c of categories) {
      if (c.parentId === cur && !result.has(c.id)) {
        result.add(c.id);
        queue.push(c.id);
      }
    }
  }
  return result;
}

/**
 * Returns ancestor category IDs from root down to the parent of targetSlug
 * so the expandable Shop tree auto-opens to the selected category.
 */
export function getAncestorCategoryIds(categories: Category[], targetSlug: string): string[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  let cur = categories.find((c) => c.slug === targetSlug);
  const ancestors: string[] = [];
  const guard = new Set<string>();

  while (cur && cur.parentId && byId.has(cur.parentId) && !guard.has(cur.parentId)) {
    guard.add(cur.parentId);
    ancestors.unshift(cur.parentId);
    cur = byId.get(cur.parentId);
  }
  return ancestors;
}

/**
 * Returns full clickable breadcrumb trail from Root Parent -> Child -> Target Category.
 */
export function getCategoryBreadcrumb(categories: Category[], targetSlug: string): Category[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  let cur = categories.find((c) => c.slug === targetSlug);
  const trail: Category[] = [];
  const guard = new Set<string>();

  while (cur && !guard.has(cur.id)) {
    guard.add(cur.id);
    trail.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return trail;
}

/**
 * Returns formatted full path string e.g. "Robotics & Electronics › Micro Controllers › Arduino".
 */
export function getCategoryPathLabel(categories: Category[], targetSlug: string): string {
  const trail = getCategoryBreadcrumb(categories, targetSlug);
  if (trail.length === 0) return targetSlug;
  return trail.map((c) => c.name).join(" › ");
}

/**
 * Computes nesting depth of a category (0 = root parent, 1 = child, 2 = sub-child).
 */
export function getCategoryDepth(categories: Category[], categoryId: string | null | undefined): number {
  if (!categoryId) return -1;
  const byId = new Map(categories.map((c) => [c.id, c]));
  let cur = byId.get(categoryId);
  let depth = 0;
  const guard = new Set<string>();
  while (cur?.parentId && byId.has(cur.parentId) && !guard.has(cur.parentId)) {
    guard.add(cur.parentId);
    depth++;
    cur = byId.get(cur.parentId);
  }
  return depth;
}

/**
 * Counts how many products belong to a category OR any of its child / sub-child categories.
 */
export function getAggregatedProductCount(
  categories: Category[],
  products: Pick<Product, "categorySlug">[],
  categorySlug: string
): number {
  const slugSet = getDescendantCategorySlugs(categories, categorySlug);
  let count = 0;
  for (const p of products) {
    if (slugSet.has(p.categorySlug)) count++;
  }
  return count;
}

/**
 * Consistent Tailwind badge styling across Storefront ProductCards, QuickView, and Admin Preview.
 */
export const BADGE_TONE_CLASSES: Record<BadgeColorTone, string> = {
  crimson: "bg-[#d4181f] text-white",
  obsidian: "bg-[#0a0e16] text-white",
  amber: "bg-gradient-to-r from-amber-500 to-orange-600 text-white",
  indigo: "bg-gradient-to-r from-indigo-600 to-blue-700 text-white",
  emerald: "bg-gradient-to-r from-emerald-700 to-teal-700 text-white",
  violet: "bg-gradient-to-r from-violet-600 to-purple-700 text-white",
};

export function resolveBadgeClass(
  badgeLabel: string,
  configuredBadges?: ProductBadgeOption[]
): string {
  const lower = (badgeLabel || "").trim().toLowerCase();
  if (!lower) return BADGE_TONE_CLASSES.obsidian;

  if (lower.includes("christmas") || lower.includes("offer")) {
    return "bg-gradient-to-r from-[#0c3b2e] to-[#15803d] border border-[#e8c56b]/50 text-white";
  }

  const matched = configuredBadges?.find(
    (b) => b.label.trim().toLowerCase() === lower
  );
  if (matched && BADGE_TONE_CLASSES[matched.tone]) {
    return BADGE_TONE_CLASSES[matched.tone];
  }

  if (lower.includes("for order")) return BADGE_TONE_CLASSES.amber;
  if (lower.includes("on request") || lower.includes("request")) return BADGE_TONE_CLASSES.indigo;
  if (lower.includes("new")) return BADGE_TONE_CLASSES.crimson;
  if (lower.includes("wholesale")) return BADGE_TONE_CLASSES.emerald;
  return BADGE_TONE_CLASSES.obsidian;
}
