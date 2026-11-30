export type ModuloAtivo =
  | 'dashboard'
  | 'herbario'
  | 'bag'
  | 'documentos'
  | 'pesquisadores'
  | 'fotografias'
  | 'planilhas'
  | 'pesquisa-avancada'
  | 'assistente-ia'
  | 'relatorios'
  | 'configuracoes'
  | 'ajuda';

export interface UsuarioAutenticado {
  id: number;
  nome: string;
  email: string;
  perfil: 'ADMIN' | 'CURADOR' | 'PESQUISADOR' | 'COLABORADOR' | 'CONSULTA' | string;
  ativo?: boolean;
}