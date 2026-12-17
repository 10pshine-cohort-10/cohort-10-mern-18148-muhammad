import { createContext } from 'react';
import type { LoginInput, SignupInput, User } from '../types/auth';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  /** True after the user pressed "Log out": the next login should not return to the old page. */
  loggedOut: boolean;
  login: (values: LoginInput) => Promise<void>;
  signup: (values: SignupInput) => Promise<void>;
  logout: () => Promise<void>;
  /** Merges changes into the user after a profile edit. */
  updateUser: (changes: Partial<User>) => void;
}

// Kept apart from AuthContext.tsx so that file exports only a component (keeps hot reload working).
export const AuthContext = createContext<AuthContextValue | null>(null);
