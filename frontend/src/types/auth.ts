/** The logged-in user, as the API sends it. */
export interface User {
  id: number;
  name: string;
  email: string;
  // The API may answer in snake_case or camelCase, so the screens read both.
  created_at?: string;
  createdAt?: string;
}

/** What login and signup return. */
export interface AuthSession {
  user: User;
  accessToken: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}
