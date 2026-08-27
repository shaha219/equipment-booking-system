function ResourceFilter({
  search,
  setSearch,
  category,
  setCategory,
  categories,
}) {
  const activeCategoryName =
    category !== "all"
      ? categories.find((c) => c.name === category)?.name
      : null;

  return (
    <div className="mb-8 space-y-3">
      <div className="grid gap-4 rounded-xl border bg-white p-5 md:grid-cols-2">
        <div className="relative">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search equipment or rooms..."
            className="w-full rounded-lg border px-4 py-3 pr-10 min-h-[44px] outline-none focus:border-blue-600"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-gray-400 hover:text-gray-700"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-lg border px-4 py-3 min-h-[44px]"
        >
          <option value="all">All categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.name}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {activeCategoryName && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-blue-700">
            Active filters: {activeCategoryName}

            <button
              type="button"
              onClick={() => setCategory("all")}
              className="ml-1 font-bold hover:text-blue-900"
              aria-label="Clear filter"
            >
              ×
            </button>
          </span>

          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setSearch("");
            }}
            className="text-gray-400 underline hover:text-gray-600"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}

export default ResourceFilter;
