
import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthContextValue,
  AuthUser,
} from "../../features/auth/types/auth";

import {
  getDemoSession,
  loginDemo,
  registerDemo,
  removeDemoSession,
} from "../../features/auth/services/auth-service";

export const AuthContext = createContext<
  AuthContextValue | undefined
>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(
    () => getDemoSession()
  );

  const signIn = useCallback(
    (email: string, password: string) => {
      if (!email.trim() || password.length < 8) {
        throw new Error("Invalid login information.");
      }

      const authenticatedUser = loginDemo(email);

      setUser(authenticatedUser);
    },
    []
  );

  const signUp = useCallback(
    (name: string, email: string, password: string) => {
      if (
        !name.trim() ||
        !email.trim() ||
        password.length < 8
      ) {
        throw new Error("Invalid registration information.");
      }

      const registeredUser = registerDemo(name, email);

      setUser(registeredUser);
    },
    []
  );

  const signOut = useCallback(() => {
    removeDemoSession();
    setUser(null);
  }, []);

  const contextValue = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      signIn,
      signUp,
      signOut,
    }),
    [user, signIn, signUp, signOut]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
