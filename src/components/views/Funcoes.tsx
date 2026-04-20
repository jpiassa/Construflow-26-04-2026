import React, { useState, useMemo } from 'react';
import { PlusCircle, Search, X, Save, HardHat, Users, Briefcase, Layers, Pencil } from 'lucide-react';
import { cn } from '@/src/lib/utils';

type Nivel = 'Direção' | 'Gestão' | 'Técnica' | 'Operacional';
type CorCapacete = 'Branco' | 'Amarelo' | 'Vermelho' | 'Cinza' | 'Verde' | 'Laranja' | 'Azul' | 'Preto';

interface Funcao {
  nivel: Nivel;
  setor: string;
  subsetor: string;
  alocado: string;
  funcao: string;
  escolaridade: string;
  epis: string;
  capacete: CorCapacete;
}

const HELMET_COLOR: Record<CorCapacete, string> = {
  Branco:   '#f8fafc',
  Amarelo:  '#fbbf24',
  Vermelho: '#ef4444',
  Cinza:    '#6b7280',
  Verde:    '#22c55e',
  Laranja:  '#f97316',
  Azul:     '#3b82f6',
  Preto:    '#1e293b',
};

const NIVEL_STYLE: Record<Nivel, string> = {
  'Direção':    'bg-purple-50 text-purple-700 border-purple-200',
  'Gestão':     'bg-blue-50   text-blue-700   border-blue-200',
  'Técnica':    'bg-cyan-50   text-cyan-700   border-cyan-200',
  'Operacional':'bg-amber-50  text-amber-700  border-amber-200',
};

