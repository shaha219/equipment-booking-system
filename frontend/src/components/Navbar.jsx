import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Navbar() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <nav className="border-b bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <Link to="/" className="text-lg font-bold min-h-[44px] min-w-[44px] flex items-center sm:text-2xl">
          ⚙️ Equipment Booking
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center justify-end gap-6 md:flex">
          {user ? (
            <>
              <Link to="/catalog" className="min-h-[44px] flex items-center hover:text-blue-600">
                Catalog
              </Link>

              {user.role === "admin" && (
                <Link to="/admin" className="min-h-[44px] flex items-center hover:text-blue-600">
                  Admin
                </Link>
              )}

              <Link to="/dashboard" className="min-h-[44px] flex items-center hover:text-blue-600">
                Dashboard
              </Link>

              <span className="text-sm text-gray-600">{user.name}</span>

              <button
                onClick={logout}
                className="min-h-[44px] min-w-[44px] rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(true)}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center md:hidden"
          aria-label="Open menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={closeMobile}
          />

          {/* Drawer */}
          <div className="absolute right-0 top-0 flex h-full w-72 flex-col bg-white shadow-xl">
            {/* Close button */}
            <div className="flex items-center justify-between border-b px-4 py-3">
              <span className="text-lg font-bold">Menu</span>
              <button
                onClick={closeMobile}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center"
                aria-label="Close menu"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Nav links */}
            <div className="flex flex-1 flex-col gap-1 p-4">
              {user ? (
                <>
                  <span className="mb-2 px-2 text-sm text-gray-600">
                    Signed in as {user.name}
                  </span>

                  <Link
                    to="/catalog"
                    onClick={closeMobile}
                    className="flex min-h-[44px] items-center rounded-lg px-3 py-2 hover:bg-slate-100"
                  >
                    Catalog
                  </Link>

                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={closeMobile}
                      className="flex min-h-[44px] items-center rounded-lg px-3 py-2 hover:bg-slate-100"
                    >
                      Admin
                    </Link>
                  )}

                  <Link
                    to="/dashboard"
                    onClick={closeMobile}
                    className="flex min-h-[44px] items-center rounded-lg px-3 py-2 hover:bg-slate-100"
                  >
                    Dashboard
                  </Link>

                  <button
                    onClick={() => {
                      closeMobile();
                      logout();
                    }}
                    className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobile}
                    className="flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMobile}
                    className="flex min-h-[44px] items-center justify-center rounded-lg border border-blue-600 px-4 py-2 text-blue-600 hover:bg-blue-50"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
