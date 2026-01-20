<script setup lang="ts">
import { ref, computed } from "vue";
import type { Booking, Room } from "@/services/api";

interface Props {
  bookings: Booking[];
  rooms: Room[];
  selectedRoom?: string;
}

const props = withDefaults(defineProps<Props>(), {
  selectedRoom: "",
});

const currentDate = ref(new Date()); // Start with current date

const monthYear = computed(() => {
  return currentDate.value.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
});

const firstDayOfMonth = computed(() => {
  return new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth(),
    1,
  );
});

const lastDayOfMonth = computed(() => {
  return new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + 1,
    0,
  );
});

const daysInMonth = computed(() => {
  return lastDayOfMonth.value.getDate();
});

const startingDayOfWeek = computed(() => {
  return firstDayOfMonth.value.getDay();
});

const calendarDays = computed(() => {
  const days = [];

  // Empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek.value; i++) {
    days.push(null);
  }

  // Days of the month
  for (let i = 1; i <= daysInMonth.value; i++) {
    days.push(i);
  }

  return days;
});

const monthlyBookings = computed(() => {
  const year = currentDate.value.getFullYear();
  const month = currentDate.value.getMonth() + 1;
  return props.bookings.filter((booking) => {
    const checkInDate = new Date(booking.checkIn);
    return (
      checkInDate.getFullYear() === year && checkInDate.getMonth() + 1 === month
    );
  });
});

const getBookingsForDate = (day: number | null) => {
  if (!day) return [];

  const targetDate = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth(),
    day,
  );
  const targetDateStr = `${targetDate.getFullYear()}-${(targetDate.getMonth() + 1).toString().padStart(2, "0")}-${targetDate.getDate().toString().padStart(2, "0")}`;

  console.log(`Checking bookings for date: ${targetDateStr}`);
  console.log(`Total bookings received: ${props.bookings.length}`);
  console.log("Bookings:", props.bookings);

  let filtered = props.bookings.filter((booking) => {
    const checkInDate = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);

    // Extract date part from checkIn and checkOut for comparison (format: "YYYY-MM-DD HH:MM:SS")
    const checkInDateStr = booking.checkIn.split(" ")[0] || "";
    const checkOutDateStr = booking.checkOut.split(" ")[0] || "";

    console.log(
      `Booking ${booking.id}: checkIn=${checkInDateStr}, checkOut=${checkOutDateStr}, target=${targetDateStr}`,
    );

    // Check if target date overlaps with booking period
    // A booking is on this day if:
    // - checkIn date <= target date AND checkOut date >= target date
    const matches =
      checkInDateStr <= targetDateStr && checkOutDateStr >= targetDateStr;
    console.log(`Matches: ${matches}`);
    return matches;
  });

  // Filter by selected room if provided
  if (props.selectedRoom) {
    filtered = filtered.filter((b) => b.roomName === props.selectedRoom);
  }

  console.log(`Filtered bookings for day ${day}: ${filtered.length}`);
  return filtered;
};

const getBookingColor = (status: string) => {
  switch (status) {
    case "confirmed":
      return "bg-green-100 border-green-400";
    case "pending":
      return "bg-yellow-100 border-yellow-400";
    case "completed":
      return "bg-blue-100 border-blue-400";
    case "cancelled":
      return "bg-red-100 border-red-400";
    default:
      return "bg-gray-100 border-gray-400";
  }
};

const previousMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() - 1,
  );
};

const nextMonth = () => {
  currentDate.value = new Date(
    currentDate.value.getFullYear(),
    currentDate.value.getMonth() + 1,
  );
};

const goToToday = () => {
  currentDate.value = new Date();
};
</script>

<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-blue-900">
        {{ monthYear }}
      </h2>
      <div class="space-x-2">
        <button
          @click="previousMonth"
          class="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
        >
          ← Previous
        </button>
        <button
          @click="goToToday"
          class="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Today
        </button>
        <button
          @click="nextMonth"
          class="px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
        >
          Next →
        </button>
      </div>
    </div>

    <!-- Legend -->
    <div class="flex flex-wrap gap-4 mb-6 text-sm">
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 bg-green-400 border border-green-600"></div>
        <span>Confirmed</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 bg-yellow-400 border border-yellow-600"></div>
        <span>Pending</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 bg-blue-400 border border-blue-600"></div>
        <span>Completed</span>
      </div>
      <div class="flex items-center gap-2">
        <div class="w-3 h-3 bg-red-400 border border-red-600"></div>
        <span>Cancelled</span>
      </div>
    </div>

    <!-- Calendar -->
    <div class="border rounded-lg overflow-hidden">
      <!-- Day headers -->
      <div class="grid grid-cols-7 bg-blue-900 text-white">
        <div class="p-3 text-center font-semibold">Sun</div>
        <div class="p-3 text-center font-semibold">Mon</div>
        <div class="p-3 text-center font-semibold">Tue</div>
        <div class="p-3 text-center font-semibold">Wed</div>
        <div class="p-3 text-center font-semibold">Thu</div>
        <div class="p-3 text-center font-semibold">Fri</div>
        <div class="p-3 text-center font-semibold">Sat</div>
      </div>

      <!-- Calendar days -->
      <div class="grid grid-cols-7 gap-px bg-gray-200">
        <div
          v-for="(day, index) in calendarDays"
          :key="index"
          class="min-h-32 bg-white p-2"
        >
          <!-- Day number -->
          <div v-if="day" class="font-semibold text-gray-800 mb-1">
            {{ day }}
          </div>

          <!-- Bookings for this day -->
          <div v-if="day" class="space-y-1">
            <div
              v-for="booking in getBookingsForDate(day)"
              :key="booking.id"
              :class="[
                'text-xs p-1 rounded border-l-2 cursor-pointer hover:shadow-sm transition',
                getBookingColor(booking.status),
              ]"
              :title="`${booking.roomName} - ${booking.userName}`"
            >
              <div class="font-semibold truncate">{{ booking.roomName }}</div>
              <div class="text-gray-700 truncate">{{ booking.userName }}</div>
            </div>

            <!-- Empty state -->
            <div
              v-if="getBookingsForDate(day).length === 0"
              class="text-xs text-gray-400 py-1"
            >
              Available
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Summary -->
    <div class="mt-6 p-4 bg-gray-50 rounded-lg">
      <h3 class="font-semibold text-gray-800 mb-3">Monthly Summary</h3>
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div>
          <p class="text-sm text-gray-600">Total Bookings</p>
          <p class="text-2xl font-bold text-blue-900">
            {{ monthlyBookings.length }}
          </p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Confirmed</p>
          <p class="text-2xl font-bold text-green-600">
            {{ monthlyBookings.filter((b) => b.status === "confirmed").length }}
          </p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Pending</p>
          <p class="text-2xl font-bold text-yellow-600">
            {{ monthlyBookings.filter((b) => b.status === "pending").length }}
          </p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Completed</p>
          <p class="text-2xl font-bold text-blue-600">
            {{ monthlyBookings.filter((b) => b.status === "completed").length }}
          </p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Cancelled</p>
          <p class="text-2xl font-bold text-red-600">
            {{ monthlyBookings.filter((b) => b.status === "cancelled").length }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
