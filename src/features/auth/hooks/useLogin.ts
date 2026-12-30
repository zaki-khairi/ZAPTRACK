
import { useMutation } from "@tanstack/react-query";

import { authApi } from "../services/auth-api";

import type {
  LoginCredentials,
} from "../services/auth-api";

export function useLogin() {
  return useMutation({
    mutationKey: ["auth", "login"],

    mutationFn: (credentials: LoginCredentials) =>
      authApi.login(credentials),

    retry: false,
  });
}
