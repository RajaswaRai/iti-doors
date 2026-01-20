<script setup lang="ts">
import { guestRoutes } from "@/plugins/router";
import { isLoggedIn, logout as doLogout } from "@/utils/auth";
import { authApi } from "@/services/api";
import router from "@/plugins/router";
import { ref, onMounted } from "vue";

const isLoggedInState = ref(false);
const username = ref("");

onMounted(() => {
  isLoggedInState.value = isLoggedIn();
  const user = localStorage.getItem("user");
  if (user) {
    try {
      const userData = JSON.parse(user);
      username.value = userData.username || "";
    } catch {
      username.value = "";
    }
  }
});

const logout = async () => {
  try {
    // Call backend logout endpoint
    await authApi.logout();
  } catch (error) {
    console.error("Logout error:", error);
  }

  // Clear local storage regardless of backend response
  doLogout();
  isLoggedInState.value = false;
  await router.push("/");
};
</script>

<template>
  <nav class="bg-linear-to-r from-blue-900 to-blue-800 shadow-lg">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Logo -->
        <div class="shrink-0">
          <router-link
            to="/"
            class="text-yellow-400 font-bold text-2xl hover:text-yellow-300 transition"
          >
            ITI Doors
          </router-link>
        </div>

        <!-- Menu Links -->
        <div class="hidden md:flex items-center space-x-8">
          <router-link
            v-for="route in guestRoutes"
            :key="route.path"
            :to="route.path"
            class="text-yellow-300 hover:text-yellow-400 font-medium transition"
          >
            {{ route.name }}
          </router-link>
        </div>

        <!-- User Info -->

        <div v-if="isLoggedInState" class="flex items-center space-x-4">
          <span class="text-yellow-300 font-medium hidden sm:inline">{{
            username
          }}</span>
          <router-link
            to="/admin"
            class="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-lg transition shadow-md"
          >
            Dashboard
          </router-link>
          <button
            @click="logout"
            class="bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition shadow-md"
          >
            Logout
          </button>
        </div>
        <div v-else class="flex items-center space-x-4">
          <router-link
            to="/login"
            class="bg-yellow-500 hover:bg-yellow-600 text-blue-900 font-semibold py-2 px-4 rounded-lg transition shadow-md"
          >
            Login
          </router-link>
        </div>
      </div>
    </div>
  </nav>
</template>
