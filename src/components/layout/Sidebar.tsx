import React from 'react';
import {
  LayoutDashboard, BarChart3, Kanban as KanbanIcon,
  Wallet, ShoppingCart, Receipt, BookOpen,
  GitBranch, PieChart, ClipboardList, CheckSquare,
  Package, ShieldAlert, Building2, Users,
  DollarSign, Database, HardHat, Settings,
  ChevronDown, ChevronLeft, ChevronsUpDown,
  LogOut, User, Shield, Truck, CreditCard,
  Maximize2, Minimize2
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Page } from '@/src/types';
import { useClickOutside } from '@/src/hooks/useClickOutside';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '@/src/contexts/AuthContext';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  openGroups: string[];
  toggleGroup: (id: string) => void;
}

function MoreVertical({ size, className }: { size: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" />
    </svg>
  );
}

const ALL_GROUP_IDS = [
  'gerenciamento', 'administrativo', 'engenharia', 'configuracoes',
  'financeiro', 'compras', 'faturamento', 'contabilidade',
  'planejamento-controle', 'graficos', 'rdo-group', 'controladoria',
  'almoxarifado-group', 'sesmt', 'corporativo', 'rh',
];

const SECTION_IDS = ['gerenciamento', 'administrativo', 'engenharia', 'configuracoes'];

