import React, {
  Suspense,
  lazy,
  useEffect,
} from "react";

import {
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Header from "./components/Header";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import SeoManager from "./components/SeoManager";

import AdminRoute from "./components/AdminRoute";
import UserRoute from "./components/UserRoute";
import BlogAdminRoute from "./components/BlogAdminRoute";

// =====================================================
// Route-level code splitting
// =====================================================

// Public

const Home = lazy(
  () => import("./pages/Home")
);

const Listing = lazy(
  () => import("./pages/Listing")
);

const CarDetails = lazy(
  () => import("./pages/CarDetails")
);

const Blog = lazy(
  () => import("./pages/Blog")
);

const BlogArticle = lazy(
  () => import("./pages/BlogArticle")
);

const Contact = lazy(
  () => import("./pages/Contact")
);

const MyBookings = lazy(
  () => import("./pages/MyBookings")
);

const AboutPage = lazy(
  () => import("./pages/AboutPage")
);

const Dealerships = lazy(
  () => import("./pages/Dealerships")
);

// =====================================================
// Auth / Admin
// =====================================================

const AdminLogin = lazy(
  () => import("./pages/AdminLogin")
);

const AdminDashboard = lazy(
  () => import("./pages/AdminDashboard")
);

const AdminVehicles = lazy(
  () => import("./pages/AdminVehicles")
);

const AdminVehicleForm = lazy(
  () => import("./pages/AdminVehicleForm")
);

const AdminUsers = lazy(
  () => import("./pages/AdminUsers")
);

const AdminMessages = lazy(
  () => import("./pages/AdminMessages")
);

const AdminCustomers = lazy(
  () => import("./pages/AdminCustomers")
);

const AdminSalesCirculars = lazy(
  () => import("./pages/AdminSalesCirculars")
);

const AdminDealerships = lazy(
  () => import("./pages/AdminDealerships")
);

const BlogAdminLogin = lazy(
  () => import("./pages/BlogAdminLogin")
);

const BlogAdminDashboard = lazy(
  () => import("./pages/BlogAdminDashboard")
);

const BlogAdminPosts = lazy(
  () => import("./pages/BlogAdminPosts")
);

const BlogAdminPostForm = lazy(
  () => import("./pages/BlogAdminPostForm")
);

const BlogAdminCategories = lazy(
  () => import("./pages/BlogAdminCategories")
);

const BlogAdminTags = lazy(
  () => import("./pages/BlogAdminTags")
);

// =====================================================
// User
// =====================================================

const UserDashboard = lazy(
  () => import("./pages/UserDashboard")
);

const UserMessages = lazy(
  () => import("./pages/UserMessages")
);

const UserProfile = lazy(
  () => import("./pages/UserProfile")
);

const UserDeliveryTracking = lazy(
  () =>
    import(
      "./pages/UserDeliveryTracking"
    )
);

// =====================================================
// Initial Loader Ready
// =====================================================

const InitialLoaderReady = () => {
  useEffect(() => {
    const loader =
      document.getElementById(
        "initial-loader"
      );

    if (!loader) {
      return;
    }

    window.scrollTo(0, 0);

    loader.classList.add(
      "is-hidden"
    );

    document.documentElement.classList.remove(
      "initial-loading"
    );

    document.body.classList.remove(
      "initial-loading"
    );

    const timer =
      window.setTimeout(() => {
        loader.remove();
      }, 280);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  return null;
};

// =====================================================
// Route Loader
// =====================================================

const RouteLoading = () => {
  const initialLoaderExists =
    typeof document !==
      "undefined" &&
    Boolean(
      document.getElementById(
        "initial-loader"
      )
    );

  if (initialLoaderExists) {
    return null;
  }

  return (
    <div
      className="
        flex
        min-h-[70svh]
        w-full
        items-center
        justify-center
        bg-[#030303]
        text-white
      "
    >
      <div
        className="
          flex
          flex-col
          items-center
        "
      >
        <img
          src="/rakhsh-logo.svg"
          alt="Rakhsh Khodro Pars"
          loading="eager"
          decoding="async"
          className="
            h-auto
            w-36
            object-contain
            opacity-90
            sm:w-40
          "
        />

        <span
          className="
            mt-6
            text-[10px]
            tracking-[0.48em]
            text-white/40
          "
        >
          LOADING
        </span>

        <div
          className="
            relative
            mt-3
            h-px
            w-24
            overflow-hidden
            bg-white/10
          "
        >
          <div
            className="
              absolute
              inset-y-0
              left-0
              w-1/2
              animate-[routeLoader_1.1s_ease-in-out_infinite]
              bg-gradient-to-r
              from-transparent
              via-white/80
              to-transparent
            "
          />
        </div>

        <style>
          {`
            @keyframes routeLoader {
              from {
                transform: translateX(-180%);
              }

              to {
                transform: translateX(300%);
              }
            }
          `}
        </style>
      </div>
    </div>
  );
};

// =====================================================
// App
// =====================================================

const App = () => {
  const location = useLocation();

  const isBlogAdmin =
    location.pathname.startsWith(
      "/blog-admin"
    );

  return (
    <>
      <ScrollToTop />

      <SeoManager />

      {!isBlogAdmin && <Header />}

      <main>
        <Suspense
          fallback={
            <RouteLoading />
          }
        >
          <Routes>

            {/* =============================================
                PUBLIC
            ============================================= */}

            <Route
              path="/"
              element={<Home />}
            />

            <Route
              path="/listing"
              element={<Listing />}
            />

            <Route
              path="/car/:id"
              element={<CarDetails />}
            />

            <Route
              path="/dealerships"
              element={<Dealerships />}
            />

            <Route
              path="/blog"
              element={<Blog />}
            />

            <Route
              path="/blog/search"
              element={<Blog />}
            />

            <Route
              path="/blog/category/:slug"
              element={<Blog />}
            />

            <Route
              path="/blog/:slug"
              element={<BlogArticle />}
            />

            <Route
              path="/about"
              element={<AboutPage />}
            />

            <Route
              path="/contact"
              element={<Contact />}
            />

            <Route
              path="/my-Bookings"
              element={<MyBookings />}
            />

            {/* =============================================
                LOGIN
            ============================================= */}

            <Route
              path="/login"
              element={<AdminLogin />}
            />

            {/* Keep old URL working */}

            <Route
              path="/admin/login"
              element={<AdminLogin />}
            />

            {/* =============================================
                BLOG ADMIN
            ============================================= */}

            <Route
              path="/blog-admin/login"
              element={<BlogAdminLogin />}
            />

            <Route
              path="/blog-admin"
              element={
                <BlogAdminRoute>
                  <BlogAdminDashboard />
                </BlogAdminRoute>
              }
            />

            <Route
              path="/blog-admin/posts"
              element={
                <BlogAdminRoute>
                  <BlogAdminPosts />
                </BlogAdminRoute>
              }
            />

            <Route
              path="/blog-admin/posts/new"
              element={
                <BlogAdminRoute>
                  <BlogAdminPostForm />
                </BlogAdminRoute>
              }
            />

            <Route
              path="/blog-admin/posts/edit/:id"
              element={
                <BlogAdminRoute>
                  <BlogAdminPostForm />
                </BlogAdminRoute>
              }
            />

            <Route
              path="/blog-admin/categories"
              element={
                <BlogAdminRoute>
                  <BlogAdminCategories />
                </BlogAdminRoute>
              }
            />

            <Route
              path="/blog-admin/tags"
              element={
                <BlogAdminRoute>
                  <BlogAdminTags />
                </BlogAdminRoute>
              }
            />

            {/* =============================================
                ADMIN
            ============================================= */}

            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/vehicles"
              element={
                <AdminRoute>
                  <AdminVehicles />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/vehicles/new"
              element={
                <AdminRoute>
                  <AdminVehicleForm />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/vehicles/edit/:id"
              element={
                <AdminRoute>
                  <AdminVehicleForm />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/messages"
              element={
                <AdminRoute>
                  <AdminMessages />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/customers"
              element={
                <AdminRoute>
                  <AdminCustomers />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/sales-circulars"
              element={
                <AdminRoute>
                  <AdminSalesCirculars />
                </AdminRoute>
              }
            />

            {/* Dealership Management */}

            <Route
              path="/admin/dealerships"
              element={
                <AdminRoute>
                  <AdminDealerships />
                </AdminRoute>
              }
            />

            {/* =============================================
                USER
            ============================================= */}

            <Route
              path="/user"
              element={
                <UserRoute>
                  <UserDashboard />
                </UserRoute>
              }
            />

            <Route
              path="/user/messages"
              element={
                <UserRoute>
                  <UserMessages />
                </UserRoute>
              }
            />

            <Route
              path="/user/profile"
              element={
                <UserRoute>
                  <UserProfile />
                </UserRoute>
              }
            />

            <Route
              path="/user/delivery-tracking"
              element={
                <UserRoute>
                  <UserDeliveryTracking />
                </UserRoute>
              }
            />

            {/* =============================================
                404
            ============================================= */}

            <Route
              path="*"
              element={
                <div
                  dir="rtl"
                  className="
                    flex
                    min-h-screen
                    items-center
                    justify-center
                    bg-black
                    px-4
                    text-white
                  "
                >
                  <div className="text-center">
                    <h1
                      className="
                        text-5xl
                        font-bold
                      "
                    >
                      404
                    </h1>

                    <p
                      className="
                        mt-4
                        text-sm
                        text-white/40
                      "
                    >
                      صفحه مورد نظر پیدا
                      نشد.
                    </p>
                  </div>
                </div>
              }
            />
          </Routes>

          <InitialLoaderReady />
        </Suspense>
      </main>

      {!isBlogAdmin && <Footer />}
    </>
  );
};

export default App;