<script setup lang="ts">
interface Props {
  isOpen: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  confirmText: "Confirm",
  cancelText: "Cancel",
  isDangerous: false,
});

const emit = defineEmits<{
  confirm: [];
  cancel: [];
  close: [];
}>();

const handleConfirm = () => {
  emit("confirm");
};

const handleCancel = () => {
  emit("cancel");
  emit("close");
};

const handleBackdropClick = () => {
  emit("close");
};
</script>

<template>
  <!-- Backdrop -->
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black/30 bg-opacity-50 flex items-center justify-center z-50"
    @click="handleBackdropClick"
  >
    <!-- Modal -->
    <div class="bg-white rounded-lg shadow-lg max-w-md w-full mx-4" @click.stop>
      <!-- Header -->
      <div class="bg-blue-900 text-white px-6 py-4 rounded-t-lg">
        <h2 class="text-xl font-bold">{{ title }}</h2>
      </div>

      <!-- Content -->
      <div class="px-6 py-6">
        <p v-if="message" class="text-gray-700 text-center">
          {{ message }}
        </p>
        <slot />
      </div>

      <!-- Footer -->
      <div class="px-6 py-4 bg-gray-50 rounded-b-lg flex justify-end gap-3">
        <button
          v-if="cancelText"
          @click="handleCancel"
          class="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition"
        >
          {{ cancelText }}
        </button>
        <button
          @click="handleConfirm"
          :class="[
            'px-4 py-2 text-white rounded-lg font-medium transition',
            isDangerous
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-blue-900 hover:bg-blue-800',
          ]"
        >
          {{ confirmText }}
        </button>
      </div>
    </div>
  </div>
</template>