const FUNCOES_DATA: Funcao[] = [
  { nivel:'Direção',    setor:'Administrativo',   subsetor:'Diretoria',             alocado:'Matriz',           funcao:'Diretor(a)',                          escolaridade:'Superior completo (Adm, Eng. ou afins)',                              epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Encarregado de Elétrica',             escolaridade:'Médio + curso profissionalizante',                                    epis:'Capacete, Botina dielétrica, Luvas',          capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Engenheiro(a) Eletricista',           escolaridade:'Superior em Eng. Elétrica + CREA',                                   epis:'Capacete, Botina dielétrica, Luvas',          capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Engenharia',            alocado:'Canteiro de Obras',funcao:'Engenheiro(a) Civil',                 escolaridade:'Superior em Eng. Civil + CREA',                                      epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Canteiro de Obras',subsetor:'Ferragem',              alocado:'Canteiro de Obras',funcao:'Encarregado de Armador',              escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Hidráulica',            alocado:'Canteiro de Obras',funcao:'Encarregado de Hidráulica',           escolaridade:'Médio + curso profissionalizante',                                    epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Logística',             alocado:'Canteiro de Obras',funcao:'Encarregado de Almoxarifado',         escolaridade:'Superior em Administração/Logística',                                epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Canteiro de Obras',subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Contramestre',                        escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Mestre de Obras',                     escolaridade:'Médio completo + experiência',                                       epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Supervisor Administrativo de Obras',  escolaridade:'Superior completo (Adm ou Eng.)',                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Administrador',                       escolaridade:'Superior completo em Administração/Contábeis',                       epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Contabilidade',         alocado:'Matriz',           funcao:'Contador',                            escolaridade:'Superior Completo em Ciências Contábeis + CRC',                      epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Departamento Pessoal',  alocado:'Matriz',           funcao:'Analista de DP',                      escolaridade:'Superior em Administração/Contábeis',                                epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Orçamento',             alocado:'Matriz',           funcao:'Orçamentista',                        escolaridade:'Superior Eng. ou Técnico Edificações',                               epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Planejamento',          alocado:'Matriz',           funcao:'Gerente de Projetos',                 escolaridade:'Superior completo em Engenharia/Arquitetura',                        epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Recursos Humanos',      alocado:'Matriz',           funcao:'Gerente de RH',                       escolaridade:'Superior em RH/Psicologia/Adm',                                      epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'SESMT',            subsetor:'Segurança do Trabalho', alocado:'Matriz',           funcao:'Eng. de Segurança do Trabalho',       escolaridade:'Eng. + Pós em SST + CREA',                                           epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Canteiro de Obras',subsetor:'Metálica',              alocado:'Canteiro de Obras',funcao:'Encarregado de Serralheria',          escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Canteiro de Obras',subsetor:'Revestimento Cerâmico', alocado:'Canteiro de Obras',funcao:'Encarregado de Revestimento Cerâmico',escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Canteiro de Obras',subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Encarregado de Elétrica',             escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Supervisor de Compras',               escolaridade:'Superior em Administração/Engenharia/Arquitetura',                   epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Gestão',     setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Supervisor Financeiro',               escolaridade:'Superior em Administração/Engenharia/Arquitetura',                   epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Carpintaria',           alocado:'Canteiro de Obras',funcao:'Auxiliar de Carpinteiro',             escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Carpintaria',           alocado:'Canteiro de Obras',funcao:'Carpinteiro',                         escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas, Óculos',             capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Auxiliar de Eletricista',             escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina dielétrica, Luvas',          capacete:'Vermelho'},
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Engenharia',            alocado:'Canteiro de Obras',funcao:'Auxiliar de Engenharia',              escolaridade:'Superior em andamento',                                              epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Engenharia',            alocado:'Canteiro de Obras',funcao:'Estagiário(a)',                       escolaridade:'Superior em andamento em Engenharia',                                epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Ferragem',              alocado:'Canteiro de Obras',funcao:'Armador',                             escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas',                     capacete:'Cinza'   },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Laboratório',           alocado:'Canteiro de Obras',funcao:'Auxiliar de Laboratório',             escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Ferragem',              alocado:'Canteiro de Obras',funcao:'Auxiliar de Armador',                 escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Luvas',                     capacete:'Cinza'   },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Hidráulica',            alocado:'Canteiro de Obras',funcao:'Auxiliar de Encanador',               escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Logística',             alocado:'Canteiro de Obras',funcao:'Auxiliar de Almoxarife',              escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina',                            capacete:'Verde'   },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Máquinas Pesadas',      alocado:'Canteiro de Obras',funcao:'Operador de Máquinas',                escolaridade:'Fundamental completo + curso específico',                            epis:'Capacete, Botina, Protetor auricular',        capacete:'Laranja' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Máquinas Pesadas',      alocado:'Canteiro de Obras',funcao:'Motorista',                           escolaridade:'Fundamental completo + curso específico',                            epis:'Capacete, Botina, Protetor auricular',        capacete:'Laranja' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Metálica',              alocado:'Canteiro de Obras',funcao:'Auxiliar de Serralheiro',             escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Luvas',                     capacete:'Cinza'   },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Metálica',              alocado:'Canteiro de Obras',funcao:'Serralheiro',                         escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas, Óculos',             capacete:'Cinza'   },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Recursos Humanos',      alocado:'Canteiro de Obras',funcao:'Estagiário(a)',                       escolaridade:'Médio ou Superior em andamento em Psicologia',                       epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Departamento Pessoal',  alocado:'Matriz',           funcao:'Estagiário(a)',                       escolaridade:'Médio ou Superior em andamento em Admin/Contábeis',                  epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Pintura',               alocado:'Canteiro de Obras',funcao:'Auxiliar de Pintor',                  escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Máscara',                   capacete:'Azul'    },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Pintura',               alocado:'Canteiro de Obras',funcao:'Pintor',                              escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Máscara',                   capacete:'Azul'    },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Auxiliar Administrativo',             escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Departamento Pessoal',  alocado:'Matriz',           funcao:'Auxiliar de DP',                      escolaridade:'Superior em Administração/Contábeis',                                epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Qualidade',             alocado:'Matriz',           funcao:'Auxiliar de Qualidade',               escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Administrativo',   subsetor:'Recursos Humanos',      alocado:'Matriz',           funcao:'Auxiliar de RH',                      escolaridade:'Superior em RH/Psicologia/Adm',                                      epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Meio Oficial',                        escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Pedreiro',                            escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas, Óculos',             capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Revestimento Cerâmico', alocado:'Canteiro de Obras',funcao:'Azulegista',                          escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Revestimentos',         alocado:'Canteiro de Obras',funcao:'Auxiliar de Azulegista',              escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Operacional',setor:'SESMT',            subsetor:'Segurança do Trabalho', alocado:'Canteiro de Obras',funcao:'Auxiliar de SST',                     escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Preto'   },
  { nivel:'Operacional',setor:'Canteiro de Obras',subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Ajudante / Servente',                 escolaridade:'Fundamental incompleto',                                             epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Técnica',    setor:'Canteiro de Obras',subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Técnico em Eletrotécnica',            escolaridade:'Curso Técnico em Eletrotécnica',                                     epis:'Capacete, Botina dielétrica',                 capacete:'Vermelho'},
  { nivel:'Técnica',    setor:'Canteiro de Obras',subsetor:'Elétrica',              alocado:'Canteiro de Obras',funcao:'Eletricista',                         escolaridade:'Médio + curso profissionalizante',                                    epis:'Capacete, Botina dielétrica, Luvas',          capacete:'Vermelho'},
  { nivel:'Técnica',    setor:'Canteiro de Obras',subsetor:'Hidráulica',            alocado:'Canteiro de Obras',funcao:'Encanador / Bombeiro Hidráulico',     escolaridade:'Fundamental completo',                                               epis:'Capacete, Botina, Luvas',                     capacete:'Amarelo' },
  { nivel:'Técnica',    setor:'Canteiro de Obras',subsetor:'Logística',             alocado:'Canteiro de Obras',funcao:'Almoxarife',                          escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Verde'   },
  { nivel:'Técnica',    setor:'Canteiro de Obras',subsetor:'Pintura',               alocado:'Canteiro de Obras',funcao:'Encarregado de Pintura',              escolaridade:'Médio completo',                                                     epis:'Capacete, Botina, Máscara',                   capacete:'Azul'    },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Automação',             alocado:'Canteiro de Obras',funcao:'Técnico em Automação',                escolaridade:'Curso Técnico',                                                      epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Engenharia',            alocado:'Canteiro de Obras',funcao:'Técnico em Edificações',              escolaridade:'Curso Técnico em Edificações',                                       epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Laboratório',           alocado:'Canteiro de Obras',funcao:'Laboratorista',                       escolaridade:'Técnico em Laboratório/Edificações',                                 epis:'Capacete, Botina, Luvas, Óculos',             capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Matriz',                alocado:'Canteiro de Obras',funcao:'Técnico em Planejamento',             escolaridade:'Curso Técnico ou Superior',                                          epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Produção',              alocado:'Canteiro de Obras',funcao:'Apontador',                           escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Qualidade',             alocado:'Canteiro de Obras',funcao:'Técnico em Qualidade',                escolaridade:'Curso Técnico ou Superior',                                          epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Refrigeração',          alocado:'Canteiro de Obras',funcao:'Técnico em Refrigeração',             escolaridade:'Curso Técnico',                                                      epis:'Capacete, Botina, Luvas',                     capacete:'Branco'  },
  { nivel:'Técnica',    setor:'SESMT',            subsetor:'Segurança do Trabalho', alocado:'Canteiro de Obras',funcao:'Técnico em Segurança do Trabalho',   escolaridade:'Curso Técnico em SST',                                               epis:'Capacete, Botina, Colete',                    capacete:'Preto'   },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Telecom',               alocado:'Canteiro de Obras',funcao:'Técnico em Telecomunicações',         escolaridade:'Curso Técnico',                                                      epis:'Capacete, Botina, Cinturão',                  capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Topografia',            alocado:'Canteiro de Obras',funcao:'Topógrafo',                           escolaridade:'Curso Técnico em Topografia',                                        epis:'Capacete, Botina, Colete',                    capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Assistente Administrativo',           escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Contabilidade',         alocado:'Matriz',           funcao:'Auxiliar de Contabilidade',           escolaridade:'Médio ou Superior em andamento em Ciências Contábeis',               epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Contabilidade',         alocado:'Matriz',           funcao:'Estagiário(a)',                       escolaridade:'Médio ou Superior em andamento em Ciências Contábeis',               epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Planejamento',          alocado:'Matriz',           funcao:'Auxiliar de Planejamento',            escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Recursos Humanos',      alocado:'Matriz',           funcao:'Analista de RH',                      escolaridade:'Superior em RH/Psicologia',                                          epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Comprador',                           escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
  { nivel:'Técnica',    setor:'Administrativo',   subsetor:'Administração',         alocado:'Matriz',           funcao:'Auxiliar Financeiro',                 escolaridade:'Médio completo',                                                     epis:'Capacete, Botina',                            capacete:'Branco'  },
];

const NIVEIS: Nivel[] = ['Direção', 'Gestão', 'Técnica', 'Operacional'];

const KPI_ICONS: Record<Nivel, React.ReactNode> = {
  'Direção':    <HardHat size={18} />,
  'Gestão':     <Briefcase size={18} />,
  'Técnica':    <Layers size={18} />,
  'Operacional':<Users size={18} />,
};

const KPI_STYLE: Record<Nivel, { bg: string; color: string }> = {
  'Direção':    { bg: 'bg-purple-50', color: 'text-purple-600' },
  'Gestão':     { bg: 'bg-blue-50',   color: 'text-blue-600'   },
  'Técnica':    { bg: 'bg-cyan-50',   color: 'text-cyan-600'   },
  'Operacional':{ bg: 'bg-amber-50',  color: 'text-amber-600'  },
};

export function FuncoesView() {
  const [search,      setSearch]      = useState('');
  const [filterNivel, setFilterNivel] = useState<Nivel | 'Todos'>('Todos');
  const [filterSetor, setFilterSetor] = useState('Todos');
  const [showModal,    setShowModal]   = useState(false);
  const [editingRow,   setEditingRow]  = useState<Funcao | null>(null);
  const [form, setForm] = useState<Partial<Funcao>>({ nivel: 'Operacional', setor: 'Canteiro de Obras', capacete: 'Amarelo' });
  const [data, setData] = useState<Funcao[]>(FUNCOES_DATA);

  const setores = useMemo(() =>
    ['Todos', ...Array.from(new Set(data.map(f => f.setor))).sort()], [data]);

  const filtered = useMemo(() => data.filter(f => {
    const q = search.toLowerCase();
    const matchQ = !q || f.funcao.toLowerCase().includes(q)
      || f.subsetor.toLowerCase().includes(q)
      || f.setor.toLowerCase().includes(q);
    const matchN = filterNivel === 'Todos' || f.nivel === filterNivel;
    const matchS = filterSetor === 'Todos' || f.setor === filterSetor;
    return matchQ && matchN && matchS;
  }), [data, search, filterNivel, filterSetor]);

  const openNew = () => {
    setEditingRow(null);
    setForm({ nivel: 'Operacional', setor: 'Canteiro de Obras', capacete: 'Amarelo' });
    setShowModal(true);
  };

  const openEdit = (row: Funcao) => {
    setEditingRow(row);
    setForm({ ...row });
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRow) {
      setData(p => p.map(d => d === editingRow ? (form as Funcao) : d));
    } else {
      setData(p => [form as Funcao, ...p]);
    }
    setShowModal(false);
    setEditingRow(null);
    setForm({ nivel: 'Operacional', setor: 'Canteiro de Obras', capacete: 'Amarelo' });
  };

  const f = (k: keyof Funcao, v: string) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Funções</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data.length} funções cadastradas</p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors">
          <PlusCircle size={16} /> Nova Função
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {NIVEIS.map(n => {
          const count = data.filter(d => d.nivel === n).length;
          const s = KPI_STYLE[n];
          return (
            <button key={n} onClick={() => setFilterNivel(filterNivel === n ? 'Todos' : n)}
              className={cn('kpi-card text-left transition-all', filterNivel === n && 'ring-2 ring-blue-500 ring-offset-1')}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{n}</span>
                <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center', s.bg, s.color)}>
                  {KPI_ICONS[n]}
                </div>
              </div>
              <div className={cn('text-2xl font-bold', s.color)}>{count}</div>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar função, setor..." className="form-input pl-9 w-64 text-sm" />
        </div>
        <select value={filterNivel} onChange={e => setFilterNivel(e.target.value as any)} className="form-input text-sm w-44">
          <option value="Todos">Todos os Níveis</option>
          {NIVEIS.map(n => <option key={n} value={n}>{n}</option>)}
        </select>
        <select value={filterSetor} onChange={e => setFilterSetor(e.target.value)} className="form-input text-sm w-52">
          {setores.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {(filterNivel !== 'Todos' || filterSetor !== 'Todos' || search) && (
          <button onClick={() => { setFilterNivel('Todos'); setFilterSetor('Todos'); setSearch(''); }}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 transition-colors">
            <X size={13} /> Limpar filtros
          </button>
        )}
        <span className="ml-auto text-xs text-slate-400">{filtered.length} resultado{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Table */}
      <div className="dash-card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['Nível','Setor','Subsetor','Alocado','Função','Escolaridade','EPIs','Capacete',''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-400 text-sm">Nenhuma função encontrada.</td></tr>
              ) : filtered.map((row, i) => (
                <tr key={i} className={cn('border-b border-slate-50 hover:bg-slate-50/80 transition-colors', i % 2 !== 0 && 'bg-slate-50/30')}>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-bold border', NIVEL_STYLE[row.nivel])}>
                      {row.nivel}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600 text-xs whitespace-nowrap">{row.setor}</td>
                  <td className="px-4 py-2.5 text-slate-600 text-xs whitespace-nowrap">{row.subsetor}</td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className={cn('px-2 py-0.5 rounded-full text-[11px] font-semibold',
                      row.alocado === 'Matriz' ? 'bg-slate-100 text-slate-600' : 'bg-blue-50 text-blue-700')}>
                      {row.alocado}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-slate-800 text-xs whitespace-nowrap">{row.funcao}</td>
                  <td className="px-4 py-2.5 text-slate-500 text-xs max-w-[180px] truncate" title={row.escolaridade}>{row.escolaridade}</td>
                  <td className="px-4 py-2.5 text-slate-500 text-xs max-w-[160px] truncate" title={row.epis}>{row.epis}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <HardHat size={18} style={{ color: HELMET_COLOR[row.capacete], filter: row.capacete === 'Branco' ? 'drop-shadow(0 0 1px #94a3b8)' : undefined }} className="shrink-0" />
                      <span className="text-[11px] text-slate-500 whitespace-nowrap">{row.capacete}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <button onClick={() => openEdit(row)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all">
                      <Pencil size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-400">
          Exibindo {filtered.length} de {data.length} funções
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[500] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-800">{editingRow ? 'Editar Função' : 'Nova Função'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="p-6 grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Função *</label>
                <input required value={form.funcao || ''} onChange={e => f('funcao', e.target.value)} className="form-input text-sm" placeholder="Ex: Engenheiro Civil" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Nível *</label>
                <select value={form.nivel} onChange={e => f('nivel', e.target.value)} className="form-input text-sm">
                  {NIVEIS.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Setor *</label>
                <input required value={form.setor || ''} onChange={e => f('setor', e.target.value)} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Subsetor *</label>
                <input required value={form.subsetor || ''} onChange={e => f('subsetor', e.target.value)} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Alocado *</label>
                <select value={form.alocado || 'Canteiro de Obras'} onChange={e => f('alocado', e.target.value)} className="form-input text-sm">
                  <option>Canteiro de Obras</option>
                  <option>Matriz</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Escolaridade</label>
                <input value={form.escolaridade || ''} onChange={e => f('escolaridade', e.target.value)} className="form-input text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">EPIs</label>
                <input value={form.epis || ''} onChange={e => f('epis', e.target.value)} className="form-input text-sm" placeholder="Ex: Capacete, Botina" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Cor do Capacete</label>
                <select value={form.capacete} onChange={e => f('capacete', e.target.value)} className="form-input text-sm">
                  {(Object.keys(HELMET_COLOR) as CorCapacete[]).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="col-span-2 flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel flex-1">Cancelar</button>
                <button type="submit" className="btn-save flex-1 justify-center"><Save size={14} /> {editingRow ? 'Salvar Alterações' : 'Salvar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
