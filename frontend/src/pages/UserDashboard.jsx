import {
  useEffect,
  useState,
} from "react";

import api from "../services/api";


const STATUS_STYLES = {
  active: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-200 text-gray-600",
  completed: "bg-blue-100 text-blue-700",
};

const STATUS_LABELS = {
  active: "Active",
  pending: "Pending approval",
  rejected: "Rejected",
  cancelled: "Cancelled",
  completed: "Completed",
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(timeStr) {
  if (!timeStr) return "";
  const [h, m] = timeStr.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}


function UserDashboard() {
  const [bookings, setBookings] =
    useState([]);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(true);


  async function loadBookings() {
    try {
      const response = await api.get(
        "/bookings/me"
      );

      setBookings(response.data);
    } catch (error) {
      setError(
        error.response?.data?.detail ||
        "Could not load bookings."
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadBookings();
  }, []);


  async function cancelBooking(id) {
    try {
      await api.delete(
        `/bookings/${id}`
      );

      await loadBookings();

    } catch (error) {
      alert(
        error.response?.data?.detail ||
        "Could not cancel booking."
      );
    }
  }


  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">

      <h1 className="mb-8 text-3xl font-bold">
        My Reservations
      </h1>


      {error && (
        <p className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-xl border bg-white p-5"
            >
              <div className="mb-3 h-5 w-1/3 rounded bg-gray-200 animate-skeleton" />

              <div className="mb-2 h-4 w-1/2 rounded bg-gray-200 animate-skeleton" />

              <div className="mb-1 h-4 w-2/3 rounded bg-gray-200 animate-skeleton" />

              <div className="h-4 w-1/4 rounded bg-gray-200 animate-skeleton" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {bookings.length === 0 ? (
            <div className="rounded-xl border bg-white p-12 text-center">
              <p className="text-5xl mb-4">📋</p>

              <p className="text-xl font-semibold text-gray-700">
                No reservations yet
              </p>

              <p className="mt-2 text-gray-500">
                When you reserve equipment, your bookings will appear here.
              </p>

              <a
                href="/catalog"
                className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-6 py-2.5 font-semibold text-white hover:bg-blue-700"
              >
                Browse Resources
              </a>
            </div>
          ) : (
            <div className="space-y-4">

              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border bg-white p-5 md:flex-row md:items-center"
                >

                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-bold">
                        Booking #{booking.id}
                      </h2>

                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_STYLES[booking.status] || STATUS_STYLES.pending
                        }`}
                      >
                        {STATUS_LABELS[booking.status] || booking.status}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-gray-600">
                      {formatDate(booking.start_date)}
                      {booking.start_time ? ` at ${formatTime(booking.start_time)}` : ""} →{" "}
                      {formatDate(booking.end_date)}
                      {booking.end_time ? ` at ${formatTime(booking.end_time)}` : ""}
                    </p>

                    <ul className="mt-1 text-sm text-gray-700">
                      {booking.items.map((item) => (
                        <li key={item.id}>
                          {item.resource_name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {booking.status === "active" && (
                    <button
                      onClick={() => cancelBooking(booking.id)}
                      className="min-h-[44px] min-w-[44px] rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                    >
                      Cancel
                    </button>
                  )}

                </div>
              ))}

            </div>
          )}
        </>
      )}

    </main>
  );
}


export default UserDashboard;
