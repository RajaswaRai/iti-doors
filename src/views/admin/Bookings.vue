<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Modal from "@/components/Modal.vue";
import { bookingsApi, roomsApi, type Booking, type Room } from "@/services/api";
import { isAdmin } from "@/utils/auth";
import {
  isRoomAvailable,
  calculateTotalPrice,
  calculateNights,
  generateBookingCode,
} from "@/utils/booking";

const bookings = ref<Booking[]>([]);
const rooms = ref<Room[]>([]);
const isLoading = ref(false);
const searchQuery = ref("");

// Get current user from localStorage as a computed property for reactivity
const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};

const currentUser = computed(() => getCurrentUser());

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return "";
  // Mengganti 'T' dengan spasi dan memastikan format detik ada
  // Input dari datetime-local biasanya: "2024-01-20T09:00"
  return dateStr.replace("T", " ") + ":00";
};

// Load bookings and rooms from API
const loadBookings = async () => {
  isLoading.value = true;
  try {
    const bookingsData = await bookingsApi.getAll();
    bookings.value = bookingsData;
    const roomsData = await roomsApi.getAll();
    rooms.value = roomsData;
  } catch (error) {
    console.error("Failed to load data:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadBookings();
});

// Modal states
const isEditModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isCreateModalOpen = ref(false);
const isInfoModalOpen = ref(false);
const infoMessage = ref("");
const selectedBooking = ref<Booking | null>(null);
const editFormData = ref<Partial<Booking>>({});
const createFormData = ref<Partial<Booking>>({
  roomName: "",
  checkIn: "",
  checkOut: "",
  totalPrice: 0,
  status: "pending",
});
const createError = ref("");

// Filter bookings based on user role
const filteredBookings = computed(() => {
  let filtered = bookings.value;

  // If user is not admin, only show their own bookings
  if (!isAdmin() && currentUser.value) {
    filtered = filtered.filter(
      (b) =>
        b.userName.toLowerCase() === currentUser.value!.username.toLowerCase(),
    );
  }

  // Apply search filter
  return filtered.filter(
    (booking) =>
      booking.bookingCode
        .toLowerCase()
        .includes(searchQuery.value.toLowerCase()) ||
      booking.userName
        .toLowerCase()
        .includes(searchQuery.value.toLowerCase()) ||
      booking.roomName.toLowerCase().includes(searchQuery.value.toLowerCase()),
  );
});

const pendingBookings = computed(() => {
  return filteredBookings.value.filter((b) => b.status === "pending");
});

const processedBookings = computed(() => {
  return filteredBookings.value.filter((b) => b.status !== "pending");
});

const totalBookings = computed(() => bookings.value.length);
const confirmedBookings = computed(
  () => bookings.value.filter((b) => b.status === "confirmed").length,
);
const completedBookings = computed(
  () => bookings.value.filter((b) => b.status === "completed").length,
);

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-green-200 text-green-800";
    case "completed":
      return "bg-blue-200 text-blue-800";
    case "pending":
      return "bg-yellow-200 text-yellow-800";
    case "cancelled":
      return "bg-red-200 text-red-800";
    default:
      return "bg-gray-200 text-gray-800";
  }
};

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
  }).format(price);
};

// Action functions
const handleApprove = async (booking: Booking) => {
  try {
    const updatedBooking = await bookingsApi.approve(booking.id);
    if (updatedBooking) {
      const index = bookings.value.findIndex((b) => b.id === booking.id);
      if (index !== -1) {
        bookings.value[index] = updatedBooking;
      }
      infoMessage.value = "Booking approved successfully";
      isInfoModalOpen.value = true;
    }
  } catch (error) {
    console.error("Failed to approve booking:", error);
    infoMessage.value = "Failed to approve booking";
    isInfoModalOpen.value = true;
  }
};

const handleReject = async (booking: Booking) => {
  try {
    const result = await bookingsApi.reject(booking.id);
    if (result) {
      const index = bookings.value.findIndex((b) => b.id === booking.id);
      if (index !== -1) {
        bookings.value[index] = {
          ...bookings.value[index]!,
          status: "cancelled",
        };
      }
      infoMessage.value = "Booking rejected successfully";
      isInfoModalOpen.value = true;
    }
  } catch (error) {
    console.error("Failed to reject booking:", error);
    infoMessage.value = "Failed to reject booking";
    isInfoModalOpen.value = true;
  }
};

