import api from '../config/api';
import type { UsuarioAutenticado } from '../types/herbario';

export interface CriarUsuarioPayload {
  nome: string;
  email: string;
  senha: string;
  perfil?: string;
}

export const usuariosService = {
  async me(): Promise<UsuarioAutenticado> {
    const { data } = await api.get<UsuarioAutenticado>('/auth/me');
    return data;
  },

  async listar(): Promise<UsuarioAutenticado[]> {
    const { data } = await api.get<UsuarioAutenticado[]>('/usuarios');
    return data;
  },

  async buscarPorId(id: number): Promise<UsuarioAutenticado> {
    const { data } = await api.get<UsuarioAutenticado>(`/usuarios/${id}`);
    return data;
  },

  async criar(payload: CriarUsuarioPayload): Promise<UsuarioAutenticado> {
    const { data } = await api.post<UsuarioAutenticado>('/usuarios', payload);
    return data;
  },
};

export default usuariosService;