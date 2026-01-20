// API service for communicating with Go backend

const API_BASE_URL = "http://localhost:8080/api";

// Helper function untuk get token dari localStorage
function getAuthToken(): string | null {
  return localStorage.getItem("auth_token");
}

// Helper function untuk create headers dengan token
function getHeadersWithAuth(
  headers: Record<string, string> = {},
): Record<string, string> {
  const token = getAuthToken();
  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...headers,
  };

  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  return defaultHeaders;
}

export interface ApiResponse<T> {
  status: boolean;
  message?: string;
  data?: T;
  file?: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  password?: string;
  role: "admin" | "dosen" | "user";
  status: "pending" | "active" | "inactive";
  joinDate: string;
}

export interface Room {
  id: number;
  roomName: string;
  type: string;
  capacity: number;
  pricePerDay: number;
  status: "available" | "maintenance";
  amenities: string;
  description: string;
  createdDate: string;
}

export interface Booking {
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

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  status: boolean;
  message: string;
  data?: {
    token: string;
    user: User;
  };
}

export interface DashboardStats {
  totalUsers: number;
  totalRooms: number;
  totalBookings: number;
  activeBookings: number;
  maintenanceRooms: number;
}

export interface DashboardData {
  stats: DashboardStats;
  recentBookings: Booking[];
  recentUsers: User[];
  roomStatus: Room[];
}

// Users API
export const usersApi = {
  getAll: async (): Promise<User[]> => {
    const response = await fetch(`${API_BASE_URL}/users`);
    const data: ApiResponse<User[]> = await response.json();
    return data.data || [];
  },

  getById: async (id: number): Promise<User | null> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`);
    const data: ApiResponse<User> = await response.json();
    return data.data || null;
  },

  create: async (user: Omit<User, "id">): Promise<User | null> => {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: "POST",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(user),
    });
    const data: ApiResponse<User> = await response.json();
    return data.data || null;
  },

  update: async (id: number, user: Partial<User>): Promise<User | null> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "PUT",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(user),
    });
    const data: ApiResponse<User> = await response.json();
    return data.data || null;
  },

  delete: async (id: number): Promise<boolean> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "DELETE",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<null> = await response.json();
    if (!data.status) {
      throw new Error(data.message || "Failed to delete user");
    }
    return data.status;
  },

  approve: async (id: number): Promise<User | null> => {
    const response = await fetch(`${API_BASE_URL}/users/${id}/approve`, {
      method: "PATCH",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<User> = await response.json();
    return data.data || null;
  },
};

// Rooms API
export const roomsApi = {
  getAll: async (): Promise<Room[]> => {
    const response = await fetch(`${API_BASE_URL}/rooms`);
    const data: ApiResponse<Room[]> = await response.json();
    return data.data || [];
  },

  getById: async (id: number): Promise<Room | null> => {
    const response = await fetch(`${API_BASE_URL}/rooms/${id}`);
    const data: ApiResponse<Room> = await response.json();
    return data.data || null;
  },

  create: async (room: Omit<Room, "id">): Promise<Room | null> => {
    const response = await fetch(`${API_BASE_URL}/rooms`, {
      method: "POST",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(room),
    });
    const data: ApiResponse<Room> = await response.json();
    return data.data || null;
  },

  update: async (id: number, room: Partial<Room>): Promise<Room | null> => {
    const response = await fetch(`${API_BASE_URL}/rooms/${id}`, {
      method: "PUT",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(room),
    });
    const data: ApiResponse<Room> = await response.json();
    return data.data || null;
  },

  delete: async (id: number): Promise<boolean> => {
    const response = await fetch(`${API_BASE_URL}/rooms/${id}`, {
      method: "DELETE",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<null> = await response.json();
    if (!data.status) {
      throw new Error(data.message || "Failed to delete room");
    }
    return data.status;
  },
};

// Bookings API
export const bookingsApi = {
  getAll: async (): Promise<Booking[]> => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<Booking[]> = await response.json();
    return data.data || [];
  },

  getById: async (id: number): Promise<Booking | null> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<Booking> = await response.json();
    return data.data || null;
  },

  create: async (booking: Omit<Booking, "id">): Promise<Booking | null> => {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: "POST",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(booking),
    });
    const data: ApiResponse<Booking> = await response.json();
    return data.data || null;
  },

  update: async (
    id: number,
    booking: Partial<Booking>,
  ): Promise<Booking | null> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: "PUT",
      headers: getHeadersWithAuth(),
      body: JSON.stringify(booking),
    });
    const data: ApiResponse<Booking> = await response.json();
    return data.data || null;
  },

  approve: async (id: number): Promise<Booking | null> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}/approve`, {
      method: "PATCH",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<Booking> = await response.json();
    return data.data || null;
  },

  reject: async (id: number): Promise<Booking | null> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}/reject`, {
      method: "PATCH",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<Booking> = await response.json();
    return data.data || null;
  },

  delete: async (id: number): Promise<boolean> => {
    const response = await fetch(`${API_BASE_URL}/bookings/${id}`, {
      method: "DELETE",
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<null> = await response.json();
    if (!data.status) {
      throw new Error(data.message || "Failed to delete booking");
    }
    return data.status;
  },
};

// Reports API
export const reportsApi = {
  getMonthlyReport: async (year: number, month: number) => {
    const response = await fetch(
      `${API_BASE_URL}/reports/monthly?year=${year}&month=${month}`,
      {
        headers: getHeadersWithAuth(),
      },
    );
    const data: ApiResponse<any> = await response.json();
    return data.data || null;
  },

  exportMonthlyReportJSON: async (
    year: number,
    month: number,
  ): Promise<Blob> => {
    const response = await fetch(
      `${API_BASE_URL}/reports/monthly/export/json?year=${year}&month=${month}`,
      {
        headers: getHeadersWithAuth(),
      },
    );

    if (!response.ok) {
      throw new Error("Gagal mendownload JSON");
    }

    // Kembalikan blob(), bukan json()
    return await response.blob();
  },

  exportMonthlyReportCSV: async (
    year: number,
    month: number,
  ): Promise<Blob> => {
    const response = await fetch(
      `${API_BASE_URL}/reports/monthly/export/csv?year=${year}&month=${month}`,
      {
        headers: getHeadersWithAuth(),
      },
    );

    if (!response.ok) {
      throw new Error("Gagal mendownload CSV");
    }

    // Kembalikan blob(), bukan json()
    return await response.blob();
  },
};

// Dashboard API
export const dashboardApi = {
  getData: async (): Promise<DashboardData> => {
    const response = await fetch(`${API_BASE_URL}/dashboard`, {
      headers: getHeadersWithAuth(),
    });
    const data: ApiResponse<DashboardData> = await response.json();
    return (
      data.data || {
        stats: {
          totalUsers: 0,
          totalRooms: 0,
          totalBookings: 0,
          activeBookings: 0,
          maintenanceRooms: 0,
        },
        recentBookings: [],
        recentUsers: [],
        roomStatus: [],
      }
    );
  },
};

// Auth API
export const authApi = {
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    return await response.json();
  },

  register: async (
    username: string,
    fullname: string,
    email: string,
    password: string,
  ): Promise<LoginResponse> => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, fullname, email, password }),
    });
    return await response.json();
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: getHeadersWithAuth(),
    });
    return await response.json();
  },
};
