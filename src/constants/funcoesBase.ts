export interface FuncaoBase {
  funcao: string;
  funcaoFeminino?: string;
  nivel: string;
  setor: string;
  subsetor: string;
  alocado: string;
}

export const FUNCOES_BASE: FuncaoBase[] = [
  { funcao:'Diretor Administrativo',             nivel:'Direção',    setor:'Diretoria Administrativa', subsetor:'Gestão Estratégica',      alocado:'Matriz'          },
  { funcao:'Estagiário Administrativo',          nivel:'Direção',    setor:'Diretoria Administrativa', subsetor:'Gestão Estratégica',      alocado:'Matriz'          },
  { funcao:'Diretor de Engenharia',              nivel:'Direção',    setor:'Diretoria de Engenharia',  subsetor:'Gestão Estratégica',      alocado:'Matriz'          },
  { funcao:'Estagiário de Engenharia',           nivel:'Direção',    setor:'Diretoria de Engenharia',  subsetor:'Gestão Estratégica',      alocado:'Matriz'          },
  { funcao:'Administrador',                      nivel:'Gestão',     setor:'Administrativo',           subsetor:'Administração Geral',     alocado:'Matriz'          },
  { funcao:'Assistente Administrativo',          nivel:'Técnica',    setor:'Administrativo',           subsetor:'Administração Geral',     alocado:'Matriz'          },
  { funcao:'Auxiliar Administrativo',            nivel:'Operacional',setor:'Administrativo',           subsetor:'Administração Geral',     alocado:'Matriz'          },
  { funcao:'Contador',                           nivel:'Gestão',     setor:'Administrativo',           subsetor:'Contabilidade',           alocado:'Matriz'          },
  { funcao:'Auxiliar de Contabilidade',          nivel:'Técnica',    setor:'Administrativo',           subsetor:'Contabilidade',           alocado:'Matriz'          },
  { funcao:'Estagiário Contábil',                nivel:'Técnica',    setor:'Administrativo',           subsetor:'Contabilidade',           alocado:'Matriz'          },
  { funcao:'Supervisor Financeiro',              nivel:'Gestão',     setor:'Administrativo',           subsetor:'Financeiro',              alocado:'Matriz'          },
  { funcao:'Auxiliar Financeiro',                nivel:'Técnica',    setor:'Administrativo',           subsetor:'Financeiro',              alocado:'Matriz'          },
  { funcao:'Analista de Faturamento',            nivel:'Técnica',    setor:'Administrativo',           subsetor:'Faturamento',             alocado:'Matriz'          },
  { funcao:'Auxiliar de Faturamento',            nivel:'Operacional',setor:'Administrativo',           subsetor:'Faturamento',             alocado:'Matriz'          },
  { funcao:'Supervisor de Compras',              nivel:'Gestão',     setor:'Administrativo',           subsetor:'Compras',                 alocado:'Matriz'          },
  { funcao:'Comprador',                          nivel:'Técnica',    setor:'Administrativo',           subsetor:'Compras',                 alocado:'Matriz'          },
  { funcao:'Auxiliar de Compras',                nivel:'Operacional',setor:'Administrativo',           subsetor:'Compras',                 alocado:'Matriz'          },
  { funcao:'Gerente de RH',                      nivel:'Gestão',     setor:'Administrativo',           subsetor:'Recursos Humanos',        alocado:'Matriz'          },
  { funcao:'Analista de RH',                     nivel:'Técnica',    setor:'Administrativo',           subsetor:'Recursos Humanos',        alocado:'Matriz'          },
  { funcao:'Auxiliar de RH',                     nivel:'Operacional',setor:'Administrativo',           subsetor:'Recursos Humanos',        alocado:'Matriz'          },
  { funcao:'Estagiário de RH',                   nivel:'Operacional',setor:'Administrativo',           subsetor:'Recursos Humanos',        alocado:'Matriz'          },
  { funcao:'Assistente Social',                  nivel:'Técnica',    setor:'Administrativo',           subsetor:'Recursos Humanos',        alocado:'Matriz'          },
  { funcao:'Analista de DP',                     nivel:'Gestão',     setor:'Administrativo',           subsetor:'Departamento Pessoal',    alocado:'Matriz'          },
  { funcao:'Auxiliar de DP',                     nivel:'Operacional',setor:'Administrativo',           subsetor:'Departamento Pessoal',    alocado:'Matriz'          },
  { funcao:'Estagiário de DP',                   nivel:'Operacional',setor:'Administrativo',           subsetor:'Departamento Pessoal',    alocado:'Matriz'          },
  { funcao:'Advogado',                           nivel:'Gestão',     setor:'Administrativo',           subsetor:'Jurídico',                alocado:'Matriz'          },
  { funcao:'Analista Jurídico',                  nivel:'Técnica',    setor:'Administrativo',           subsetor:'Jurídico',                alocado:'Matriz'          },
  { funcao:'Assistente Jurídico',                nivel:'Técnica',    setor:'Administrativo',           subsetor:'Jurídico',                alocado:'Matriz'          },
  { funcao:'Analista de Marketing',              nivel:'Técnica',    setor:'Administrativo',           subsetor:'Marketing',               alocado:'Matriz'          },
  { funcao:'Social Media / Designer',            nivel:'Técnica',    setor:'Administrativo',           subsetor:'Marketing',               alocado:'Matriz'          },
  { funcao:'Assistente de Marketing',            nivel:'Técnica',    setor:'Administrativo',           subsetor:'Marketing',               alocado:'Matriz'          },
  { funcao:'Engenheiro Civil',                   nivel:'Gestão',     setor:'Engenharia',               subsetor:'Projetos',                alocado:'Matriz/Canteiro' },
  { funcao:'Engenheiro Eletricista',             nivel:'Gestão',     setor:'Engenharia',               subsetor:'Projetos Elétricos',      alocado:'Canteiro'        },
  { funcao:'Engenheiro de Segurança do Trabalho',nivel:'Gestão',     setor:'Engenharia',               subsetor:'Segurança do Trabalho',   alocado:'Matriz'          },
  { funcao:'Gerente de Projetos',                nivel:'Gestão',     setor:'Engenharia',               subsetor:'Planejamento',            alocado:'Matriz'          },
  { funcao:'Orçamentista',                       nivel:'Gestão',     setor:'Engenharia',               subsetor:'Orçamentos',              alocado:'Matriz'          },
  { funcao:'Técnico em Edificações',             nivel:'Técnica',    setor:'Engenharia',               subsetor:'Projetos',                alocado:'Canteiro'        },
  { funcao:'Técnico em Planejamento',            nivel:'Técnica',    setor:'Engenharia',               subsetor:'Planejamento',            alocado:'Matriz'          },
  { funcao:'Técnico em Qualidade',               nivel:'Técnica',    setor:'Engenharia',               subsetor:'Qualidade',               alocado:'Canteiro'        },
  { funcao:'Técnico em Segurança do Trabalho',   nivel:'Técnica',    setor:'Engenharia',               subsetor:'Segurança do Trabalho',   alocado:'Canteiro'        },
  { funcao:'Técnico de Enfermagem do Trabalho',  nivel:'Técnica',    setor:'Engenharia',               subsetor:'Medicina do Trabalho',    alocado:'Matriz'          },
  { funcao:'Enfermeiro do Trabalho',             nivel:'Técnica',    setor:'Engenharia',               subsetor:'Medicina do Trabalho',    alocado:'Matriz'          },
  { funcao:'Médico do Trabalho',                 nivel:'Gestão',     setor:'Engenharia',               subsetor:'Medicina do Trabalho',    alocado:'Matriz'          },
  { funcao:'Topógrafo',                          nivel:'Técnica',    setor:'Engenharia',               subsetor:'Topografia',              alocado:'Canteiro'        },
  { funcao:'Laboratorista',                      nivel:'Técnica',    setor:'Engenharia',               subsetor:'Controle Tecnológico',    alocado:'Canteiro'        },
  { funcao:'Auxiliar de Engenharia',             nivel:'Operacional',setor:'Engenharia',               subsetor:'Apoio Técnico',           alocado:'Canteiro'        },
  { funcao:'Estagiário de Engenharia',           nivel:'Operacional',setor:'Engenharia',               subsetor:'Apoio Técnico',           alocado:'Canteiro'        },
  { funcao:'Auxiliar de SST',                    nivel:'Operacional',setor:'Engenharia',               subsetor:'Segurança do Trabalho',   alocado:'Canteiro'        },
  { funcao:'Mestre de Obras',                    nivel:'Gestão',     setor:'Engenharia',               subsetor:'Execução',                alocado:'Canteiro'        },
  { funcao:'Contramestre',                       nivel:'Gestão',     setor:'Engenharia',               subsetor:'Execução',                alocado:'Canteiro'        },
  { funcao:'Encarregado de Armador',             nivel:'Gestão',     setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Auxiliar de Armador',                nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Encarregado de Elétrica',            nivel:'Gestão',     setor:'Engenharia',               subsetor:'Instalações Elétricas',   alocado:'Canteiro'        },
  { funcao:'Auxiliar de Eletricista',            nivel:'Operacional',setor:'Engenharia',               subsetor:'Instalações Elétricas',   alocado:'Canteiro'        },
  { funcao:'Encarregado de Hidráulica',          nivel:'Gestão',     setor:'Engenharia',               subsetor:'Instalações Hidráulicas', alocado:'Canteiro'        },
  { funcao:'Auxiliar de Encanador',              nivel:'Operacional',setor:'Engenharia',               subsetor:'Instalações Hidráulicas', alocado:'Canteiro'        },
  { funcao:'Encarregado de Serralheria',         nivel:'Gestão',     setor:'Engenharia',               subsetor:'Estruturas Metálicas',    alocado:'Canteiro'        },
  { funcao:'Auxiliar de Serralheiro',            nivel:'Operacional',setor:'Engenharia',               subsetor:'Estruturas Metálicas',    alocado:'Canteiro'        },
  { funcao:'Encarregado de Pintura',             nivel:'Gestão',     setor:'Engenharia',               subsetor:'Acabamentos',             alocado:'Canteiro'        },
  { funcao:'Auxiliar de Pintor',                 nivel:'Operacional',setor:'Engenharia',               subsetor:'Acabamentos',             alocado:'Canteiro'        },
  { funcao:'Pedreiro',                           nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Carpinteiro',                        nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Auxiliar de Carpinteiro',            nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Armador',                            nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Servente',                           nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Meio Oficial',                       nivel:'Operacional',setor:'Engenharia',               subsetor:'Produção',                alocado:'Canteiro'        },
  { funcao:'Pintor',                             nivel:'Operacional',setor:'Engenharia',               subsetor:'Acabamentos',             alocado:'Canteiro'        },
  { funcao:'Eletricista',                        nivel:'Operacional',setor:'Engenharia',               subsetor:'Instalações Elétricas',   alocado:'Canteiro'        },
  { funcao:'Encanador',                          nivel:'Operacional',setor:'Engenharia',               subsetor:'Instalações Hidráulicas', alocado:'Canteiro'        },
  { funcao:'Serralheiro',                        nivel:'Operacional',setor:'Engenharia',               subsetor:'Estruturas Metálicas',    alocado:'Canteiro'        },
  { funcao:'Operador de Máquinas',               nivel:'Operacional',setor:'Engenharia',               subsetor:'Equipamentos',            alocado:'Canteiro'        },
  { funcao:'Motorista',                          nivel:'Operacional',setor:'Engenharia',               subsetor:'Logística',               alocado:'Canteiro'        },
];

/** Adapts a job title to the feminine form in Brazilian Portuguese. */
export function adaptarGenero(nome: string, sexo: string): string {
  if (sexo !== 'Feminino') return nome;
  return nome
    .replace(/\bDiretor\b/g,       'Diretora')
    .replace(/\bEngenheiro\b/g,    'Engenheira')
    .replace(/\bSupervisor\b/g,    'Supervisora')
    .replace(/\bAdministrador\b/g, 'Administradora')
    .replace(/\bContador\b/g,      'Contadora')
    .replace(/\bTécnico\b/g,       'Técnica')
    .replace(/\bEstagiário\b/g,    'Estagiária')
    .replace(/\bAdvogado\b/g,      'Advogada')
    .replace(/\bMestre\b/g,        'Mestra')
    .replace(/\bMédico\b/g,        'Médica')
    .replace(/\bEnfermeiro\b/g,    'Enfermeira')
    .replace(/\bTopógrafo\b/g,     'Topógrafa')
    .replace(/\bComprador\b/g,     'Compradora')
    .replace(/\bOperador\b/g,      'Operadora')
    .replace(/\bPedreiro\b/g,      'Pedreira')
    .replace(/\bCarpinteiro\b/g,   'Carpinteira')
    .replace(/\bArmador\b/g,       'Armadora')
    .replace(/\bPintor\b/g,        'Pintora')
    .replace(/\bSerralheiro\b/g,   'Serralheira')
    .replace(/\bEncanador\b/g,     'Encanadora')
    .replace(/\bContramestre\b/g,  'Contramestra')
    .replace(/\bOrçamentista\b/g,  'Orçamentista');
}
