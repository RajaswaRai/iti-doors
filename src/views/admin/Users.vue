<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import Modal from "@/components/Modal.vue";
import { usersApi, type User } from "@/services/api";

const users = ref<User[]>([]);
const isLoading = ref(false);

const searchQuery = ref("");

// Load users from API
const loadUsers = async () => {
  isLoading.value = true;
  try {
    const data = await usersApi.getAll();
    users.value = data;
  } catch (error) {
    console.error("Failed to load users:", error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadUsers();
});

// Modal states
const isEditModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isCreateModalOpen = ref(false);
const isInfoModalOpen = ref(false);
const infoMessage = ref("");
const selectedUser = ref<User | null>(null);
const editFormData = ref<Partial<User>>({});
const createFormData = ref<Partial<User>>({
  username: "",
  email: "",
  password: "",
  role: "user",
  status: "active",
});

const filteredUsers = computed(() => {
  return users.value.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.value.toLowerCase()),
  );
});

const totalUsers = computed(() => users.value.length);
const totalAdmins = computed(
  () => users.value.filter((u) => u.role === "admin").length,
);
const activeUsers = computed(
  () => users.value.filter((u) => u.status === "active").length,
);

const getRoleBadgeColor = (role: string) => {
  switch (role) {
    case "admin":
      return "bg-red-200 text-red-800";
    case "dosen":
      return "bg-purple-200 text-purple-800";
    default:
      return "bg-blue-200 text-blue-800";
  }
};

const getStatusBadgeColor = (status: string) => {
  switch (status) {
    case "active":
      return "bg-green-200 text-green-800";
    case "pending":
      return "bg-yellow-200 text-yellow-800";
    default:
      return "bg-gray-200 text-gray-800";
  }
};

// Edit functions
const openEditModal = (user: User) => {
  selectedUser.value = user;
  editFormData.value = { ...user };
  isEditModalOpen.value = true;
};

const handleEditConfirm = async () => {
  if (selectedUser.value && editFormData.value) {
    try {
      const updatedUser = await usersApi.update(
        selectedUser.value.id,
        editFormData.value,
      );
      if (updatedUser) {
        const index = users.value.findIndex(
          (u) => u.id === selectedUser.value!.id,
        );
        if (index !== -1) {
          users.value[index] = updatedUser;
        }
      }
    } catch (error) {
      console.error("Failed to update user:", error);
    }
  }
  isEditModalOpen.value = false;
};

const closeEditModal = () => {
  isEditModalOpen.value = false;
  selectedUser.value = null;
  editFormData.value = {};
};

// Delete functions
const openDeleteModal = (user: User) => {
  selectedUser.value = user;
  isDeleteModalOpen.value = true;
};

