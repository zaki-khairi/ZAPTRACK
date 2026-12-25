
import type { AuthUser } from "../types/auth";

const SESSION_KEY = "zaptrack.demo-session";

function createUserName(email: string): string {
  const username = email.split("@")[0];

  return username
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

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

    return parsed;
  } catch (error) {
    console.error("Failed to read demo session:", error);
    return null;
  }
}

export function createDemoSession(
  name: string,
  email: string
): AuthUser {
  const user: AuthUser = {
    id: crypto.randomUUID(),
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

export function loginDemo(email: string): AuthUser {
  return createDemoSession(
    createUserName(email),
    email
  );
}

export function registerDemo(
  name: string,
  email: string
): AuthUser {
  return createDemoSession(name, email);
}
