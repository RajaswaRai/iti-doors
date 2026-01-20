<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { dashboardApi } from "@/services/api";
import type { Booking, User, Room } from "@/services/api";

const router = useRouter();

// Dashboard data from API
const stats = ref({
  totalUsers: 0,
  totalRooms: 0,
  totalBookings: 0,
  activeBookings: 0,
  maintenanceRooms: 0,
});

const recentBookings = ref<Booking[]>([]);

const recentUsers = ref<User[]>([]);

const roomsStatus = ref<Room[]>([]);

// Fetch dashboard data on component mount
onMounted(async () => {
  try {
    const data = await dashboardApi.getData();
    stats.value = data.stats;
    recentBookings.value = data.recentBookings;
    recentUsers.value = data.recentUsers;
    roomsStatus.value = data.roomStatus;
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error);
  }
});

const getStatusColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-green-100 text-green-800";
    case "pending":
      return "bg-yellow-100 text-yellow-800";
    case "completed":
      return "bg-blue-100 text-blue-800";
    case "available":
      return "bg-green-100 text-green-800";
    case "maintenance":
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const navigateTo = (route: string) => {
  router.push(route);
};
</script>

<template>
  <div class="space-y-6">
    <!-- Welcome Header -->
    <div
      class="bg-linear-to-r from-blue-900 to-blue-800 text-white p-8 rounded-lg"
    >
      <h1 class="text-4xl font-bold mb-2">Admin Dashboard</h1>
      <p class="text-blue-100">
        Welcome back! Here's what's happening with your business today.
      </p>
    </div>

    <!-- Main KPI Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- Total Users -->
      <div
        class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-t-4 border-blue-900"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Users</p>
            <p class="text-3xl font-bold text-blue-900 mt-2">
              {{ stats.totalUsers }}
            </p>
          </div>
          <div class="text-4xl">👥</div>
        </div>
        <button
          @click="navigateTo('/admin/users')"
          class="mt-4 text-blue-900 text-sm font-semibold hover:underline"
        >
          Manage Users →
        </button>
      </div>

      <!-- Total Rooms -->
      <div
        class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-t-4 border-green-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Rooms</p>
            <p class="text-3xl font-bold text-green-600 mt-2">
              {{ stats.totalRooms }}
            </p>
          </div>
          <div class="text-4xl">🏢</div>
        </div>
        <button
          @click="navigateTo('/admin/rooms')"
          class="mt-4 text-green-600 text-sm font-semibold hover:underline"
        >
          Manage Rooms →
        </button>
      </div>

      <!-- Total Bookings -->
      <div
        class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition border-t-4 border-yellow-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Bookings</p>
            <p class="text-3xl font-bold text-yellow-600 mt-2">
              {{ stats.totalBookings }}
            </p>
          </div>
          <div class="text-4xl">📅</div>
        </div>
        <button
          @click="navigateTo('/admin/bookings')"
          class="mt-4 text-yellow-600 text-sm font-semibold hover:underline"
        >
          View Bookings →
        </button>
      </div>
    </div>

    <!-- Secondary Stats -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Active Bookings -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">Active Bookings</p>
            <p class="text-3xl font-bold text-green-600 mt-2">
              {{ stats.activeBookings }}
            </p>
          </div>
          <div class="text-5xl opacity-20">✅</div>
        </div>
      </div>

      <!-- Maintenance Rooms -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-gray-600 text-sm font-medium">
              Rooms in Maintenance
            </p>
            <p class="text-3xl font-bold text-orange-600 mt-2">
              {{ stats.maintenanceRooms }}
            </p>
          </div>
          <div class="text-5xl opacity-20">🔧</div>
        </div>
      </div>
    </div>

    <!-- Recent Activity Section -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Bookings -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold text-blue-900">Recent Bookings</h2>
          <button
            @click="navigateTo('/admin/bookings')"
            class="text-blue-900 text-sm font-semibold hover:underline"
          >
            View All →
          </button>
        </div>
        <div class="space-y-3">
          <div
            v-for="booking in recentBookings.slice(0, 5)"
            :key="booking.id"
            class="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
          >
            <div class="flex-1">
              <p class="font-semibold text-gray-900">
                {{ booking.bookingCode }}
              </p>
              <p class="text-sm text-gray-600">
                {{ booking.userName }} → {{ booking.roomName }}
              </p>
            </div>
            <span
              :class="[
                'px-3 py-1 rounded-full text-xs font-medium',
                getStatusColor(booking.status),
              ]"
            >
              {{ booking.status.toUpperCase() }}
            </span>
          </div>
        </div>
      </div>

      <!-- Room Status Overview -->
      <div class="bg-white rounded-lg shadow-md p-6">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold text-blue-900">Room Status</h2>
          <button
            @click="navigateTo('/admin/rooms')"
            class="text-blue-900 text-sm font-semibold hover:underline"
          >
            View All →
          </button>
        </div>
        <div class="space-y-3">
          <div
            v-for="room in roomsStatus.slice(0, 5)"
            :key="room.id"
            class="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
          >
            <div>
              <p class="font-semibold text-gray-900">{{ room.roomName }}</p>
              <p class="text-sm text-gray-600">
                Capacity: {{ room.capacity }} persons
              </p>
            </div>
            <span
              :class="[
                'px-3 py-1 rounded-full text-xs font-medium',
                getStatusColor(room.status),
              ]"
            >
              {{ room.status.toUpperCase() }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Users -->
    <div class="bg-white rounded-lg shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-bold text-blue-900">Recent Users</h2>
        <button
          @click="navigateTo('/admin/users')"
          class="text-blue-900 text-sm font-semibold hover:underline"
        >
          View All →
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-gray-100">
              <th
                class="px-6 py-3 text-left text-sm font-semibold text-gray-700"
              >
                Username
              </th>
              <th
                class="px-6 py-3 text-left text-sm font-semibold text-gray-700"
              >
                Email
              </th>
              <th
                class="px-6 py-3 text-left text-sm font-semibold text-gray-700"
              >
                Role
              </th>
              <th
                class="px-6 py-3 text-left text-sm font-semibold text-gray-700"
              >
                Join Date
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in recentUsers.slice(0, 5)"
              :key="user.id"
              class="border-b hover:bg-gray-50 transition"
            >
              <td class="px-6 py-4 text-sm font-medium text-gray-900">
                {{ user.username }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ user.email }}</td>
              <td class="px-6 py-4 text-sm">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-medium',
                    user.role === 'admin'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-blue-100 text-blue-800',
                  ]"
                >
                  {{ user.role.toUpperCase() }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ user.joinDate }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