const handleDeleteConfirm = async () => {
  if (selectedUser.value) {
    try {
      const success = await usersApi.delete(selectedUser.value.id);
      if (success) {
        users.value = users.value.filter(
          (u) => u.id !== selectedUser.value!.id,
        );
        isDeleteModalOpen.value = false;
        selectedUser.value = null;
        infoMessage.value = "User deleted successfully";
        isInfoModalOpen.value = true;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete user";
      console.error("Failed to delete user:", error);
      infoMessage.value = errorMessage;
      isInfoModalOpen.value = true;
      isDeleteModalOpen.value = false;
      selectedUser.value = null;
    }
  }
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  selectedUser.value = null;
};

const closeInfoModal = () => {
  isInfoModalOpen.value = false;
  infoMessage.value = "";
};

// Create functions
const openCreateModal = () => {
  createFormData.value = {
    username: "",
    email: "",
    password: "",
    role: "user",
    status: "active",
  };
  isCreateModalOpen.value = true;
};

const handleCreateConfirm = async () => {
  if (createFormData.value) {
    try {
      const newUser = await usersApi.create(createFormData.value as any);
      if (newUser) {
        users.value.push(newUser);
        isCreateModalOpen.value = false;
        createFormData.value = {};
        infoMessage.value = "User created successfully";
        isInfoModalOpen.value = true;
        await loadUsers();
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to create user";
      console.error("Failed to create user:", error);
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

// Approve user function
const handleApproveUser = async (user: User) => {
  try {
    const updatedUser = await usersApi.approve(user.id);
    if (updatedUser) {
      const index = users.value.findIndex((u) => u.id === user.id);
      if (index !== -1) {
        users.value[index] = updatedUser;
      }
      infoMessage.value = "Lecturer account approved successfully";
      isInfoModalOpen.value = true;
    }
  } catch (error) {
    console.error("Failed to approve user:", error);
    infoMessage.value = "Failed to approve lecturer account";
    isInfoModalOpen.value = true;
  }
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header with Create Button -->
    <div
      class="flex flex-col md:flex-row justify-between items-start md:items-center"
    >
      <div>
        <h1 class="text-3xl font-bold text-blue-900">Users Management</h1>
        <p class="text-gray-600 mt-1">Manage and view all users and admins</p>
      </div>
      <button
        @click="openCreateModal"
        class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
      >
        + Create User
      </button>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <!-- Total Users Card -->
      <div class="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-900">
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Users</p>
            <p class="text-4xl font-bold text-blue-900 mt-2">
              {{ totalUsers }}
            </p>
          </div>
          <div class="text-4xl text-blue-900">👥</div>
        </div>
      </div>

      <!-- Total Admins Card -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Total Admins</p>
            <p class="text-4xl font-bold text-yellow-600 mt-2">
              {{ totalAdmins }}
            </p>
          </div>
          <div class="text-4xl">🔑</div>
        </div>
      </div>

      <!-- Active Users Card -->
      <div
        class="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500"
      >
        <div class="flex justify-between items-start">
          <div>
            <p class="text-gray-600 text-sm font-medium">Active Users</p>
            <p class="text-4xl font-bold text-green-600 mt-2">
              {{ activeUsers }}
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
          placeholder="Search by username or email..."
          class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900 transition"
        />
      </div>

      <!-- Table -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-blue-900 text-white">
              <th class="px-6 py-3 text-left text-sm font-semibold">ID</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">
                Username
              </th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Email</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Role</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Status</th>
              <th class="px-6 py-3 text-left text-sm font-semibold">
                Join Date
              </th>
              <th class="px-6 py-3 text-left text-sm font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="user in filteredUsers"
              :key="user.id"
              class="border-b hover:bg-gray-50 transition"
            >
              <td class="px-6 py-4 text-sm text-gray-900">#{{ user.id }}</td>
              <td class="px-6 py-4 text-sm font-medium text-gray-900">
                {{ user.username }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ user.email }}</td>
              <td class="px-6 py-4 text-sm">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-medium',
                    getRoleBadgeColor(user.role),
                  ]"
                >
                  {{ user.role.toUpperCase() }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm">
                <span
                  :class="[
                    'px-3 py-1 rounded-full text-xs font-medium',
                    getStatusBadgeColor(user.status),
                  ]"
                >
                  {{ user.status.toUpperCase() }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">
                {{ user.joinDate }}
              </td>
              <td class="px-6 py-4 text-sm">
                <div class="flex space-x-2">
                  <button
                    v-if="user.status === 'pending' && user.role === 'dosen'"
                    @click="handleApproveUser(user)"
                    class="text-green-600 hover:text-green-700 font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    @click="openEditModal(user)"
                    class="text-blue-900 hover:text-blue-700 font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    @click="openDeleteModal(user)"
                    class="text-red-600 hover:text-red-700 font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- No results -->
      <div
        v-if="filteredUsers.length === 0"
        class="text-center py-8 text-gray-500"
      >
        <p>No users found matching your search</p>
      </div>

      <!-- Results count -->
      <div class="mt-4 text-sm text-gray-600">
        Showing {{ filteredUsers.length }} of {{ totalUsers }} users
      </div>
    </div>

    <!-- Edit Modal -->
    <Modal
      :is-open="isEditModalOpen"
      title="Edit User"
      confirm-text="Save Changes"
      cancel-text="Cancel"
      @confirm="handleEditConfirm"
      @close="closeEditModal"
    >
      <div v-if="selectedUser" class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Username
          </label>
          <input
            v-model="editFormData.username"
            type="text"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            v-model="editFormData.email"
            type="email"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            v-model="editFormData.role"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          >
            <option value="user">User</option>
            <option value="dosen">Dosen</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            v-model="editFormData.status"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>
    </Modal>

    <!-- Delete Modal -->
    <Modal
      :is-open="isDeleteModalOpen"
      title="Delete User"
      :message="`Are you sure you want to delete user '${selectedUser?.username}'? This action cannot be undone.`"
      confirm-text="Delete"
      cancel-text="Cancel"
      :is-dangerous="true"
      @confirm="handleDeleteConfirm"
      @close="closeDeleteModal"
    />

    <!-- Create Modal -->
    <Modal
      :is-open="isCreateModalOpen"
      title="Create New User"
      confirm-text="Create"
      cancel-text="Cancel"
      @confirm="handleCreateConfirm"
      @close="closeCreateModal"
    >
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Username
          </label>
          <input
            v-model="createFormData.username"
            type="text"
            placeholder="e.g., johndoe"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            v-model="createFormData.email"
            type="email"
            placeholder="e.g., john@example.com"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            v-model="createFormData.password"
            type="password"
            placeholder="Enter password"
            class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
          />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <select
              v-model="createFormData.role"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            >
              <option value="user">User</option>
              <option value="dosen">Dosen</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              v-model="createFormData.status"
              class="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-900"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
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
