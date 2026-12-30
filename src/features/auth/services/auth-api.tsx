
import { apiRequest } from "../../../lib/api-client";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  createdAt: string;
}

export interface LoginApiResponse {
  success: boolean;
  message?: string;
  data?: {
    user: AuthUser;
  };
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
