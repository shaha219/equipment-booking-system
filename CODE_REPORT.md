# Equipment Booking System — Full Code Report

> This report documents the complete codebase as of the latest commit. It is a
> local review artifact and is **not** published to GitHub.

---

## 1. Overview

A full-stack **equipment / resource booking system** where:

- **Admins** register (with a secret code), manage resources (CRUD), categories,
  users (CRUD), and bookings (approve/cancel/delete), and upload product photos.
- **Users** register, browse a catalog with filters, add multiple products to a
  cart, reserve them with custom dates **and** times, and track their bookings.
- Resources expose live **availability** (`total`, `rented`, `available`) computed
  from active bookings.

Stack: **FastAPI + SQLAlchemy + MySQL** backend, **React 19 + Vite + Tailwind CSS v4**
frontend, JWT auth (python-jose / PyJWT + passlib-bcrypt), and pytest for tests.

---

## 2. Technology & Dependencies

### Backend (`backend/requirements.txt`)
`fastapi`, `uvicorn`, `sqlalchemy`, `pymysql`, `python-dotenv`,
`python-jose[cryptography]`, `passlib[bcrypt]`, `python-multipart`,
`pydantic[email]`, `bcrypt`, `PyJWT`.

### Frontend (`frontend/package.json`)
- Runtime: `react@19`, `react-dom@19`, `react-router-dom@7`, `axios`,
  `@tailwindcss/vite@4`, `tailwindcss@4`.
- Dev: `vite@8`, `@vitejs/plugin-react`, `eslint@10`, `eslint-plugin-react-hooks`,
  `eslint-plugin-react-refresh`.
- Scripts: `dev`, `build`, `lint`, `preview`.

---

## 3. Project Layout

```
.
├── backend/
│   ├── .env                       # DB URL + ADMIN_REGISTRATION_CODE
│   ├── requirements.txt
│   ├── README.md
│   ├── migrate_booking_items.py   # one-off: BookingItem split
│   ├── migrate_resource_image.py  # one-off: image_url column
│   ├── migrate_booking_time.py    # one-off: start_time/end_time columns
│   └── app/
│       ├── main.py                # FastAPI app, CORS, routers, /uploads static
│       ├── database.py            # engine, SessionLocal, Base, get_db
│       ├── config.py              # env loading
│       ├── models.py              # ORM models
│       ├── schemas.py             # Pydantic request/response models
│       ├── oauth2.py              # JWT create/decode + get_current_user
│       ├── security.py            # password hash/verify
│       ├── utils.py               # helpers (e.g. rented_quantity)
│       ├── routers/
│       │   ├── auth.py
│       │   ├── resources.py
│       │   ├── bookings.py
│       │   ├── categories.py
│       │   └── admin.py
│       └── test_admin_features.py # 27 pytest tests
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── eslint.config.js
    └── src/
        ├── main.jsx, App.jsx, App.css, index.css
        ├── services/api.js        # axios instance + API calls
        ├── context/AuthContext.jsx, useAuth.js
        ├── components/  (Navbar, ProtectedRoute, ResourceCard,
        │                 ResourceFilter, CartModal)
        └── pages/       (Home, Login, Register, AdminRegister, Catalog,
                          UserDashboard, AdminDashboard)
```

---

## 4. Data Model (`backend/app/models.py`)

| Model | Key fields | Notes |
| --- | --- | --- |
| `User` | `id`, `name`, `email` (unique), `hashed_password`, `is_admin` | Auth + role. |
| `Category` | `id`, `name` (unique) | Admin-managed taxonomy. |
| `Resource` | `id`, `name`, `category`, `description`, `quantity` (total), `is_active`, `image_url` | `quantity` = total stock. |
| `Booking` | `id`, `user_id`, `start_date`, `end_date`, `start_time`, `end_time` (nullable `Time`), `status`, `created_at` | Header row; no resource link directly. |
| `BookingItem` | `id`, `booking_id`, `resource_id`, `quantity` | Child rows (cart line items). Relationship from `Resource.booking_items`. |

Associations: `Booking.items` (one-to-many `BookingItem`); `Booking.user` /
`BookingItem.resource` relationships defined for eager loading.

---

## 5. API Endpoints

All JSON. Auth via `Authorization: Bearer <JWT>`. Routers are mounted under `/api`.

