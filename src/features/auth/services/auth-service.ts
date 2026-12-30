
import { apiRequest } from "../../../lib/api-client";
import type { AuthUser } from "../types/auth";

const SESSION_KEY = "zaptrack.demo-session";

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") return false;

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.createdAt === "string" &&
    (typeof user.avatarUrl === "string" ||
      user.avatarUrl === null)
  );
}


export function getDemoSession(): AuthUser | null {
  try {
    const stored = localStorage.getItem(SESSION_KEY);

    if (!stored) return null;

    const parsed: unknown = JSON.parse(stored);

    if (!isAuthUser(parsed)) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }

    const normalizedEmail = parsed.email.trim().toLowerCase();

    const migratedUser: AuthUser = {
      ...parsed,
      id: createDemoUserId(normalizedEmail),
      email: normalizedEmail,
    };

    // Migrate the existing session to a stable demo user ID.
    if (
      parsed.id !== migratedUser.id ||
      parsed.email !== normalizedEmail
    ) {
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify(migratedUser)
      );
    }

    return migratedUser;
  } catch (error) {
    console.error("Failed to read demo session:", error);
    return null;
  }
}


function createDemoUserId(email: string): string {
  const normalizedEmail = email.trim().toLowerCase();

  return `demo:${normalizedEmail}`;
}

export function createDemoSession(
  name: string,
  email: string
): AuthUser {
  const normalizedEmail = email.trim().toLowerCase();

  const user: AuthUser = {
    id: createDemoUserId(normalizedEmail),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    avatarUrl: null,
    createdAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify(user)
    );
  } catch (error) {
    console.error("Failed to persist demo session:", error);
    throw new Error("Unable to save your demo session.");
  }

  return user;
}

export function removeDemoSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginApiResponse {
  success: boolean;
  message?: string;
  data?: unknown;
}

export const authApi = {
  login(credentials: LoginCredentials) {
    return apiRequest<LoginApiResponse>(
      "/api/management/users/login",
      {
        method: "POST",
        body: JSON.stringify(credentials),
      }
    );
  },
};

export function registerDemo(
  name: string,
  email: string
): AuthUser {
  return createDemoSession(name, email);
}
