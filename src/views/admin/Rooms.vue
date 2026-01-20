<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Modal from "@/components/Modal.vue";
import BookingCalendar from "@/components/BookingCalendar.vue";
import { roomsApi, bookingsApi, type Room, type Booking } from "@/services/api";

const rooms = ref<Room[]>([]);
const bookings = ref<Booking[]>([]);
const isLoading = ref(false);
const showCalendarView = ref(false);

const searchQuery = ref("");

// Load rooms and bookings from API
const loadRooms = async () => {
  isLoading.value = true;
  try {
    // Load rooms and bookings independently to ensure one failure doesn't prevent the other
    const [roomsResponse, bookingsResponse] = await Promise.allSettled([
      roomsApi.getAll(),
      bookingsApi.getAll(),
    ]);

    if (roomsResponse.status === "fulfilled") {
      rooms.value = roomsResponse.value;
    } else {
      console.error("Failed to load rooms:", roomsResponse.reason);
    }

    if (bookingsResponse.status === "fulfilled") {
      bookings.value = bookingsResponse.value;
    } else {
      console.error("Failed to load bookings:", bookingsResponse.reason);
    }
  } catch (error) {
    console.error("Unexpected error loading data:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadRooms();
});

// Modal states
const isEditModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isCreateModalOpen = ref(false);
const isInfoModalOpen = ref(false);
const infoMessage = ref("");
const selectedRoom = ref<Room | null>(null);
const editFormData = ref<Partial<Room>>({});
const createFormData = ref<Partial<Room>>({
  roomName: "",
  type: "",
  capacity: 1,
  pricePerDay: 0,
  status: "available",
  amenities: "",
  description: "",
});

const filteredRooms = computed(() => {
  return rooms.value.filter(
    (room) =>
      room.roomName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      room.type.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      room.amenities.toLowerCase().includes(searchQuery.value.toLowerCase()),
  );
});

const totalRooms = computed(() => rooms.value.length);
const availableRooms = computed(
  () => rooms.value.filter((r) => r.status === "available").length,
);

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "available":
      return "bg-green-200 text-green-800";
    case "maintenance":
      return "bg-orange-200 text-orange-800";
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

// Edit functions
const openEditModal = (room: Room) => {
  selectedRoom.value = room;
  editFormData.value = { ...room };
  isEditModalOpen.value = true;
};

const handleEditConfirm = async () => {
  if (selectedRoom.value && editFormData.value) {
    try {
      const updatedRoom = await roomsApi.update(
        selectedRoom.value.id,
        editFormData.value,
      );
      if (updatedRoom) {
        const index = rooms.value.findIndex(
          (r) => r.id === selectedRoom.value!.id,
        );
        if (index !== -1) {
          rooms.value[index] = updatedRoom;
        }
      }
    } catch (error) {
      console.error("Failed to update room:", error);
    }
  }
  isEditModalOpen.value = false;
};

const closeEditModal = () => {
  isEditModalOpen.value = false;
  selectedRoom.value = null;
  editFormData.value = {};
};

// Delete functions
const openDeleteModal = (room: Room) => {
  selectedRoom.value = room;
  isDeleteModalOpen.value = true;
};

const handleDeleteConfirm = async () => {
  if (selectedRoom.value) {
    try {
      const success = await roomsApi.delete(selectedRoom.value.id);
      if (success) {
        rooms.value = rooms.value.filter(
          (r) => r.id !== selectedRoom.value!.id,
        );
        isDeleteModalOpen.value = false;
        selectedRoom.value = null;
        infoMessage.value = "Room deleted successfully";
        isInfoModalOpen.value = true;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete room";
      console.error("Failed to delete room:", error);
      infoMessage.value = errorMessage;
      isInfoModalOpen.value = true;
      isDeleteModalOpen.value = false;
      selectedRoom.value = null;
    }
  }
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  selectedRoom.value = null;
};

const closeInfoModal = () => {
  isInfoModalOpen.value = false;
  infoMessage.value = "";
};

// Create functions
const openCreateModal = () => {
  createFormData.value = {
    roomName: "",
    type: "",
    capacity: 1,
    pricePerDay: 0,
    status: "available",
    amenities: "",
    description: "",
  };
  isCreateModalOpen.value = true;
};

const handleCreateConfirm = async () => {
  if (createFormData.value) {
    try {
      const newRoom = await roomsApi.create(createFormData.value as any);
      if (newRoom) {
        rooms.value.push(newRoom);
        isCreateModalOpen.value = false;
        createFormData.value = {};
        infoMessage.value = "Room created successfully";
        isInfoModalOpen.value = true;
        await loadRooms();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create room";
      console.error("Failed to create room:", error);
      infoMessage.value = errorMessage;
      isInfoModalOpen.value = true;
      isCreateModalOpen.value = false;
    }
  }
};

const closeCreateModal = () => {
  isCreateModalOpen.value = false;
  createFormData.value = {};
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header with Buttons -->
    <div
      class="flex flex-col md:flex-row justify-between items-start md:items-center"
    >
      <div>
        <h1 class="text-3xl font-bold text-blue-900">Rooms Management</h1>
        <p class="text-gray-600 mt-1">
          Manage and view all meeting rooms and spaces
        </p>
      </div>
      <div class="space-x-2">
        <button
          @click="showCalendarView = !showCalendarView"
          :class="[
            'px-4 py-2 rounded-lg transition',
            showCalendarView
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300',
          ]"
        >
          {{ showCalendarView ? "📅 Calendar" : "📋 Table" }}
        </button>
        <button
          @click="openCreateModal"
          class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          + Create Room
        </button>
      </div>
    </div>

    <!-- Calendar View -->
    <BookingCalendar
      v-if="showCalendarView"
      :bookings="bookings"
      :rooms="rooms"
    />

    <!-- Table View -->
    <template v-else>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Total Rooms Card -->
        <div
          class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-900"
        >
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm font-medium">Total Rooms</p>
              <p class="text-4xl font-bold text-blue-900 mt-2">
                {{ totalRooms }}
              </p>
            </div>
            <div class="text-4xl">🏢</div>
          </div>
        </div>

        <!-- Available Rooms Card -->
        <div
          class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
        >
          <div class="flex justify-between items-start">
            <div>
              <p class="text-gray-600 text-sm font-medium">Available Rooms</p>
              <p class="text-4xl font-bold text-green-600 mt-2">
                {{ availableRooms }}
              </p>
            </div>
            <div class="text-4xl">✅</div>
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
            placeholder="Search by room name, type, or amenities..."
            class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 transition"
          />
        </div>

        <!-- Table -->
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-blue-900 text-white">
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Room Name
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">Type</th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Capacity
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Price/Day
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Status
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Amenities
                </th>
                <th class="px-6 py-3 text-left text-sm font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="room in filteredRooms"
                :key="room.id"
                class="border-b hover:bg-gray-50 transition"
              >
                <td class="px-6 py-4 text-sm font-medium text-gray-900">
                  {{ room.roomName }}
                </td>
                <td class="px-6 py-4 text-sm text-gray-600">{{ room.type }}</td>
                <td class="px-6 py-4 text-sm text-gray-600">
                  {{ room.capacity }} persons
                </td>
                <td class="px-6 py-4 text-sm font-semibold text-gray-900">
                  {{ formatPrice(room.pricePerDay) }}
                </td>
                <td class="px-6 py-4 text-sm">
                  <span
                    :class="[
                      'px-3 py-1 rounded-full text-xs font-medium',
                      getStatusBadgeColor(room.status),
                    ]"
                  >
                    {{ room.status.toUpperCase() }}
                  </span>
                </td>
                <td class="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                  {{ room.amenities }}
                </td>
                <td class="px-6 py-4 text-sm">
                  <button
                    @click="openEditModal(room)"
                    class="text-blue-900 hover:text-blue-700 font-semibold mr-4"
                  >
                    Edit
                  </button>
                  <button
                    @click="openDeleteModal(room)"
                    class="text-red-600 hover:text-red-700 font-semibold"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- No results -->
        <div
          v-if="filteredRooms.length === 0"
          class="text-center py-8 text-gray-500"
        >
          <p>No rooms found matching your search</p>
        </div>

        <!-- Results count -->
        <div class="mt-4 text-sm text-gray-600">
          Showing {{ filteredRooms.length }} of {{ totalRooms }} rooms
        </div>
      </div>

      <!-- Edit Modal -->
      <Modal
        :is-open="isEditModalOpen"
        title="Edit Room"
        confirm-text="Save Changes"
        cancel-text="Cancel"
        @confirm="handleEditConfirm"
        @close="closeEditModal"
      >
        <div v-if="selectedRoom" class="space-y-4">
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
                Type
              </label>
              <input
                v-model="editFormData.type"
                type="text"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Capacity
              </label>
              <input
                v-model.number="editFormData.capacity"
                type="number"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Price Per Day (IDR)
            </label>
            <input
              v-model.number="editFormData.pricePerDay"
              type="number"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              v-model="editFormData.status"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            >
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Amenities
            </label>
            <textarea
              v-model="editFormData.amenities"
              rows="2"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              v-model="editFormData.description"
              rows="2"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
        </div>
      </Modal>

      <!-- Delete Modal -->
      <Modal
        :is-open="isDeleteModalOpen"
        title="Delete Room"
        :message="`Are you sure you want to delete room '${selectedRoom?.roomName}'? This action cannot be undone.`"
        confirm-text="Delete"
        cancel-text="Cancel"
        :is-dangerous="true"
        @confirm="handleDeleteConfirm"
        @close="closeDeleteModal"
      />

      <!-- Create Modal -->
      <Modal
        :is-open="isCreateModalOpen"
        title="Create New Room"
        confirm-text="Create"
        cancel-text="Cancel"
        @confirm="handleCreateConfirm"
        @close="closeCreateModal"
      >
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Room Name
            </label>
            <input
              v-model="createFormData.roomName"
              type="text"
              placeholder="e.g., Conference Room A"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <input
                v-model="createFormData.type"
                type="text"
                placeholder="e.g., Meeting, Training"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">
                Capacity
              </label>
              <input
                v-model.number="createFormData.capacity"
                type="number"
                min="1"
                class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Price Per Day (IDR)
            </label>
            <input
              v-model.number="createFormData.pricePerDay"
              type="number"
              min="0"
              placeholder="e.g., 500000"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              v-model="createFormData.status"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            >
              <option value="available">Available</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Amenities
            </label>
            <input
              v-model="createFormData.amenities"
              type="text"
              placeholder="e.g., WiFi, Projector, Whiteboard"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              v-model="createFormData.description"
              rows="3"
              placeholder="Room description..."
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            ></textarea>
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
    </template>
  </div>
</template>
