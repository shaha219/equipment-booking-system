import { useEffect, useMemo, useState } from "react";
import ResourceCard from "../components/ResourceCard";
import ResourceFilter from "../components/ResourceFilter";
import ReserveModal from "../components/ReserveModal";
import api from "../services/api";

function Catalog() {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [reserve, setReserve] = useState([]);
  const [showReserve, setShowReserve] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [resourcesRes, categoriesRes] = await Promise.all([
          api.get("/resources"),
          api.get("/categories"),
        ]);

        setResources(resourcesRes.data);
        setCategories(categoriesRes.data);
      } catch {
        setError("Could not load resources.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredResources = useMemo(() => {
    return resources.filter((resource) => {
      const matchesSearch =
        resource.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        resource.description
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesCategory =
        category === "all" ||
        resource.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [resources, search, category]);

  function showToast(message, type = "success") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }

  function addToReserve(resource) {
    setReserve((prev) => {
      const existing = prev.find((item) => item.id === resource.id);

      if (existing) {
        return prev.map((item) =>
          item.id === resource.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          id: resource.id,
          name: resource.name,
          quantity: 1,
          available: resource.available,
        },
      ];
    });
  }

  function reserveNow(resource) {
    addToReserve(resource);
    setShowReserve(true);
  }

  async function submitReserve(data) {
    try {
      const response = await api.post("/bookings", data);

      if (response.data.status === "pending") {
        showToast("Your reservation request has been submitted and is awaiting admin approval.");
      } else {
        showToast("Reservation created successfully.");
      }

      setReserve([]);
      setShowReserve(false);
    } catch (error) {
      showToast(
        error.response?.data?.detail ||
          "Could not create reservation.",
        "error"
      );
    }
  }

  const reserveCount = reserve.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">
            Resource Catalog
          </h1>

          <p className="mt-2 text-slate-600">
            Find and reserve available equipment and rooms.
          </p>
        </div>

        <button
          onClick={() => setShowReserve(true)}
          className="w-full min-h-[44px] rounded-lg border border-blue-600 px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 sm:w-auto sm:px-4 sm:text-base"
        >
          Reserve ({reserveCount})
        </button>
      </div>

      <ResourceFilter
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
        categories={categories}
      />

      {error && (
        <p className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </p>
      )}

      {toast && (
        <p
          className={`mb-6 rounded-lg p-4 ${
            toast.type === "error"
              ? "bg-red-100 text-red-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {toast.message}
        </p>
      )}

      {!loading && !error && resources.length > 0 && (
        <p className="mb-4 text-sm text-gray-500">
          Showing {filteredResources.length} of {resources.length} resources
        </p>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border bg-white p-5"
            >
              <div className="mb-3 h-40 rounded-lg bg-gray-200 animate-skeleton" />

              <div className="mb-2 h-5 w-2/3 rounded bg-gray-200 animate-skeleton" />

              <div className="mb-1 h-4 w-full rounded bg-gray-200 animate-skeleton" />

              <div className="mb-4 h-4 w-3/4 rounded bg-gray-200 animate-skeleton" />

              <div className="flex gap-2">
                <div className="h-10 w-24 rounded-lg bg-gray-200 animate-skeleton" />

                <div className="h-10 w-24 rounded-lg bg-gray-200 animate-skeleton" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {!error && filteredResources.length === 0 && resources.length > 0 && (
            <div className="rounded-xl border bg-white p-10 text-center">
              <p className="text-lg font-semibold text-gray-700">
                No resources match your filters
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Try adjusting your search or{" "}
                <button
                  onClick={() => {
                    setSearch("");
                    setCategory("all");
                  }}
                  className="underline text-blue-600 hover:text-blue-800"
                >
                  clear all filters
                </button>
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource, index) => (
              <div
                key={resource.id}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <ResourceCard
                  resource={resource}
                  onAddToReserve={addToReserve}
                  onReserve={reserveNow}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {showReserve && (
        <ReserveModal
          reserve={reserve}
          setReserve={setReserve}
          onClose={() => setShowReserve(false)}
          onSubmit={submitReserve}
        />
      )}
    </main>
  );
}

export default Catalog;