const SECTIONS = [
  {
    id: 'gerenciamento',
    label: 'Gerenciamento',
    icon: <LayoutDashboard size={16} />,
    type: 'flat' as const,
    items: [
      { id: 'dashboard' as Page, label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
      { id: 'indicadores' as Page, label: 'Indicadores', icon: <BarChart3 size={15} /> },
      { id: 'kanban' as Page, label: 'Kanban', icon: <KanbanIcon size={15} /> },
    ],
  },
  {
    id: 'administrativo',
    label: 'Administrativo',
    icon: <Wallet size={16} />,
    type: 'grouped' as const,
    groups: [
      {
        id: 'financeiro', label: 'Financeiro', icon: <Wallet size={15} />,
        items: [
          { id: 'contas-a-pagar' as Page, label: 'Contas a Pagar' },
          { id: 'fluxo-caixa' as Page, label: 'Fluxo de Caixa' },
          { id: 'grafico-financeiro' as Page, label: 'Gráfico Financeiro' },
        ],
      },
      {
        id: 'compras', label: 'Compras', icon: <ShoppingCart size={15} />,
        items: [
          { id: 'pedido-compra' as Page, label: 'Pedido de Compra' },
          { id: 'orcamentos-compras' as Page, label: 'Orçamentos' },
        ],
      },
      {
        id: 'faturamento', label: 'Faturamento', icon: <Receipt size={15} />,
        items: [
          { id: 'contas-a-receber' as Page, label: 'Contas a Receber' },
        ],
      },
      {
        id: 'contabilidade', label: 'Contabilidade', icon: <BookOpen size={15} />,
        items: [
          { id: 'certificados' as Page, label: 'Certificados e Certidões' },
        ],
      },
    ],
  },
  {
    id: 'engenharia',
    label: 'Engenharia',
    icon: <HardHat size={16} />,
    type: 'grouped' as const,
    groups: [
      {
        id: 'planejamento-controle', label: 'Planejamento e Controle', icon: <GitBranch size={15} />,
        items: [
          { id: 'projetos' as Page, label: 'Projetos' },
          { id: 'compatibilizacao' as Page, label: 'Compatibilização' },
          { id: 'orcamentos-engenharia' as Page, label: 'Orçamentos' },
          { id: 'cronograma-fisico' as Page, label: 'Cronograma Físico' },
          { id: 'cronograma-fisico-financeiro' as Page, label: 'Cronograma Físico-Financ.' },
        ],
      },
      {
        id: 'graficos', label: 'Gráficos', icon: <PieChart size={15} />,
        items: [
          { id: 'gantt' as Page, label: 'Gráfico de Gantt' },
          { id: 'curva-s' as Page, label: 'Curva S' },
          { id: 'curva-abc' as Page, label: 'Curva ABC' },
          { id: 'desempenho' as Page, label: 'Desempenho (P x R)' },
          { id: 'histograma' as Page, label: 'Histograma' },
          { id: 'produtividade' as Page, label: 'Produtividade' },
        ],
      },
      {
        id: 'rdo-group', label: 'Diário de Obra (RDO)', icon: <ClipboardList size={15} />,
        items: [
          { id: 'rdo' as Page, label: 'Gerenciar RDO' },
          { id: 'rdorelatorio' as Page, label: 'Relatórios' },
        ],
      },
      {
        id: 'controladoria', label: 'Controladoria', icon: <CheckSquare size={15} />,
        items: [
          { id: 'controle-qualidade' as Page, label: 'Controle de Qualidade' },
          { id: 'controle-tecnico' as Page, label: 'Controle Técnico' },
          { id: 'medicoes' as Page, label: 'Medições' },
        ],
      },
      {
        id: 'almoxarifado-group', label: 'Almoxarifado', icon: <Package size={15} />,
        items: [
          { id: 'estoque' as Page, label: 'Estoque' },
          { id: 'relatorio-estoque' as Page, label: 'Relatório de Estoque' },
        ],
      },
      {
        id: 'sesmt', label: 'Segurança (SESMT)', icon: <ShieldAlert size={15} />,
        items: [
          { id: 'ficha-epis' as Page, label: 'Ficha de EPIs' },
          { id: 'dds' as Page, label: 'DDS' },
          { id: 'risco-zero' as Page, label: 'Risco Zero' },
          { id: 'cat' as Page, label: 'CAT' },
          { id: 'pgr' as Page, label: 'PGR' },
          { id: 'pcmso' as Page, label: 'PCMSO' },
          { id: 'ltcat' as Page, label: 'LTCAT' },
          { id: 'pgrcc' as Page, label: 'PGRCC' },
        ],
      },
    ],
  },
  {
    id: 'configuracoes',
    label: 'Configurações',
    icon: <Settings size={16} />,
    type: 'mixed' as const,
    groups: [
      {
        id: 'corporativo', label: 'Corporativo', icon: <Building2 size={15} />,
        items: [{ id: 'empresas' as Page, label: 'Empresas' }],
      },
      {
        id: 'rh', label: 'RH', icon: <Users size={15} />,
        items: [
          { id: 'colaboradores' as Page, label: 'Colaboradores' },
          { id: 'funcoes' as Page, label: 'Funções' },
        ],
      },
    ],
    flatItems: [
      { id: 'cdc' as Page, label: 'Centro de Custos', icon: <DollarSign size={15} /> },
      { id: 'insumos' as Page, label: 'Insumos', icon: <Database size={15} /> },
      { id: 'obras' as Page, label: 'Obras', icon: <HardHat size={15} /> },
      { id: 'ativos-operacionais' as Page, label: 'Ativos Operacionais', icon: <Truck size={15} /> },
      { id: 'planos-assinatura' as Page, label: 'Planos de Assinatura', icon: <CreditCard size={15} /> },
      { id: 'configuracoes' as Page, label: 'Configurações', icon: <Settings size={15} /> },
    ],
  },
];

export function Sidebar({ activePage, setActivePage, isCollapsed, setIsCollapsed, openGroups, toggleGroup }: SidebarProps) {
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement>(null);
  const { user, logout } = useAuth();

  useClickOutside(userMenuRef, () => setShowUserMenu(false));

  const userName = user?.displayName || 'Usuário';
  const userEmail = user?.email || '';
  const userInitials = userName.split(' ').map((n: string) => n[0]).slice(0, 2).join('').toUpperCase();

  const isSectionOpen = (id: string) => openGroups.includes(id);
  const isGroupOpen = (id: string) => openGroups.includes(id);

  const allExpanded = SECTION_IDS.every(id => openGroups.includes(id));

  const handleExpandAll = () => {
    ALL_GROUP_IDS.forEach(id => {
      if (!openGroups.includes(id)) toggleGroup(id);
    });
  };

  const handleCollapseAll = () => {
    ALL_GROUP_IDS.forEach(id => {
      if (openGroups.includes(id)) toggleGroup(id);
    });
  };

  return (
    <aside className={cn(
      'fixed left-0 top-0 bottom-0 z-[100] bg-white border-r border-slate-200 flex flex-col transition-all duration-300',
      isCollapsed ? 'w-[60px]' : 'w-[260px]'
    )}>
      {/* Brand */}
      <div className="h-[64px] border-b border-slate-100 flex items-center px-4 gap-3 relative shrink-0">
        <div className="w-[36px] h-[36px] shrink-0 bg-blue-600 rounded-xl flex items-center justify-center shadow-sm">
          <HardHat size={20} className="text-white" />
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <div className="font-bold text-[15px] text-blue-600 leading-none tracking-tight">CONSTRUFLOW</div>
            <div className="text-[10px] text-slate-400 mt-0.5 font-medium">EVOLUTION EMPREENDIMENTOS</div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-1/2 right-[-12px] -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-600 z-[101] shadow-sm"
        >
          <ChevronLeft size={12} className={cn('transition-transform duration-300', isCollapsed && 'rotate-180')} />
        </button>
      </div>

      {/* Expand / Collapse All */}
      {!isCollapsed && (
        <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Menu</span>
          <div className="flex gap-1">
            <button
              onClick={handleExpandAll}
              title="Expandir tudo"
              className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-200 hover:border-blue-200"
            >
              <Maximize2 size={11} />
              <span>Expandir</span>
            </button>
            <button
              onClick={handleCollapseAll}
              title="Retrair tudo"
              className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-all border border-slate-200"
            >
              <Minimize2 size={11} />
              <span>Retrair</span>
            </button>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {SECTIONS.map(section => {
          const sectionOpen = isSectionOpen(section.id);
          return (
            <div key={section.id} className="mb-1 px-2">
              {/* Section header */}
              <button
                onClick={() => toggleGroup(section.id)}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[12px] font-bold tracking-wide uppercase transition-all duration-200',
                  sectionOpen
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                )}
              >
                <span className={cn('shrink-0', sectionOpen ? 'text-white' : 'text-slate-500')}>
                  {section.icon}
                </span>
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-left">{section.label}</span>
                    <ChevronDown
                      size={14}
                      className={cn('transition-transform duration-200', sectionOpen ? 'rotate-180 text-white' : 'text-slate-400')}
                    />
                  </>
                )}
              </button>

              {/* Section content */}
              {!isCollapsed && sectionOpen && (
                <div className="mt-1 mb-2 border-l-2 border-blue-100 ml-4 pl-2">

                  {/* FLAT items */}
                  {section.type === 'flat' && (section as any).items.map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => setActivePage(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 mb-0.5',
                        activePage === item.id
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      )}
                    >
                      <span className={cn('shrink-0', activePage === item.id ? 'text-white' : 'text-slate-400')}>
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  ))}

                  {/* GROUPED items */}
                  {(section.type === 'grouped' || section.type === 'mixed') && (section as any).groups?.map((group: any) => (
                    <div key={group.id}>
                      <button
                        onClick={() => toggleGroup(group.id)}
                        className={cn(
                          'w-full flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 mb-0.5',
                          isGroupOpen(group.id)
                            ? 'text-blue-600 font-semibold bg-blue-50'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        )}
                      >
                        <span className={cn('shrink-0', isGroupOpen(group.id) ? 'text-blue-600' : 'text-slate-400')}>
                          {group.icon}
                        </span>
                        <span className="flex-1 text-left">{group.label}</span>
                        <ChevronDown
                          size={13}
                          className={cn('text-slate-400 transition-transform duration-200', isGroupOpen(group.id) && 'rotate-180 text-blue-500')}
                        />
                      </button>

                      {isGroupOpen(group.id) && (
                        <div className="pl-4 mb-1">
                          {group.items.map((item: any) => (
                            <button
                              key={item.id}
                              onClick={() => setActivePage(item.id)}
                              className={cn(
                                'w-full flex items-center px-3 py-1.5 text-[12.5px] rounded-lg transition-all duration-150 mb-0.5',
                                activePage === item.id
                                  ? 'bg-blue-50 text-blue-700 font-semibold'
                                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                              )}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Flat items dentro de mixed */}
                  {section.type === 'mixed' && (section as any).flatItems?.map((item: any) => (
                    <button
                      key={item.id}
                      onClick={() => setActivePage(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 mb-0.5',
                        activePage === item.id
                          ? 'bg-blue-600 text-white font-semibold'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      )}
                    >
                      <span className={cn('shrink-0', activePage === item.id ? 'text-white' : 'text-slate-400')}>
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  ))}

                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-slate-100 p-3 shrink-0 relative" ref={userMenuRef}>
        <div
          onClick={() => setShowUserMenu(!showUserMenu)}
          className={cn(
            'flex items-center gap-3 p-2 rounded-xl transition-all hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100',
            showUserMenu && 'bg-slate-50 border-slate-100'
          )}
        >
          <div className="w-[34px] h-[34px] rounded-lg shrink-0 bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-sm text-blue-600">
            {userInitials}
          </div>
          {!isCollapsed && (
            <>
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="text-[12px] font-bold text-slate-800 truncate">{userName}</div>
                <div className="text-[10px] text-slate-400 truncate">Dir. de Engenharia</div>
              </div>
              <MoreVertical size={14} className="text-slate-400 shrink-0" />
            </>
          )}
        </div>

        <AnimatePresence>
          {showUserMenu && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className={cn(
                'absolute bottom-full left-3 right-3 mb-2 bg-white border border-slate-200 rounded-xl shadow-xl z-[110] overflow-hidden',
                isCollapsed && 'left-full ml-2 right-auto w-48 bottom-3'
              )}
            >
              <div className="p-3 border-b border-slate-100 bg-slate-50">
                <div className="text-[10px] font-bold text-blue-600 uppercase tracking-widest mb-0.5">Conta Evolution</div>
                <div className="text-[11px] text-slate-500 truncate">{userEmail}</div>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => { setActivePage('perfil'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all"
                >
                  <User size={13} /><span>Meu Perfil</span>
                </button>
                <button
                  onClick={() => { setActivePage('usuarios'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition-all"
                >
                  <Shield size={13} /><span>Permissões</span>
                </button>
                <div className="h-px bg-slate-100 my-1" />
                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-red-500 hover:bg-red-50 transition-all font-semibold"
                >
                  <LogOut size={13} /><span>Sair do Sistema</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