// Edit functions
const openEditModal = (booking: Booking) => {
  selectedBooking.value = booking;
  editFormData.value = { ...booking };
  isEditModalOpen.value = true;
};

const handleEditConfirm = async () => {
  if (selectedBooking.value && editFormData.value) {
    try {
      const updatedBooking = await bookingsApi.update(
        selectedBooking.value.id,
        editFormData.value,
      );
      if (updatedBooking) {
        const index = bookings.value.findIndex(
          (b) => b.id === selectedBooking.value!.id,
        );
        if (index !== -1) {
          bookings.value[index] = updatedBooking;
        }
      }
    } catch (error) {
      console.error("Failed to update booking:", error);
    }
  }
  isEditModalOpen.value = false;
};

const closeEditModal = () => {
  isEditModalOpen.value = false;
  selectedBooking.value = null;
  editFormData.value = {};
};

// Delete functions
const openDeleteModal = (booking: Booking) => {
  selectedBooking.value = booking;
  isDeleteModalOpen.value = true;
};

const handleDeleteConfirm = async () => {
  if (selectedBooking.value) {
    try {
      const success = await bookingsApi.delete(selectedBooking.value.id);
      if (success) {
        bookings.value = bookings.value.filter(
          (b) => b.id !== selectedBooking.value!.id,
        );
        isDeleteModalOpen.value = false;
        selectedBooking.value = null;
        infoMessage.value = "Booking deleted successfully";
        isInfoModalOpen.value = true;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete booking";
      console.error("Failed to delete booking:", error);
      infoMessage.value = errorMessage;
      isInfoModalOpen.value = true;
      isDeleteModalOpen.value = false;
      selectedBooking.value = null;
    }
  }
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  selectedBooking.value = null;
};

const closeInfoModal = () => {
  isInfoModalOpen.value = false;
  infoMessage.value = "";
};

// Create functions
const openCreateModal = () => {
  createFormData.value = {
    roomName: "",
    checkIn: "",
    checkOut: "",
    totalPrice: 0,
    status: "pending",
  };
  createError.value = "";
  isCreateModalOpen.value = true;
};

const handleCreateConfirm = async () => {
  createError.value = "";

  if (
    !createFormData.value.roomName ||
    !createFormData.value.checkIn ||
    !createFormData.value.checkOut
  ) {
    createError.value = "Please fill in all required fields";
    return;
  }

  // Check date validity
  if (createFormData.value.checkIn >= createFormData.value.checkOut) {
    createError.value = "Check-out date must be after check-in date";
    return;
  }

  // Get room bookings to check conflicts
  const roomBookings = bookings.value.filter(
    (b) => b.roomName === createFormData.value.roomName,
  );

  // Check if room is available
  if (
    !isRoomAvailable(
      roomBookings,
      createFormData.value.checkIn!,
      createFormData.value.checkOut!,
    )
  ) {
    createError.value = "This room is not available for the selected dates";
    return;
  }

  // Calculate total price
  const room = rooms.value.find(
    (r) => r.roomName === createFormData.value.roomName,
  );
  if (!room) {
    createError.value = "Room not found";
    return;
  }

  const totalPrice = calculateTotalPrice(
    room.pricePerDay,
    createFormData.value.checkIn!,
    createFormData.value.checkOut!,
  );

  try {
    const newBooking = await bookingsApi.create({
      bookingCode: generateBookingCode(),
      userName: currentUser.value!.username,
      roomName: createFormData.value.roomName!,
      checkIn: formatDateTime(createFormData.value.checkIn!),
      checkOut: formatDateTime(createFormData.value.checkOut!),
      status: "pending",
      totalPrice: totalPrice,
      bookingDate: new Date().toISOString().split("T")[0],
    } as any);

    if (newBooking) {
      bookings.value.push(newBooking);
      isCreateModalOpen.value = false;
      createFormData.value = {};
      infoMessage.value = "Booking created successfully";
      isInfoModalOpen.value = true;
      await loadBookings();
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Failed to create booking";
    console.error("Failed to create booking:", error);
    createError.value = errorMessage;
  }
};

const closeCreateModal = () => {
  isCreateModalOpen.value = false;
  createFormData.value = {};
  createError.value = "";
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header with Create Button -->
    <div
      class="flex flex-col md:flex-row justify-between items-start md:items-center"
    >
      <div>
        <h1 class="text-3xl font-bold text-blue-900">
          {{ isAdmin() ? "Bookings Management" : "My Bookings" }}
        </h1>
        <p class="text-gray-600 mt-1">
          {{
            isAdmin()
              ? "Manage and view all room bookings"
              : "View and manage your room bookings"
          }}
        </p>
      </div>
      <button
        @click="openCreateModal"
        class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
      >
        + New Booking
      </button>
    </div>

    <!-- Stats Cards - Only show for admins -->
    <div v-if="isAdmin()" class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- Total Bookings Card -->
      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-900">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Bookings</p>
            <p class="text-4xl font-bold text-blue-900 mt-2">
              {{ totalBookings }}
            </p>
          </div>
          <div class="text-4xl">📅</div>
        </div>
      </div>

      <!-- Confirmed Bookings Card -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Confirmed Bookings</p>
            <p class="text-4xl font-bold text-green-600 mt-2">
              {{ confirmedBookings }}
            </p>
          </div>
          <div class="text-4xl">✅</div>
        </div>
      </div>

      <!-- Completed Bookings Card -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Completed Bookings</p>
            <p class="text-4xl font-bold text-yellow-600 mt-2">
              {{ completedBookings }}
            </p>
          </div>
          <div class="text-4xl">🎉</div>
        </div>
      </div>
    </div>

    <!-- Search and Table -->
    <div class="bg-white rounded-lg shadow-md p-6">
      <!-- Search Input -->
      <div class="mb-6">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search by booking code, user name, or room name..."
          class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 transition"
        />
      </div>

      <!-- Pending Bookings Table -->
      <div v-if="pendingBookings.length > 0" class="mb-8">
        <h2 class="text-xl font-bold text-yellow-700 mb-4 flex items-center">
          <span class="mr-2">⏳</span> Pending Approvals
        </h2>
        <div class="overflow-x-auto border rounded-lg border-yellow-200">
          <table class="w-full">
            <thead>
              <tr class="bg-yellow-100 text-yellow-900">
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Booking Code
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">User</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Room</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Dates</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Price</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="booking in pendingBookings"
                :key="booking.id"
                class="border-b hover:bg-yellow-50 transition"
              >
                <td class="px-6 py-4 text-sm font-medium text-gray-900">
                  {{ booking.bookingCode }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">
                  {{ booking.userName }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ booking.roomName }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ booking.checkIn }} - {{ booking.checkOut }}
                </td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">
                  {{ formatPrice(booking.totalPrice) }}
                </td>
                <td class="px-6 py-4 text-sm" v-if="isAdmin()">
                  <div class="flex space-x-2" v-if="isAdmin()">
                    <button
                      @click="handleApprove(booking)"
                      class="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition"
                    >
                      Approve
                    </button>
                    <button
                      @click="handleReject(booking)"
                      class="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition"
                    >
                      Reject
                    </button>
                  </div>
                  <span v-else class="text-yellow-600 text-xs font-medium">
                    Waiting for approval
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Processed Bookings Table -->
      <div>
        <h2 class="text-xl font-bold text-blue-900 mb-4 flex items-center">
          <span class="mr-2">📋</span> Booking History
        </h2>
        <div class="overflow-x-auto border rounded-lg">
          <table class="w-full">
            <thead>
              <tr class="bg-blue-900 text-white">
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Booking Code
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  User Name
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Room Name
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Check In
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Check Out
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Status
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Price</th>
                <th
                  v-if="isAdmin()"
                  class="px-6 py-3 text-left text-sm font-semibold"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="booking in processedBookings"
                :key="booking.id"
                class="border-b hover:bg-gray-50 transition"
              >
                <td class="px-6 py-4 text-sm font-medium text-gray-900">
                  {{ booking.bookingCode }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-900">
                  {{ booking.userName }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ booking.roomName }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ booking.checkIn }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ booking.checkOut }}
                </td>
                <td class="px-6 py-4 text-sm">
                  <span
                    :class="[
                      'px-3 py-1 rounded-full text-xs font-medium',
                      getStatusBadgeColor(booking.status),
                    ]"
                  >
                    {{ booking.status.toUpperCase() }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">
                  {{ formatPrice(booking.totalPrice) }}
                </td>
                <td class="px-6 py-4 text-sm" v-if="isAdmin()">
                  <template v-if="isAdmin()">
                    <button
                      @click="openEditModal(booking)"
                      class="text-blue-900 hover:text-blue-700 font-semibold mr-4"
                    >
                      Edit
                    </button>
                    <button
                      @click="openDeleteModal(booking)"
                      class="text-red-600 hover:text-red-700 font-semibold"
                    >
                      Delete
                    </button>
                  </template>
                  <template v-else>
                    <span class="text-gray-500 text-sm">-</span>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- No results -->
      <div
        v-if="filteredBookings.length === 0"
        class="text-center py-8 text-gray-500"
      >
        <p>No bookings found matching your search</p>
      </div>

      <!-- Results count -->
      <div class="mt-4 text-sm text-gray-600">
        Showing {{ filteredBookings.length }} of {{ totalBookings }} bookings
      </div>
    </div>

    <!-- Edit Modal -->
    <Modal
      :is-open="isEditModalOpen"
      title="Edit Booking"
      confirm-text="Save Changes"
      cancel-text="Cancel"
      @confirm="handleEditConfirm"
      @close="closeEditModal"
    >
      <div v-if="selectedBooking" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            User Name
          </label>
          <input
            v-model="editFormData.userName"
            type="text"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Room Name
          </label>
          <input
            v-model="editFormData.roomName"
            type="text"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Check In
            </label>
            <input
              v-model="editFormData.checkIn"
              type="datetime-local"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Check Out
            </label>
            <input
              v-model="editFormData.checkOut"
              type="datetime-local"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            v-model="editFormData.status"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          >
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Total Price (IDR)
          </label>
          <input
            v-model.number="editFormData.totalPrice"
            type="number"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
      </div>
    </Modal>

    <!-- Delete Modal -->
    <Modal
      :is-open="isDeleteModalOpen"
      title="Delete Booking"
      :message="`Are you sure you want to delete booking '${selectedBooking?.bookingCode}'? This action cannot be undone.`"
      confirm-text="Delete"
      cancel-text="Cancel"
      :is-dangerous="true"
      @confirm="handleDeleteConfirm"
      @close="closeDeleteModal"
    />

    <!-- Create Modal -->
    <Modal
      :is-open="isCreateModalOpen"
      title="Create New Booking"
      confirm-text="Create Booking"
      cancel-text="Cancel"
      @confirm="handleCreateConfirm"
      @close="closeCreateModal"
    >
      <div class="space-y-4">
        <div
          v-if="createError"
          class="p-3 bg-red-100 text-red-700 rounded-lg text-sm"
        >
          {{ createError }}
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Select Room
          </label>
          <select
            v-model="createFormData.roomName"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          >
            <option value="">-- Select a room --</option>
            <option v-for="room in rooms" :key="room.id" :value="room.roomName">
              {{ room.roomName }} (₹{{
                room.pricePerDay.toLocaleString("id-ID")
              }}/night)
            </option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Check In
            </label>
            <input
              v-model="createFormData.checkIn"
              type="datetime-local"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Check Out
            </label>
            <input
              v-model="createFormData.checkOut"
              type="datetime-local"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
        </div>

        <div v-if="createFormData.checkIn && createFormData.checkOut">
          <div class="p-3 bg-blue-50 rounded-lg text-sm">
            <div class="text-gray-700">
              <p>
                <strong>Nights:</strong>
                {{
                  calculateNights(
                    createFormData.checkIn,
                    createFormData.checkOut,
                  )
                }}
              </p>
              <p v-if="createFormData.roomName">
                <strong>Total Price:</strong>
                {{
                  new Intl.NumberFormat("id-ID", {
                    style: "currency",
                    currency: "IDR",
                  }).format(
                    calculateTotalPrice(
                      rooms.find((r) => r.roomName === createFormData.roomName)
                        ?.pricePerDay || 0,
                      createFormData.checkIn,
                      createFormData.checkOut,
                    ),
                  )
                }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Modal>

    <!-- Info Modal -->
    <Modal
      :is-open="isInfoModalOpen"
      title="Information"
      :message="infoMessage"
      confirm-text="Close"
      cancel-text=""
      @confirm="closeInfoModal"
      @close="closeInfoModal"
    />
  </div>
</template>
