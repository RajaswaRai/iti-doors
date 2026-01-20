<script setup lang="ts">
import SideBar from "@/components/admin/SideBar.vue";
</script>

<template>
  <div class="flex min-h-screen bg-gray-100">
    <SideBar />
    <main class="flex-1 overflow-auto">
      <div class="p-6">
        <router-view />
      </div>
    </main>
  </div>
</template>

<style scoped>
main {
  max-height: 100vh;
}
</style>
