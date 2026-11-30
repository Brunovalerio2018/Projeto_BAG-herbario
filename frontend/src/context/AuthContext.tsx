import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { api } from '../config/api';

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  email: string;
  perfil: 'ADMIN' | 'PESQUISADOR' | 'CURADOR' | string;
}

export interface LoginCredentials {
  email: string;
  senha: string;
}

interface LoginResponse {
  accessToken?: string;
  access_token?: string;
  token?: string;
  usuario?: UsuarioAutenticado;
  user?: UsuarioAutenticado;
}

interface AuthContextValue {
  user: UsuarioAutenticado | null;
  token: string | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const TOKEN_STORAGE_KEY = 'bag_herbario_token';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UsuarioAutenticado | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY),
  );
  const [loading, setLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      setToken(null);
      setUser(null);
      setLoading(false);
      return;
    }

    setToken(savedToken);
    try {
      const { data } = await api.get<UsuarioAutenticado>('/auth/me');
      setUser(data);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async ({ email, senha }: LoginCredentials) => {
    const { data } = await api.post<LoginResponse>('/auth/login', {
      email: email.trim().toLowerCase(),
      senha,
    });

    const receivedToken = data.accessToken ?? data.access_token ?? data.token;
    if (!receivedToken) {
      throw new Error('Token JWT não retornado pela API.');
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, receivedToken);
    setToken(receivedToken);

    const usuarioRetornado = data.usuario ?? data.user;
    if (usuarioRetornado) {
      setUser(usuarioRetornado);
      return;
    }

    const { data: meData } = await api.get<UsuarioAutenticado>('/auth/me');
    setUser(meData);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      loading,
      login,
      logout,
      refreshUser,
    }),
    [user, token, loading, login, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser utilizado dentro de um AuthProvider.');
  }
  return context;
}

export default AuthContext;