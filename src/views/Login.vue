<script setup lang="ts">
import NavBar from "@/components/NavBar.vue";
import Required from "@/components/Required.vue";
import router from "@/plugins/router";
import { ref } from "vue";
import { authApi } from "@/services/api";

const TRANSITION_DURATION = 500;
const isRegister = ref(false);
const isLoading = ref(false);
const errorMessage = ref("");

const registerFields = ref<
  { name: string; label: string; type: string; required?: boolean }[]
>([
  { name: "username", label: "Username", type: "text", required: true },
  { name: "fullname", label: "Full Name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password", type: "password", required: true },
]);
const registerFormData = ref({
  username: "",
  fullname: "",
  email: "",
  password: "",
});
const register = async (e: Event) => {
  e.preventDefault();
  errorMessage.value = "";
  isLoading.value = true;

  try {
    const response = await authApi.register(
      registerFormData.value.username,
      registerFormData.value.fullname,
      registerFormData.value.email,
      registerFormData.value.password,
    );

    console.log("Register response:", response);

    if (response.status && response.data?.token) {
      // Store token in localStorage
      localStorage.setItem("auth_token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      console.log("Registration successful:", response.data.user);
      console.log("Stored user:", localStorage.getItem("user"));

      // Wait a moment for state to update
      await new Promise((resolve) => setTimeout(resolve, 100));

      router.push("/admin/bookings");
    } else {
      errorMessage.value = response.message || "Registration failed";
    }
  } catch (error) {
    errorMessage.value = "Registration error. Please try again.";
    console.error("Registration error:", error);
  } finally {
    isLoading.value = false;
  }
};

const loginFields = ref<
  { name: string; label: string; type: string; required?: boolean }[]
>([
  { name: "username", label: "Username", type: "text", required: true },
  { name: "password", label: "Password", type: "password", required: true },
]);
const loginFormData = ref({
  username: "",
  password: "",
});
const login = async (e: Event) => {
  e.preventDefault();

  errorMessage.value = "";
  isLoading.value = true;

  try {
    const response = await authApi.login(
      loginFormData.value.username,
      loginFormData.value.password,
    );

    if (response.status && response.data?.token) {
      // Store token in localStorage
      localStorage.setItem("auth_token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      console.log("Login successful:", response.data.user);

      // Wait a moment for state to update
      await new Promise((resolve) => setTimeout(resolve, 100));

      router.push("/admin/bookings");
    } else {
      errorMessage.value = response.message || "Login failed";
    }
  } catch (error) {
    errorMessage.value = "Login error. Please try again.";
    console.error("Login error:", error);
  } finally {
    isLoading.value = false;
  }
};

const toggleRegister = () => {
  isRegister.value = true;
  setTimeout(() => {
    loginFormData.value = {
      username: "",
      password: "",
    };
  }, TRANSITION_DURATION);
};

const toggleLogin = () => {
  isRegister.value = false;
  setTimeout(() => {
    registerFormData.value = {
      username: "",
      fullname: "",
      email: "",
      password: "",
    };
  }, TRANSITION_DURATION);
};
</script>

<template>
  <NavBar />
  <main class="min-h-[91vh] flex items-center justify-center px-4">
    <div
      class="border-2 border-gray-300 rounded-md w-80 md:w-2xl mx-auto flex relative overflow-hidden"
    >
      <!-- Slide Background -->
      <div
        id="slide"
        :class="[
          'bg-blue-900 p-5 flex items-center justify-center w-1/2 absolute h-full z-20',
          isRegister ? 'left-1/2' : 'left-0',
        ]"
        :style="{ transition: `left ${TRANSITION_DURATION}ms ease-in-out` }"
      >
        <h1 class="text-yellow-500 text-3xl font-bold">ITI Doorz</h1>
      </div>

      <!-- Register Form -->
      <div class="p-5 flex-1 relative z-10">
        <div>
          <h1 class="text-center font-bold text-2xl text-yellow-500 mb-5">
            Register
          </h1>
        </div>
        <form @submit="register">
          <div
            v-if="errorMessage"
            class="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm"
          >
            {{ errorMessage }}
          </div>
          <div class="mb-7">
            <div class="mb-2" v-for="field in registerFields" :key="field.name">
              <label :for="field.name"
                >{{ field.label }}<Required v-if="field.required"
              /></label>
              <input
                class="border-2 rounded-md border-gray-300 block w-full mt-2 p-2"
                :type="field.type"
                :name="field.name"
                :id="field.name"
                v-model="
                  registerFormData[field.name as keyof typeof registerFormData]
                "
              />
            </div>
          </div>
          <button
            class="px-3 py-2 bg-blue-900 rounded-md text-white w-full disabled:opacity-50"
            :disabled="isLoading"
            type="submit"
          >
            {{ isLoading ? "Registering..." : "Register" }}
          </button>
          <button
            type="button"
            @click="toggleLogin"
            class="text-blue-900 text-xs underline mt-2 block text-center w-full"
          >
            Already have an account? Login
          </button>
        </form>
      </div>

      <!-- Login Form -->
      <div class="p-5 flex-1 relative z-10">
        <div>
          <h1 class="text-center font-bold text-2xl text-yellow-500 mb-5">
            Login
          </h1>
        </div>
        <form @submit="login">
          <div
            v-if="errorMessage"
            class="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm"
          >
            {{ errorMessage }}
          </div>
          <div class="mb-7">
            <div class="mb-2" v-for="field in loginFields" :key="field.name">
              <label :for="field.name"
                >{{ field.label }}<Required v-if="field.required"
              /></label>
              <input
                class="border-2 rounded-md border-gray-300 block w-full mt-2 p-2"
                :type="field.type"
                :name="field.name"
                :id="field.name"
                v-model="
                  loginFormData[field.name as keyof typeof loginFormData]
                "
              />
            </div>
          </div>
          <button
            class="px-3 py-2 bg-blue-900 rounded-md text-white w-full disabled:opacity-50"
            :disabled="isLoading"
            type="submit"
          >
            {{ isLoading ? "Logging in..." : "Login" }}
          </button>
          <button
            type="button"
            @click="toggleRegister"
            class="text-blue-900 text-xs underline mt-2 block text-center w-full"
          >
            Don't have an account? Register
          </button>
        </form>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Smooth transitions */
.transition-all {
  transition: all 0.5s ease-in-out;
}
</style>
