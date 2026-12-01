import api from '../config/api';
import type { UsuarioAutenticado } from '../types/herbario';

export interface CriarUsuarioPayload {
  nome: string;
  email: string;
  senha: string;
  perfil?: string;
}

export type UsuarioComAvatar = UsuarioAutenticado & {
  cpf?: string;
  username?: string;
  unidade?: string;
  avatarUrl?: string;
  ultimoAcesso?: string;
};

type RespostaListaUsuario =
  | UsuarioComAvatar[]
  | { data?: UsuarioComAvatar[]; items?: UsuarioComAvatar[] };

type RespostaUnicaUsuario =
  | UsuarioComAvatar
  | { data?: UsuarioComAvatar; usuario?: UsuarioComAvatar };

const PREFIXO_AVATAR_POR_ID = 'bh_avatar_user_id_';

function extrairLista(raw: RespostaListaUsuario): UsuarioComAvatar[] {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.items)) return raw.items;
  return [];
}

function extrairUsuario(raw: RespostaUnicaUsuario): UsuarioComAvatar {
  if (raw && typeof raw === 'object' && 'data' in raw && raw.data) {
    return raw.data;
  }
  if (raw && typeof raw === 'object' && 'usuario' in raw && raw.usuario) {
    return raw.usuario;
  }
  return raw as UsuarioComAvatar;
}

export function obterChaveAvatarPorId(id?: number | string | null): string | null {
  if (id === undefined || id === null || String(id).trim() === '') {
    return null;
  }
  return `${PREFIXO_AVATAR_POR_ID}${String(id).trim()}`;
}

export function lerAvatarDoUsuario(
  usuario?: { id?: number | string | null; avatarUrl?: string | null } | null,
): string {
  const chave = obterChaveAvatarPorId(usuario?.id);
  if (chave && typeof window !== 'undefined') {
    try {
      const salvo = localStorage.getItem(chave);
      if (salvo !== null) {
        return salvo;
      }
    } catch {
      // ignora erro de acesso ao localStorage
    }
  }
  return usuario?.avatarUrl ?? '';
}

export function salvarAvatarDoUsuario(
  id: number | string | null | undefined,
  avatarUrl: string,
): void {
  const chave = obterChaveAvatarPorId(id);
  if (!chave || typeof window === 'undefined') return;

  try {
    if (avatarUrl) {
      localStorage.setItem(chave, avatarUrl);
    } else {
      localStorage.removeItem(chave);
    }
  } catch {
    // ignora erro de cota do localStorage
  }
}

export function anexarAvatarVinculadoAoId<T extends UsuarioComAvatar>(
  usuario: T | null,
): T | null {
  if (!usuario) return null;
  const avatarUrl = lerAvatarDoUsuario(usuario);
  return {
    ...usuario,
    avatarUrl,
  };
}

export const usuariosService = {
  async me(): Promise<UsuarioComAvatar> {
    const { data } = await api.get<RespostaUnicaUsuario>('/auth/me');
    const usuario = extrairUsuario(data);
    return anexarAvatarVinculadoAoId(usuario) as UsuarioComAvatar;
  },

  async listar(): Promise<UsuarioComAvatar[]> {
    const { data } = await api.get<RespostaListaUsuario>('/usuarios');
    return extrairLista(data).map(
      (item) => anexarAvatarVinculadoAoId(item) as UsuarioComAvatar,
    );
  },

  async buscarPorId(id: number): Promise<UsuarioComAvatar> {
    const { data } = await api.get<RespostaUnicaUsuario>(`/usuarios/${id}`);
    const usuario = extrairUsuario(data);
    return anexarAvatarVinculadoAoId(usuario) as UsuarioComAvatar;
  },

  async criar(payload: CriarUsuarioPayload): Promise<UsuarioComAvatar> {
    const { data } = await api.post<RespostaUnicaUsuario>('/usuarios', payload);
    const usuario = extrairUsuario(data);
    return anexarAvatarVinculadoAoId(usuario) as UsuarioComAvatar;
  },
};

export default usuariosService;