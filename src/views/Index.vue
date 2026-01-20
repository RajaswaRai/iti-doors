<script setup lang="ts">
import NavBar from "@/components/NavBar.vue";
import { useRouter } from "vue-router";

const router = useRouter();
</script>

<template>
  <NavBar />
  <main>
    <!-- Hero Section -->
    <section class="bg-linear-to-r from-blue-900 to-blue-800 text-white py-24">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h1 class="text-5xl md:text-6xl font-bold mb-6 text-yellow-400">
            ITI Doorz
          </h1>
          <p class="text-xl md:text-2xl text-blue-100 mb-8">
            Solusi Reservasi Ruangan Terpadu untuk Bisnis Anda
          </p>
          <p class="text-lg text-blue-200 mb-10 leading-relaxed">
            Platform manajemen reservasi ruangan yang mudah, efisien, dan
            terpercaya. Kelola booking ruangan, meeting rooms, dan event spaces
            dengan sistem yang terintegrasi penuh.
          </p>
          <button
            @click="router.push('/login')"
            class="bg-yellow-500 hover:bg-yellow-600 text-blue-900 font-bold py-3 px-8 rounded-lg transition duration-300 text-lg"
          >
            Mulai Reservasi
          </button>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-white">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl font-bold text-center text-blue-900 mb-16">
          Mengapa Memilih ITI Doorz?
        </h2>
        <div class="grid md:grid-cols-3 gap-8">
          <!-- Feature 1 -->
          <div
            class="bg-blue-50 p-8 rounded-lg shadow-md hover:shadow-lg transition"
          >
            <div class="text-yellow-500 text-4xl font-bold mb-4">📅</div>
            <h3 class="text-2xl font-bold text-blue-900 mb-4">
              Manajemen Mudah
            </h3>
            <p class="text-gray-700">
              Kelola semua reservasi ruangan dalam satu platform yang intuitif
              dan mudah digunakan.
            </p>
          </div>

          <!-- Feature 2 -->
          <div
            class="bg-blue-50 p-8 rounded-lg shadow-md hover:shadow-lg transition"
          >
            <div class="text-yellow-500 text-4xl font-bold mb-4">⚡</div>
            <h3 class="text-2xl font-bold text-blue-900 mb-4">Sistem Cepat</h3>
            <p class="text-gray-700">
              Teknologi terkini memastikan sistem berjalan cepat, responsif, dan
              stabil 24/7.
            </p>
          </div>

          <!-- Feature 3 -->
          <div
            class="bg-blue-50 p-8 rounded-lg shadow-md hover:shadow-lg transition"
          >
            <div class="text-yellow-500 text-4xl font-bold mb-4">🔒</div>
            <h3 class="text-2xl font-bold text-blue-900 mb-4">
              Aman & Terpercaya
            </h3>
            <p class="text-gray-700">
              Data Anda dilindungi dengan enkripsi tingkat enterprise dan sistem
              keamanan berlapis.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section class="py-20 bg-gray-50">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl font-bold text-center text-blue-900 mb-16">
          Layanan Kami
        </h2>
        <div class="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
          <!-- Service 1 -->
          <div class="flex items-start gap-4">
            <div class="text-yellow-500 text-3xl">🏢</div>
            <div>
              <h3 class="text-xl font-bold text-blue-900 mb-2">
                Reservasi Ruangan Kantor
              </h3>
              <p class="text-gray-700">
                Pesan meeting rooms dan ruang kerja sesuai kebutuhan dengan
                fleksibilitas maksimal.
              </p>
            </div>
          </div>

          <!-- Service 2 -->
          <div class="flex items-start gap-4">
            <div class="text-yellow-500 text-3xl">🎉</div>
            <div>
              <h3 class="text-xl font-bold text-blue-900 mb-2">
                Manajemen Event
              </h3>
              <p class="text-gray-700">
                Atur acara dan event spaces dengan sistem booking yang
                terstruktur dan profesional.
              </p>
            </div>
          </div>

          <!-- Service 3 -->
          <div class="flex items-start gap-4">
            <div class="text-yellow-500 text-3xl">👥</div>
            <div>
              <h3 class="text-xl font-bold text-blue-900 mb-2">
                Multi-User Management
              </h3>
              <p class="text-gray-700">
                Kelola pengguna, hak akses, dan laporan dengan dashboard admin
                yang komprehensif.
              </p>
            </div>
          </div>

          <!-- Service 4 -->
          <div class="flex items-start gap-4">
            <div class="text-yellow-500 text-3xl">📊</div>
            <div>
              <h3 class="text-xl font-bold text-blue-900 mb-2">
                Laporan & Analytics
              </h3>
              <p class="text-gray-700">
                Dapatkan insights mendalam tentang penggunaan ruangan dan tren
                reservasi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-blue-900 text-white py-16">
      <div class="container mx-auto px-4 text-center">
        <h2 class="text-4xl font-bold mb-6">Siap Memulai?</h2>
        <p class="text-xl text-blue-100 mb-8">
          Daftarkan akun Anda sekarang dan nikmati kemudahan reservasi ruangan.
        </p>
        <button
          @click="router.push('/login')"
          class="bg-yellow-500 hover:bg-yellow-600 text-blue-900 font-bold py-3 px-8 rounded-lg transition duration-300 text-lg"
        >
          Login / Daftar
        </button>
      </div>
    </section>
  </main>
</template>

<style scoped>
/* Add smooth transitions */
* {
  transition: all 0.3s ease;
}
</style>
