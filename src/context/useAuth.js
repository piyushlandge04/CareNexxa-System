import { createContext, useContext } from 'react';

export const AuthContext = createContext({
  claims: null,
  user: null,
  profile: null,
  loading: false,
  isAuthenticated: false,
  refreshProfile: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);
