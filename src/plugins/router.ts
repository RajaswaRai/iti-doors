import { createRouter, createWebHistory } from "vue-router";
import { isLoggedIn, isAdmin } from "@/utils/auth";

export const guestRoutes = [
  // Guest Routes
  {
    path: "/",
    name: "Home",
    component: () => import("@/views/Index.vue"),
  },
];

const adminRoutes = [
  // Admin Routes - accessible to both admin and regular users
  {
    path: "/admin",
    name: "Admin",
    component: () => import("@/layouts/AdminLayout.vue"),
    meta: { requiresAuth: true },
    redirect: "/admin/bookings",
    children: [
      {
        path: "",
        name: "AdminDashboard",
        component: () => import("@/views/admin/Index.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "rooms",
        name: "AdminRooms",
        component: () => import("@/views/admin/Rooms.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "bookings",
        name: "AdminBookings",
        component: () => import("@/views/admin/Bookings.vue"),
        meta: { requiresAuth: true },
      },
      {
        path: "users",
        name: "AdminUsers",
        component: () => import("@/views/admin/Users.vue"),
        meta: { requiresAdmin: true },
      },
      {
        path: "reports",
        name: "AdminReports",
        component: () => import("@/views/admin/Reports.vue"),
        meta: { requiresAdmin: true },
      },
    ],
  },
];

const authRoutes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/Login.vue"),
  },
];

const routes = [...guestRoutes, ...adminRoutes, ...authRoutes];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Global route guard untuk cek authentication
router.beforeEach((to, _, next) => {
  // Check jika route memerlukan authentication
  if (to.meta.requiresAuth) {
    if (!isLoggedIn()) {
      // Redirect ke login jika tidak login
      next({
        name: "Login",
        query: { redirect: to.fullPath },
      });
      return;
    }

    // Check jika route memerlukan admin role
    if (to.meta.requiresAdmin && !isAdmin()) {
      // Redirect ke home jika bukan admin
      next({
        name: "Home",
      });
      return;
    }
  }

  // Jika sudah login dan coba akses login page, arahkan ke bookings
  if (to.name === "Login" && isLoggedIn()) {
    next({
      name: "AdminBookings",
    });
    return;
  }

  next();
});

export default router;
