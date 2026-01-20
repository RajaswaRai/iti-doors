<script setup lang="ts">
import { useRouter } from "vue-router";
import { authApi } from "@/services/api";
import { isAdmin } from "@/utils/auth";

const router = useRouter();

const handleLogout = async () => {
  try {
    await authApi.logout();
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user");
    await router.push("/login");
  }
};
</script>

<template>
  <nav class="bg-blue-900 w-64">
    <div class="flex flex-col h-screen">
      <router-link
        to="/"
        class="text-yellow-500 p-6 font-bold text-2xl block border-b border-yellow-500"
      >
        ITI Doorz
      </router-link>
      <div class="flex-1 overflow-y-auto">
        <!-- Admin Only Menu -->
        <template v-if="isAdmin()">
          <router-link
            to="/admin"
            class="text-yellow-500 px-6 block border-b border-yellow-500 py-3 hover:bg-blue-800 transition"
          >
            Dashboard
          </router-link>
          <router-link
            to="/admin/rooms"
            class="text-yellow-500 px-6 block border-b border-yellow-500 py-3 hover:bg-blue-800 transition"
          >
            Rooms
          </router-link>
          <router-link
            to="/admin/users"
            class="text-yellow-500 px-6 block border-b border-yellow-500 py-3 hover:bg-blue-800 transition"
          >
            Users
          </router-link>
          <router-link
            to="/admin/reports"
            class="text-yellow-500 px-6 block border-b border-yellow-500 py-3 hover:bg-blue-800 transition"
          >
            Reports
          </router-link>
        </template>

        <!-- Available for All Users -->
        <router-link
          to="/admin/bookings"
          class="text-yellow-500 px-6 block border-b border-yellow-500 py-3 hover:bg-blue-800 transition"
        >
          {{ isAdmin() ? "Manage " : "" }}Bookings
        </router-link>
      </div>

      <!-- Logout Button -->
      <button
        @click="handleLogout"
        class="text-yellow-500 px-6 block border-t border-yellow-500 py-3 w-full text-left hover:bg-blue-800 transition"
      >
        Logout
      </button>
    </div>
  </nav>
</template>

<style scoped>
nav {
  position: relative;
}
</style>
