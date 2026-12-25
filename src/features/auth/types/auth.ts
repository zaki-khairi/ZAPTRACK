
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface LoginFormValues {
  email: string;
  password: string;
}

export interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;

  signIn: (email: string, password: string) => void;

  signUp: (
    name: string,
    email: string,
    password: string
  ) => void;

  signOut: () => void;
}
