import { createContext } from 'react';

// Kept apart from AuthContext.jsx so that file exports only a component (keeps hot reload working).
export const AuthContext = createContext(null);
