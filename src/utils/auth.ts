// Auth middleware untuk mengecek apakah user sudah login

export function isLoggedIn(): boolean {
  const token = localStorage.getItem("auth_token");
  return !!token;
}

export function getUserRole(): string | null {
  const user = localStorage.getItem("user");
  if (!user) return null;
  try {
    const userData = JSON.parse(user);
    return userData.role || null;
  } catch {
    return null;
  }
}

export function isAdmin(): boolean {
  return getUserRole() === "admin";
}

export function logout() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user");
}
