import { Link } from "react-router-dom";
import { useAuth } from "../context/useAuth";


function Home() {
  const { user } = useAuth();

  return (
    <main>
      <section className="bg-slate-900 px-4 py-8 text-white sm:px-6 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold text-blue-400">
            RESOURCE SCHEDULING
          </p>

          <h1 className="max-w-3xl text-2xl font-bold md:text-6xl">
            Book equipment and meeting rooms without scheduling conflicts.
          </h1>

          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            Find available laptops, hardware, and rooms, then reserve
            them for the dates you need.
          </p>

          {user ? (
            <Link
              to="/catalog"
              className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700"
            >
              Browse Resources
            </Link>
          ) : (
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                to="/login"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-700 sm:w-auto w-full"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border-2 border-blue-600 px-6 py-3 font-semibold hover:bg-blue-600 hover:bg-opacity-10 sm:w-auto w-full"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Home;