### Auth (`/api/auth`)
| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/register/admin` | code | Admin self-registration (`admin_code` from env). |
| POST | `/register` | — | User registration. |
| POST | `/login` | — | Returns JWT. |
| GET | `/me` | user | Current user profile. |

### Resources (`/api/resources`)
| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | public | List resources (status computed). |
| GET | `/{resource_id}` | public | Single resource. |
| POST | `/` | admin | Create resource. |
| PUT | `/{resource_id}` | admin | Update resource. |
| DELETE | `/{resource_id}` | admin | Delete resource. |
| PATCH | `/{resource_id}/availability` | — | Availability check (legacy). |
| POST | `/{resource_id}/image` | admin | Upload product image (multipart). |

### Bookings (`/api/bookings`)
| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| POST | `/` | user | Create booking with `items[]` + optional times. |
| GET | `/me` | user | Current user's bookings. |
| GET | `/{booking_id}` | user/admin | Single booking. |
| DELETE | `/{booking_id}` | user | Cancel own booking. |

### Categories (`/api/categories`)
| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/` | public | List categories. |
| POST | `/` | admin | Create category. |
| DELETE | `/{category_id}` | admin | Delete category (blocked if in use). |

### Admin (`/api/admin`)
| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/dashboard` | admin | Stats (counts + recent). |
| GET | `/users` | admin | List users. |
| PUT | `/users/{user_id}` | admin | Update user (name/email/admin flag). |
| DELETE | `/users/{user_id}` | admin | Delete user. |
| GET | `/bookings` | admin | All bookings. |
| PATCH | `/bookings/{booking_id}` | admin | Update booking status. |
| DELETE | `/bookings/{booking_id}` | admin | Delete booking. |

### Static
- `GET /uploads/{filename}` — served via `StaticFiles` mounted at `/uploads`.

---

## 6. Authentication & Authorization

- **Passwords**: bcrypt via `passlib` (`security.py`).
- **JWT**: HS256, `sub=user_id`, `is_admin` claim (`oauth2.py`).
  `ALGORITHM = "HS256"`, `SECRET_KEY` + `ACCESS_TOKEN_EXPIRE_MINUTES` in `config.py`.
- **Admin gate**: `POST /auth/register/admin` requires `admin_code` matching
  `ADMIN_REGISTRATION_CODE` from `backend/.env`
  (`admin-insecure-code-change-me` — should be changed for production).
- **Current user**: `get_current_user` decodes the token and loads the user
  (so a deleted user's token is rejected with 401).
- **Frontend**: `AuthContext` stores token in `localStorage`; `ProtectedRoute`
  guards `/admin` and account pages by role.

---

## 7. Booking & Availability Logic

- **Availability** is computed, not stored. `resources.py` provides
  `serialize_resource` + `rented_counts` / `rented_for`, which sum
  `BookingItem.quantity` joined to active (`status != cancelled`) bookings that
  overlap the requested date window. `available = total - rented`; resources with
  `available <= 0` render as "out of stock" and unavailable to add to cart.
- **Create booking** (`bookings.py::create_booking`):
  - Validates each item's `resource_id` exists and `quantity >= 1`.
  - Per-item conflict check across the date range → `400` if insufficient stock.
  - Stores `start_date`, `end_date`, optional `start_time`/`end_time` on the
    `Booking`, and one `BookingItem` per line.
  - **Time validation**: if `start_date == end_date`, `end_time` must be after
    `start_time`, else `400`.
- **Statuses**: `pending` / `approved` / `cancelled` / `rejected` (admin-managed
  via `PATCH /admin/bookings/{id}`). `rented_quantity` excludes `cancelled`.

---

## 8. Implemented Features (chronological)

1. **Admin login/registration** + JWT, plus full **CRUD** for resources, users,
   and bookings, and an admin dashboard with stats.
2. **Resource status** (`total`/`rented`/`available` + `is_active`) replacing the
   old boolean `available`; live availability derived from bookings.
3. **Admin-managed categories** (`Category` model, `/categories` router,
   Categories tab, dynamic selects).
4. **Cart-style multi-product bookings**: `Booking` header + `BookingItem` lines;
   cart UI (`CartModal`), multi-item availability/conflict checks.
5. **Cart quantity limits**: `+`/`-` buttons disabled (greyed) at min `1` and max
   `available` (clamped in `changeQuantity`).
6. **Product photo upload**: `image_url` + `POST /resources/{id}/image` (admin,
   extension-validated), served from `/uploads`.
7. **"Add to Cart" + "Reserve"** buttons on `ResourceCard`; Catalog supports
   silent add vs. add-and-open-modal.
8. **Custom booking time** (`start_time`/`end_time`) surfaced on the cart page
   with validation, persisted, and displayed in user/admin booking lists.

---

## 9. Frontend Structure

- **Routing** (`App.jsx`): `/`, `/login`, `/register`, `/admin/register`,
  `/catalog`, `/dashboard` (user), `/admin` (admin) — last three wrapped in
  `ProtectedRoute`.
- **Services** (`api.js`): axios base URL (`http://localhost:8000/api`), attaches
  the bearer token, exposes `login`, `register`, `registerAdmin`, `getResources`,
  `getCategories`, `createBooking`, `getMyBookings`, `uploadResourceImage`,
  `getAdmin*`, etc.
