<script setup lang="ts">
import { ref, onMounted } from "vue";
import { reportsApi } from "@/services/api";

interface Booking {
  id: number;
  bookingCode: string;
  userName: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  totalPrice: number;
  bookingDate: string;
}

interface RoomUsageSummary {
  roomName: string;
  totalHours: number;
  totalBookings: number;
}

interface MonthlyReport {
  month: string;
  year: number;
  bookings: Booking[];
  summary: RoomUsageSummary[];
}

const selectedYear = ref(new Date().getFullYear());
const selectedMonth = ref(new Date().getMonth() + 1);
const report = ref<MonthlyReport | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

const years = ref<number[]>([]);
const months = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

onMounted(() => {
  const currentYear = new Date().getFullYear();
  for (let i = currentYear - 5; i <= currentYear + 1; i++) {
    years.value.push(i);
  }
});

const generateReport = async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await reportsApi.getMonthlyReport(
      selectedYear.value,
      selectedMonth.value,
    );
    report.value = data;
  } catch (err) {
    error.value = "Failed to generate report. Please try again.";
    console.error("Report generation error:", err);
  } finally {
    loading.value = false;
  }
};

// Fungsi helper untuk memicu download di browser
const triggerFileDownload = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename); // Nama file default
  document.body.appendChild(link);
  link.click();

  // Cleanup
  link.remove();
  window.URL.revokeObjectURL(url);
};

const downloadCSV = async () => {
  try {
    const blob = await reportsApi.exportMonthlyReportCSV(
      selectedYear.value,
      selectedMonth.value,
    );

    // Trigger download
    const filename = `monthly_summary_${selectedYear.value}_${selectedMonth.value}.csv`;
    triggerFileDownload(blob, filename);
  } catch (err) {
    alert("Error exporting CSV");
    console.error("CSV export error:", err);
  }
};

const downloadJSON = async () => {
  try {
    const blob = await reportsApi.exportMonthlyReportJSON(
      selectedYear.value,
      selectedMonth.value,
    );

    // Trigger download
    const filename = `monthly_report_${selectedYear.value}_${selectedMonth.value}.json`;
    triggerFileDownload(blob, filename);
  } catch (err) {
    alert("Error exporting JSON");
    console.error("JSON export error:", err);
  }
};
</script>

<template>
  <div class="p-6">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">Monthly Reports</h1>

    <!-- Report Generation Form -->
    <div class="bg-white rounded-lg shadow-md p-6 mb-6">
      <h2 class="text-xl font-semibold mb-4">Generate Report</h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label for="year" class="block text-sm font-medium text-gray-700 mb-1"
            >Year</label
          >
          <select
            id="year"
            v-model="selectedYear"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option v-for="year in years" :key="year" :value="year">
              {{ year }}
            </option>
          </select>
        </div>
        <div>
          <label
            for="month"
            class="block text-sm font-medium text-gray-700 mb-1"
            >Month</label
          >
          <select
            id="month"
            v-model="selectedMonth"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option
              v-for="month in months"
              :key="month.value"
              :value="month.value"
            >
              {{ month.label }}
            </option>
          </select>
        </div>
        <div class="flex items-end">
          <button
            @click="generateReport"
            :disabled="loading"
            class="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ loading ? "Generating..." : "Generate Report" }}
          </button>
        </div>
      </div>
      <p v-if="error" class="text-red-600 text-sm">{{ error }}</p>
    </div>

    <!-- Report Display -->
    <div v-if="report" class="bg-white rounded-lg shadow-md p-6">
      <div class="flex justify-between items-center mb-6">
        <h2 class="text-xl font-semibold">
          Report for {{ report.month }} {{ report.year }}
        </h2>
        <div class="space-x-2">
          <button
            @click="downloadJSON"
            class="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            Download JSON
          </button>
          <button
            @click="downloadCSV"
            class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Download CSV
          </button>
        </div>
      </div>

      <!-- Summary Section -->
      <div class="mb-6">
        <h3 class="text-lg font-semibold mb-3">Room Usage Summary</h3>
        <div class="overflow-x-auto">
          <table class="min-w-full table-auto">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Room Name
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Total Hours
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Total Bookings
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="item in report.summary" :key="item.roomName">
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ item.roomName }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ item.totalHours.toFixed(2) }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ item.totalBookings }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Bookings Section -->
      <div>
        <h3 class="text-lg font-semibold mb-3">
          Bookings ({{ report.bookings ? report.bookings.length : 0 }})
        </h3>
        <div class="overflow-x-auto">
          <table class="min-w-full table-auto">
            <thead class="bg-gray-50">
              <tr>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Booking Code
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  User
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Room
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Check In
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Check Out
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Status
                </th>
                <th
                  class="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  Total Price
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="booking in report.bookings" :key="booking.id">
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.bookingCode }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.userName }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.roomName }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.checkIn }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.checkOut }}
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  <span
                    :class="{
                      'bg-yellow-100 text-yellow-800':
                        booking.status === 'pending',
                      'bg-blue-100 text-blue-800':
                        booking.status === 'confirmed',
                      'bg-green-100 text-green-800':
                        booking.status === 'completed',
                      'bg-red-100 text-red-800': booking.status === 'cancelled',
                    }"
                    class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full"
                  >
                    {{ booking.status }}
                  </span>
                </td>
                <td class="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                  Rp {{ booking.totalPrice.toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Additional styles if needed */
</style>
