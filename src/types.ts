export type Page = 
  | 'dashboard' 
  | 'indicadores' 
  | 'kanban' 
  | 'obras' 
  | 'empresas' 
  | 'colaboradores' 
  | 'funcoes' 
  | 'almoxarifado' 
  | 'maquinas' 
  | 'equipamentos' 
  | 'ferramentas' 
  | 'cdc' 
  | 'rdo'
  | 'rdorelatorio'
  | 'rdo-entry'
  | 'rdo-mensal'
  | 'planejamento'
  | 'compras'
  | 'fornecedores'
  | 'fluxo-caixa'
  | 'treinamentos'
  | 'perfil'
  | 'usuarios'
  | 'logs'
  | 'manutencao-preventiva'
  | 'manutencao-corretiva'
  | 'documentos-projetos'
  | 'documentos-contratos'
  | 'clima'
  | 'notificacoes';

export interface Obra {
  id: string;
  codigo: string; // CNO
  nome: string;
  foto?: string;
  status: 'Em Execução' | 'Planejada' | 'Concluída' | 'Paralisada';
  cep?: string;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  complemento?: string;
  cidade: string;
  estado?: string;
  pais?: string;
  metragem?: string;
  telefone?: string;
  progresso: number;
  responsavel: string;
  area?: string;
  tel1?: string;
  tel2?: string;
  cno?: string;
  cnoDoc?: string;
  alvaraProjeto?: string;
  alvaraProjetoDoc?: string;
  artProjeto?: string;
  artProjetoDoc?: string;
  alvaraExecucao?: string;
  alvaraExecucaoDoc?: string;
  artExecucao?: string;
  artExecucaoDoc?: string;
  responsaveisProjeto?: { nome: string; cpf: string; crea: string; vinculo: string; documento?: string }[];
  responsaveisExecucao?: { nome: string; cpf: string; crea: string; vinculo: string; documento?: string }[];
  dataInicio?: string;
  previsaoEncerramento?: string;
  empresasVinculadas?: string[];
  funcionariosVinculados?: string[];
  etapa?: string;
  dias?: number;
  situacao?: 'EM DIA' | 'EM ATRASO';
  planningBaseId?: string;
  createdAt: string;
}

export interface Empresa {
  id: string;
  razao: string;
  fantasia: string;
  cnpj: string;
  ramo: string;
  responsavel: string;
  dataContratacao?: string;
  numeroContrato?: string;
  email?: string;
  // Endereço
  cep?: string;
  logradouro?: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  estado?: string;
  pais?: string;
  // Contato
  tel1?: string;
  tel2?: string;
  emailConfirmar?: string;
  // Status & Score
  ativo: boolean;
  score: number;
  colaboradores: string[];
  createdAt: string;
}

export interface Colaborador {
  id: string;
  codigo: string;
  nome: string;
  cpf?: string;
  telefone?: string;
  dataNascimento?: string;
  avatar?: string;
  cargo: string;
  status: 'Ativo' | 'Inativo' | 'Afastado' | 'Férias';
  empresa: string;
  createdAt: string;
}

export interface Funcao {
  id: string;
  funcao: string;
  nivel: 'Estratégico' | 'Tático' | 'Técnico' | 'Operacional' | 'Auxiliar';
  setor: string;
  subsetor?: string;
  epis: string[];
  helmetColor?: string;
  helmetName?: string;
  createdAt: string;
}

export interface ItemAlmoxarifado {
  id: string;
  codigo: string;
  nome: string;
  categoria: string;
  unidade: string;
  quantidade: number;
  minimo: number;
  status: 'Disponível' | 'Crítico' | 'Esgotado';
  obra?: string;
  createdAt: string;
}

export interface Ativo {
  id: string;
  codigo: string;
  nome: string;
  marca: string;
  modelo: string;
  placa?: string;
  chassi?: string;
  status: 'Disponível' | 'Em Uso' | 'Manutenção' | 'Inativo';
  obra?: string;
  responsavel?: string;
  createdAt: string;
}

export interface CDC {
  id: string;
  codigo: string;
  nome: string;
  tipo: 'Receita' | 'Despesa';
  categoria: string;
  orcado: number;
  realizado: number;
  createdAt: string;
}
