import { useState, type FormEvent } from "react";
import { FolderPlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAdminData } from "@/admin/context/AdminDataContext";

export function AdminCategoriesPage() {
  const { categories, products, addCategory, removeCategory } = useAdminData();
  const [newCategory, setNewCategory] = useState("");

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newCategory.trim();
    if (trimmed.length < 2) {
      toast.error("Category name must be at least 2 characters.");
      return;
    }
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      toast.error("Category already exists.");
      return;
    }
    addCategory(trimmed);
    setNewCategory("");
    toast.success(`Added category "${trimmed}"`);
  }

  function handleRemove(name: string) {
    const ok = removeCategory(name);
    if (!ok) {
      toast.error("Cannot delete a category that still contains products.");
      return;
    }
    toast.success(`Removed category "${name}"`);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <form
        onSubmit={handleAdd}
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-5"
      >
        <div className="min-w-[240px] flex-1">
          <label className="mb-1 block text-xs font-medium text-[#465349]">New Category Name</label>
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="e.g. Toners & Mists"
            className="h-10 w-full rounded-xl border border-[#E2D9CB] bg-[#FAF7F2] px-3 text-xs focus:border-[#254C3A] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#254C3A] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#1C3B2D]"
        >
          <FolderPlus className="size-4" /> Add Category
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat).length;
          return (
            <div
              key={cat}
              className="flex items-center justify-between rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-[0_2px_10px_rgba(37,76,58,0.04)]"
            >
              <div>
                <h3 className="font-display text-xl font-semibold text-[#254C3A]">{cat}</h3>
                <p className="mt-0.5 text-xs text-[#647167]">
                  {count} {count === 1 ? "product" : "products"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(cat)}
                className="rounded-lg border border-[#EDC8C3] p-2 text-[#B94A40] hover:bg-[#FDF2F1]"
                title="Remove category"
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
