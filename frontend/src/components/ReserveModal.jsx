import { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

function CalendarPopup({ isOpen, onClose, selectedDate, onSelect }) {
  const [viewDate, setViewDate] = useState(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split("-").map(Number);
      return new Date(y, m - 1, 1);
    }
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // When selectedDate changes, re-sync the calendar view to its month
  useEffect(() => {
    if (selectedDate) {
      const [y, m] = selectedDate.split("-").map(Number);
      setViewDate(new Date(y, m - 1, 1));
    }
  }, [selectedDate]);

  const today = useMemo(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()),
    []
  );

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const prevMonthDays = new Date(year, month, 0).getDate();

  const cells = useMemo(() => {
    const result = [];
    const totalCells = Math.ceil((firstDayOfWeek + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      let day, cellMonth, cellYear, isCurrentMonth;
      if (i < firstDayOfWeek) {
        day = prevMonthDays - firstDayOfWeek + i + 1;
        cellMonth = month - 1;
        cellYear = year;
        isCurrentMonth = false;
      } else if (i >= firstDayOfWeek + daysInMonth) {
        day = i - firstDayOfWeek - daysInMonth + 1;
        cellMonth = month + 1;
        cellYear = year;
        isCurrentMonth = false;
      } else {
        day = i - firstDayOfWeek + 1;
        cellMonth = month;
        cellYear = year;
        isCurrentMonth = true;
      }

      const cellDate = new Date(cellYear, cellMonth, day);
      const cellDateStr = `${cellYear}-${String(cellMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const isPast = cellDate < today;
      const isSelected = selectedDate === cellDateStr;
      const isToday = cellDate.toDateString() === today.toDateString();

      result.push({ day, isCurrentMonth, isPast, isSelected, isToday, cellDateStr });
    }
    return result;
  }, [year, month, firstDayOfWeek, daysInMonth, prevMonthDays, today, selectedDate]);

  if (!isOpen) return null;

  return (
    <div className="relative">
      {/* Backdrop: clicking outside the calendar closes it */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />
      <div className="absolute z-50 rounded-xl border bg-white shadow-lg">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm font-semibold min-w-[140px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="flex-1" />
        </div>
        <div className="bg-gray-50">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
            <span key={d} className="inline-block w-8 text-center text-xs font-semibold text-gray-600">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-0">
          {cells.map((cell, i) => (
            <button
              key={i}
              type="button"
              disabled={!cell.isCurrentMonth || cell.isPast}
              onClick={() => {
                if (cell.isCurrentMonth && !cell.isPast) {
                  onSelect(cell.cellDateStr);
                  onClose();
                }
              }}
              className={`h-9 w-9 text-center text-sm rounded-lg transition-colors ${
                cell.isPast
                  ? "cursor-not-allowed text-gray-300"
                  : !cell.isCurrentMonth
                    ? "cursor-default text-gray-200"
                    : cell.isSelected
                      ? "bg-blue-600 text-white"
                      : cell.isToday
                        ? "bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
                        : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              {cell.day}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReserveModal({
  reserve,
  setReserve,
  onClose,
  onSubmit,
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [error, setError] = useState("");
  const [startDatePopupOpen, setStartDatePopupOpen] = useState(false);
  const [endDatePopupOpen, setEndDatePopupOpen] = useState(false);

  const startInputRef = useRef(null);
  const endInputRef = useRef(null);
  const [startPopupPos, setStartPopupPos] = useState({ top: 0, left: 0 });
  const [endPopupPos, setEndPopupPos] = useState({ top: 0, left: 0 });

  function handleStartDateChange(value) {
    setStartDate(value);
    if (!endDate) {
      setEndDate(value);
    }
  }

  function openStartPopup() {
    if (startInputRef.current) {
      const rect = startInputRef.current.getBoundingClientRect();
      setStartPopupPos({ top: rect.bottom + 4, left: rect.left });
    }
    setStartDatePopupOpen(true);
  }

  function openEndPopup() {
    if (endInputRef.current) {
      const rect = endInputRef.current.getBoundingClientRect();
      setEndPopupPos({ top: rect.bottom + 4, left: rect.left });
    }
    setEndDatePopupOpen(true);
  }

  function changeQuantity(id, delta) {
    setReserve((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;

        const max = item.available ?? Infinity;
        const next = Math.min(max, Math.max(1, item.quantity + delta));

        return { ...item, quantity: next };
      })
    );
  }

  function removeItem(id) {
    setReserve((prev) => prev.filter((item) => item.id !== id));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!startDate || !endDate) {
      setError("Please choose start and end dates.");
      return;
    }

    if (endDate < startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    if (
      startTime &&
      endTime &&
      startDate === endDate &&
      endTime <= startTime
    ) {
      setError("End time must be after start time.");
      return;
    }

    if (reserve.length === 0) {
      setError("Your reservation is empty.");
      return;
    }

    onSubmit({
      start_date: startDate,
      end_date: endDate,
      start_time: startTime || null,
      end_time: endTime || null,
      items: reserve.map((item) => ({
        resource_id: item.id,
        quantity: item.quantity,
      })),
    });
  }

  function calcTotalHours() {
    if (!startDate || !endDate || !startTime || !endTime) return null;
    if (startDate === endDate) {
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);
      const diff = (eh * 60 + em) - (sh * 60 + sm);
      if (diff <= 0) return null;
      const hours = diff / 60;
      return hours === Math.floor(hours) ? `${hours}h` : `${hours.toFixed(1)}h`;
    }
    const start = new Date(`${startDate}T${startTime || "00:00"}`);
    const end = new Date(`${endDate}T${endTime || "23:59"}`);
    const diffMs = end - start;
    if (diffMs <= 0) return null;
    const hours = diffMs / (1000 * 60 * 60);
    const days = Math.floor(hours / 24);
    const rem = hours % 24;
    if (days === 0) return `${rem}h`;
    if (rem === 0) return `${days}d`;
    return `${days}d ${rem}h`;
  }

  const totalHours = calcTotalHours();
  const datesComplete = startDate && endDate;
  const datesIncomplete = !datesComplete;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl bg-white p-5 sm:p-6"
      >
        <h2 className="mb-4 text-2xl font-bold">
          Your Reservation
        </h2>

        {reserve.length === 0 ? (
          <p className="text-gray-600">
            Your reservation is empty. Add resources from the catalog.
          </p>
        ) : (
          <ul className="mb-4 space-y-2">
            {reserve.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <span className="font-medium">{item.name}</span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, -1)}
                    disabled={item.quantity <= 1}
                    className="min-h-[44px] min-w-[44px] rounded border px-2 py-0.5 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                  >
                    -
                  </button>

                  <span className="w-6 text-center">
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => changeQuantity(item.id, 1)}
                    disabled={item.quantity >= (item.available ?? Infinity)}
                    className="min-h-[44px] min-w-[44px] rounded border px-2 py-0.5 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                  >
                    +
                  </button>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="ml-2 min-h-[44px] min-w-[44px] text-sm text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {reserve.length > 0 && (
          <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm">
            <p className="mb-2 font-semibold text-gray-700">Summary</p>

            <ul className="space-y-1">
              {reserve.map((item) => (
                <li key={item.id} className="flex justify-between text-gray-600">
                  <span>{item.name}</span>
                  <span>× {item.quantity}</span>
                </li>
              ))}
            </ul>

            {totalHours && (
              <p className="mt-2 border-t border-gray-200 pt-2 font-medium text-gray-800">
                Total estimated time: {totalHours}
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="mb-3 text-sm text-red-600">{error}</p>
        )}

        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-2 block font-semibold">
              Start Date
            </label>
            <div ref={startInputRef} className="relative">
              <input
                type="text"
                readOnly
                required
                value={startDate}
                placeholder="Select date"
                className="w-full rounded-lg border pl-11 pr-4 py-2 min-h-[44px] cursor-pointer bg-white"
              />
              <button
                type="button"
                onClick={openStartPopup}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 rounded p-0.5 hover:bg-gray-100"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M3 10h18" />
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                </svg>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Start Time
            </label>
            <div className="relative">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border pl-11 pr-4 py-2 min-h-[44px]"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-2 block font-semibold">
              End Date
            </label>
            <div ref={endInputRef} className="relative">
              <input
                type="text"
                readOnly
                required
                value={endDate}
                placeholder="Select date"
                className="w-full rounded-lg border pl-11 pr-4 py-2 min-h-[44px] cursor-pointer bg-white"
              />
              <button
                type="button"
                onClick={openEndPopup}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 rounded p-0.5 hover:bg-gray-100"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M3 10h18" />
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                </svg>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              End Time
            </label>
            <div className="relative">
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border pl-11 pr-4 py-2 min-h-[44px]"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 group">
            <button
              type="submit"
              disabled={reserve.length === 0 || datesIncomplete}
              title={datesIncomplete ? "Select dates to continue" : ""}
              className="w-full min-h-[44px] min-w-[44px] rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Confirm
            </button>

            {datesIncomplete && (
              <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-1.5 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                Select dates to continue
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] min-w-[44px] rounded-lg border px-4 py-2 font-semibold hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </form>

      {startDatePopupOpen && createPortal(
        <div
          className="fixed z-[9999]"
          style={{ top: startPopupPos.top, left: startPopupPos.left }}
        >
          <CalendarPopup
            isOpen={startDatePopupOpen}
            onClose={() => setStartDatePopupOpen(false)}
            selectedDate={startDate}
            onSelect={(date) => {
              handleStartDateChange(date);
              setStartDatePopupOpen(false);
            }}
          />
        </div>,
        document.body
      )}

      {endDatePopupOpen && createPortal(
        <div
          className="fixed z-[9999]"
          style={{ top: endPopupPos.top, left: endPopupPos.left }}
        >
          <CalendarPopup
            isOpen={endDatePopupOpen}
            onClose={() => setEndDatePopupOpen(false)}
            selectedDate={endDate}
            onSelect={(date) => {
              setEndDate(date);
              setEndDatePopupOpen(false);
            }}
          />
        </div>,
        document.body
      )}
    </div>
  );
}


export default ReserveModal;