- **State**: `AuthContext` + `useAuth` (current user, token, login/logout).
- **Key components**:
  - `Navbar` — role-aware navigation.
  - `ResourceCard` — image, status, Add-to-Cart / Reserve, out-of-stock state.
  - `ResourceFilter` — category + search + availability filters.
  - `CartModal` — cart state, quantity controls, date + time pickers, submit.
  - `ProtectedRoute` — guards by auth/role.
- **Pages**: `Home`, `Login`, `Register`, `AdminRegister`, `Catalog` (cart +
  filters), `UserDashboard` (bookings with items/times), `AdminDashboard`
  (tabs: Resources, Users, Bookings, Categories; image upload; booking times).

---

## 10. Running the System

### Backend
```powershell
cd backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Requires MySQL at the URL in `backend/.env`
(`mysql+pymysql://root:shahid@localhost:3306/equipment_booking`).
Tables are created on first import (`Base.metadata.create_all`). One-off schema
changes use the `migrate_*.py` scripts (`python migrate_*.py` from `backend/`).

> Note: `migrate_booking_items.py` dropped/recreated `bookings` (clearing any
> existing bookings) when the Booking/BookingItem split was introduced.

### Frontend
```powershell
cd frontend
npm install
npm run dev      # vite dev server (http://localhost:5173)
```
(`npm run dev` may require invoking `node` directly in some PowerShell contexts;
`npm run build` produces `dist/`, `npm run lint` must pass with 0 warnings.)

---

## 11. Testing

`backend/app/test_admin_features.py` — **27 pytest tests** using `TestClient`
against the real MySQL DB (session-scoped autouse fixture cleans/creates test
users/resources). Covers: registration (user/admin, bad code), login, user CRUD,
resource CRUD, **resource status** (available/rented/total), category CRUD,
**multi-item booking** (availability/conflict), **cart quantity limits**,
**image upload**, and **custom booking time** (valid times stored; invalid
same-day time rejected with `400`).

Run:
```powershell
cd backend/app
python -m pytest test_admin_features.py -q
```

---

## 12. Known Limitations & Future Work

- **Time-overlap conflict detection** is not yet implemented — availability is
  computed at **day granularity** only. Supporting true time windows would require
  updating `rented_quantity` / `rented_counts` / `rented_for` to compare datetimes
  and using `DateTime` instead of `Date`/`Time`.
- `end_time` earlier than `start_time` is only validated when dates are equal;
  multi-day bookings do not validate intra-day time logic.
- No automated frontend tests (ESLint + manual verification only).
- No email verification, password reset, or refresh tokens.
- `ADMIN_REGISTRATION_CODE` is a single shared secret — consider per-admin
  invites / first-admin bootstrap for production.
- Booking image storage is local filesystem (`backend/uploads/`, gitignored);
  production should use object storage (S3/GCS).
- Soft-delete / audit history for bookings and resources is absent.

---

## 13. File Inventory (project source only)

**Backend**
`app/main.py`, `app/database.py`, `app/config.py`, `app/models.py`,
`app/schemas.py`, `app/oauth2.py`, `app/security.py`, `app/utils.py`,
`app/routers/{auth,resources,bookings,categories,admin}.py`,
`app/test_admin_features.py`, `migrate_booking_items.py`,
`migrate_resource_image.py`, `migrate_booking_time.py`, `.env`, `requirements.txt`.

**Frontend**
`src/main.jsx`, `src/App.jsx`, `src/services/api.js`,
`src/context/{AuthContext.jsx,useAuth.js}`,
`src/components/{Navbar,ProtectedRoute,ResourceCard,ResourceFilter,CartModal}.jsx`,
`src/pages/{Home,Login,Register,AdminRegister,Catalog,UserDashboard,AdminDashboard}.jsx`,
`index.html`, `vite.config.js`, `eslint.config.js`, `package.json`.
