"use client";

import { OptimizedImage } from "@/components/ui/OptimizedImage";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  ChevronRight,
  ChevronDown,
  FolderTree,
  FolderOpen,
  Folder,
  Tag,
  X,
  Upload,
  Image as ImageIcon,
  Check,
  Layers,
  CornerDownRight,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useConfirm } from "@/components/ui/ConfirmDialog";
import { MediaLibraryModal } from "@/components/admin/MediaLibraryModal";
import { Category } from "@/lib/types";
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from "@/lib/category-icons";
import {
  CategoryTreeNode,
  buildCategoryTree,
  flattenCategoryTree,
  getAggregatedProductCount,
  getCategoryDepth,
  getDescendantCategoryIds,
} from "@/lib/category-tree";

const EMPTY_CAT_FORM = {
  name: "",
  slug: "",
  parentId: "" as string,
  iconKey: "cpu",
  shortTag: "",
  description: "",
  image:
    "https://res.cloudinary.com/nvdnbtud/image/upload/v1798530842/hands-holding/seed/products/catalog/01209-arduino-uno-r3-dip.webp",
  featured: true,
  sortOrder: 0,
};

export function CategoryTreeManager() {
  const confirm = useConfirm();
  const {
    categories,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    uploadMedia,
  } = useStore();

  const tree = useMemo(() => buildCategoryTree(categories), [categories]);
  const flatOptions = useMemo(() => flattenCategoryTree(categories), [categories]);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(categories.map((c) => c.id))
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_CAT_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [formError, setFormError] = useState("");

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => setExpandedIds(new Set(categories.map((c) => c.id)));
  const collapseAll = () => setExpandedIds(new Set());

  const openCreateModal = (parentId: string | null = null) => {
    setEditingId(null);
    setFormError("");
    setForm({
      ...EMPTY_CAT_FORM,
      parentId: parentId || "",
      featured: !parentId,
      sortOrder: categories.length,
    });
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditingId(cat.id);
    setFormError("");
    setForm({
      name: cat.name,
      slug: cat.slug,
      parentId: cat.parentId || "",
      iconKey: cat.iconKey || "cpu",
      shortTag: cat.shortTag || "",
      description: cat.description || "",
      image: cat.image || EMPTY_CAT_FORM.image,
      featured: Boolean(cat.featured),
      sortOrder: cat.sortOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    const res = await uploadMedia(file, "categories", {
      addToGallery: true,
      galleryTitle: form.name.trim() || undefined,
      galleryCategory: "Showroom & Arrivals",
    });
    if (res?.url) {
      setForm((prev) => ({ ...prev, image: res.url }));
    }
    setUploadingImg(false);
    e.target.value = "";
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFormError("Category name is required.");
      return;
    }
    setSaving(true);
    setFormError("");

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      parentId: form.parentId ? form.parentId : null,
      iconKey: form.iconKey || "cpu",
      shortTag: form.shortTag.trim() || form.name.trim().split(" ")[0],
      description: form.description.trim() || `${form.name.trim()} catalog at Hands Holding Negombo.`,
      image: form.image.trim() || EMPTY_CAT_FORM.image,
      featured: form.featured,
      sortOrder: Number(form.sortOrder) || 0,
    };

    const res = editingId
      ? await updateCategory(editingId, payload)
      : await addCategory(payload);

    setSaving(false);
    if (!res.ok) {
      setFormError(res.error || "Could not save category.");
      return;
    }

    if (form.parentId) {
      setExpandedIds((prev) => new Set([...prev, form.parentId]));
    }
    setModalOpen(false);
  };

  const handleDelete = async (node: CategoryTreeNode) => {
    const directProducts = products.filter((p) => p.categorySlug === node.slug).length;
    const childCount = node.children.length;
    const parentCat = node.parentId
      ? categories.find((c) => c.id === node.parentId)
      : null;

    const noteParts: string[] = [];
    if (childCount > 0) {
      noteParts.push(
        `${childCount} child categor${childCount === 1 ? "y" : "ies"} will be safely moved up to ${
          parentCat ? `"${parentCat.name}"` : "Top-Level Parent"
        }.`
      );
    }
    if (directProducts > 0) {
      noteParts.push(
        `${directProducts} product${directProducts === 1 ? "" : "s"} will be automatically moved to ${
          parentCat ? `"${parentCat.name}"` : "another parent category"
        }.`
      );
    }

    const confirmed = await confirm({
      title: `Delete Category "${node.name}"?`,
      description:
        noteParts.length > 0
          ? noteParts.join(" ")
          : "This permanently removes the category from Admin & Storefront Shop.",
      confirmLabel: "Delete Category",
      variant: "danger",
    });

    if (confirmed.confirmed) {
      await deleteCategory(node.id);
    }
  };

  // Eligible parents for the dropdown (prevent self, descendants, and >3 levels!)
  const eligibleParents = useMemo(() => {
    const blocked = editingId
      ? new Set([editingId, ...getDescendantCategoryIds(categories, editingId)])
      : new Set<string>();
    return flatOptions.filter((opt) => {
      if (blocked.has(opt.id)) return false;
      // Only depth 0 (Parent) or depth 1 (Child) can become a parent of a new node (max 3 levels total)
      const depth = getCategoryDepth(categories, opt.id);
      return depth < 2;
    });
  }, [categories, flatOptions, editingId]);

  const rootCount = categories.filter((c) => !c.parentId).length;
  const subCount = categories.length - rootCount;

  const renderNode = (node: CategoryTreeNode) => {
    const isExpanded = expandedIds.has(node.id);
    const hasChildren = node.children.length > 0;
    const directCount = products.filter((p) => p.categorySlug === node.slug).length;
    const totalCount = getAggregatedProductCount(categories, products, node.slug);

    const depthBadge =
      node.depth === 0
        ? { label: "Parent", cls: "bg-[#0d1117] text-white" }
        : node.depth === 1
          ? { label: "Child", cls: "bg-red-50 text-[#c4141b] border border-red-200" }
          : { label: "Sub-Child", cls: "bg-indigo-50 text-indigo-700 border border-indigo-200" };

    return (
      <div key={node.id} className="select-none">
        <div
          className={`group flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
            node.depth === 0
              ? "border-slate-200 bg-white shadow-2xs hover:border-slate-300"
              : node.depth === 1
                ? "border-slate-200/80 bg-slate-50/75 hover:bg-white hover:border-slate-300"
                : "border-slate-200/70 bg-white/80 hover:border-indigo-200"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {hasChildren ? (
              <button
                type="button"
                onClick={() => toggleExpand(node.id)}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label={isExpanded ? "Collapse" : "Expand"}
              >
                {isExpanded ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5" />
                )}
              </button>
            ) : (
              <span className="flex h-6 w-6 shrink-0 items-center justify-center text-slate-300">
                {node.depth > 0 ? (
                  <CornerDownRight className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <Folder className="h-3.5 w-3.5 text-slate-400" />
                )}
              </span>
            )}

            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-900 text-[#ff8b92] shrink-0">
              <CategoryIcon iconKey={node.iconKey} className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-display text-xs sm:text-sm font-extrabold text-[#1a1a1a] truncate">
                  {node.name}
                </span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${depthBadge.cls}`}
                >
                  {depthBadge.label}
                </span>
                {node.shortTag && (
                  <span className="hidden md:inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    <Tag className="h-2.5 w-2.5" />
                    {node.shortTag}
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                <span className="font-mono text-[10px] text-slate-400">/{node.slug}</span>
                <span>•</span>
                <span className="font-semibold text-slate-700">
                  {totalCount} {totalCount === 1 ? "item" : "items"}
                  {hasChildren && directCount !== totalCount && (
                    <span className="text-slate-400 font-normal"> ({directCount} direct)</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {node.depth < 2 && (
              <button
                type="button"
                onClick={() => openCreateModal(node.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:border-[#d4181f] hover:text-[#d4181f] px-2.5 py-1.5 text-[11px] font-bold text-slate-700 transition cursor-pointer"
                title={`Add child category inside ${node.name}`}
              >
                <Plus className="h-3 w-3" />
                <span className="hidden sm:inline">
                  {node.depth === 0 ? "Add Child" : "Add Sub-Child"}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openEditModal(node)}
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 hover:text-black cursor-pointer"
              title="Edit category"
            >
              <Edit3 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleDelete(node)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              title="Delete category"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="ml-5 sm:ml-7 mt-2 pl-3 sm:pl-4 border-l-2 border-slate-200 space-y-2">
            {node.children.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header Summary Bar */}
      <div className="rounded-xl border border-[#e3e3e3] bg-white p-4 sm:p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-display text-sm sm:text-base font-extrabold text-[#1a1a1a]">
            <FolderTree className="h-4 w-4 text-[#d4181f]" />
            <span>Hierarchical Category Tree (Parent → Child → Sub-Child)</span>
          </div>
          <p className="text-xs text-[#616161]">
            Organize up to 3 levels (e.g.{" "}
            <strong>Robotics &amp; Electronics › Micro Controllers › Arduino</strong>). Changes sync
            instantly to the expandable live Shop page sidebar &amp; product picker.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={expandAll}
            className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-2 text-[11px] font-bold text-slate-700 cursor-pointer"
          >
            Expand All
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-2 text-[11px] font-bold text-slate-700 cursor-pointer"
          >
            Collapse All
          </button>
          <button
            type="button"
            onClick={() => openCreateModal(null)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Parent Category</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#e3e3e3] bg-white px-4 py-3 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Categories
          </div>
          <div className="mt-0.5 font-mono text-xl font-extrabold text-[#1a1a1a]">
            {categories.length}
          </div>
        </div>
        <div className="rounded-xl border border-[#e3e3e3] bg-white px-4 py-3 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Parent Groups
          </div>
          <div className="mt-0.5 font-mono text-xl font-extrabold text-[#d4181f]">
            {rootCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#e3e3e3] bg-white px-4 py-3 shadow-2xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Child / Sub-Child
          </div>
          <div className="mt-0.5 font-mono text-xl font-extrabold text-indigo-700">
            {subCount}
          </div>
        </div>
      </div>

      {/* Tree Canvas */}
      <div className="rounded-xl border border-[#e3e3e3] bg-[#f8f9fb] p-4 space-y-3">
        {tree.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            <FolderOpen className="mx-auto h-8 w-8 text-slate-300 mb-2" />
            No categories yet. Click &ldquo;New Parent Category&rdquo; to start.
          </div>
        ) : (
          tree.map((rootNode) => renderNode(rootNode))
        )}
      </div>

      {/* Create / Edit Category Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-y-auto"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-fade-scale my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[#d4d4d4] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#ebebeb] px-5 py-4">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#d4181f]" />
                <h3 className="font-display text-base font-extrabold text-[#1a1a1a]">
                  {editingId ? "Edit Category" : "Create Category"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-[#303030]">Category Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Micro Controllers or Arduino"
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-sm focus:border-[#1a1a1a] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">
                  Parent Category (Leave blank for Top-Level Parent)
                </label>
                <select
                  value={form.parentId}
                  onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="">— None (Top-Level Parent Category) —</option>
                  {eligibleParents.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.depth === 0 ? opt.name : `└─ ${opt.pathLabel}`}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-slate-500">
                  Supports up to 3 levels: Parent → Child → Sub-Child.
                </p>
              </div>

              {/* Category Switch Icon Picker */}
              <div>
                <label className="text-xs font-bold text-[#303030] flex items-center justify-between">
                  <span>Category Icon (Displayed on Live Shop Switchboard)</span>
                  <span className="font-mono text-[10px] text-[#d4181f]">{form.iconKey}</span>
                </label>
                <div className="mt-1.5 grid grid-cols-6 sm:grid-cols-8 gap-1.5 max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">
                  {CATEGORY_ICON_OPTIONS.map((opt) => {
                    const selected = form.iconKey === opt.key;
                    const IconComp = opt.component;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm({ ...form, iconKey: opt.key })}
                        title={opt.label}
                        className={`flex flex-col items-center justify-center rounded-lg border p-2 transition cursor-pointer ${
                          selected
                            ? "border-[#d4181f] bg-[#d4181f] text-white shadow-xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
                        }`}
                      >
                        <IconComp className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-[#303030]">
                    URL Slug (auto-generated if empty)
                  </label>
                  <input
                    type="text"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    placeholder="e.g. arduino"
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#303030]">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#303030]">Short Badge Tag</label>
                  <input
                    type="text"
                    value={form.shortTag}
                    onChange={(e) => setForm({ ...form, shortTag: e.target.value })}
                    placeholder="e.g. Arduino / IoT"
                    className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="h-4 w-4 accent-[#d4181f]"
                    />
                    <span>Highlight as Featured</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#303030]">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description shown on department cards & SEO..."
                  className="mt-1 w-full rounded-lg border border-[#d4d4d4] px-3 py-2 text-xs"
                />
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-[#303030]">
                    Category Image (Reuse Gallery / Product or Upload)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMediaPickerOpen(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-600 hover:text-white px-2.5 py-1.5 text-[11px] font-bold text-sky-800 transition cursor-pointer"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>Pick from Gallery</span>
                    </button>
                    <label className="inline-flex items-center gap-1 rounded-lg border border-[#d4d4d4] bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold cursor-pointer shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingImg ? "..." : "Upload WebP"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImg}
                        onChange={handleUploadImage}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <OptimizedImage
                    src={form.image}
                    alt=""
                    className="h-14 w-20 rounded-lg border border-slate-200 bg-slate-50 object-cover shrink-0"
                  />
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="flex-1 rounded-lg border border-[#d4d4d4] px-2.5 py-2 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1a1a1a] hover:bg-[#d4181f] disabled:opacity-60 px-5 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>{saving ? "Saving..." : editingId ? "Save Changes" : "Create Category"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MediaLibraryModal
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(url) => setForm((prev) => ({ ...prev, image: url }))}
        currentUrl={form.image}
        uploadFolder="categories"
        defaultFilter="Category"
        title="Pick Category Image from Single-Source Media Library"
        registerUploadInGallery={true}
      />
    </div>
  );
}
