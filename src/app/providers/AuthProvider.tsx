
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthContextValue,
  AuthUser,
} from "../../features/auth/types/auth";

import { queryClient } from "../../lib/query-client";

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);

  const isInitializing = false;

  const setAuthenticatedUser = useCallback(
    (authenticatedUser: AuthUser) => {
      setUser(authenticatedUser);
    },
    []
  );

  const signOut = useCallback(() => {
    setUser(null);

    queryClient.clear();
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      signOut();
    }

    window.addEventListener(
      "zaptrack:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "zaptrack:unauthorized",
        handleUnauthorized
      );
    };
  }, [signOut]);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      setAuthenticatedUser,
      signOut,
    }),
    [
      user,
      isInitializing,
      setAuthenticatedUser,
      signOut,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
