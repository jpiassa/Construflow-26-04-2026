import React from 'react';
import {
  LayoutDashboard, BarChart3, Kanban as KanbanIcon,
  Wallet, ShoppingCart, Receipt, BookOpen,
  GitBranch, PieChart, ClipboardList, CheckSquare,
  Package, ShieldAlert, Building2, Users,
  DollarSign, Database, HardHat, Settings,
  ChevronDown, ChevronLeft, ChevronRight,
  LogOut, User, Shield, Globe, UserPlus,
  Briefcase, Truck, CreditCard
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

// Estrutura de navegação
const NAV_SECTIONS = [
  {
    id: 'gerenciamento-section',
    label: 'GERENCIAMENTO',
    type: 'flat' as const,
    items: [
      { id: 'dashboard' as Page, label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
      { id: 'indicadores' as Page, label: 'Indicadores', icon: <BarChart3 size={17} /> },
      { id: 'kanban' as Page, label: 'Kanban', icon: <KanbanIcon size={17} /> },
    ],
  },
  {
    id: 'administrativo-section',
    label: 'ADMINISTRATIVO',
    type: 'grouped' as const,
    groups: [
      {
        id: 'financeiro',
        label: 'Financeiro',
        icon: <Wallet size={17} />,
        subLabel: 'FINANCEIRO',
        items: [
          { id: 'contas-a-pagar' as Page, label: 'Contas a Pagar' },
          { id: 'fluxo-caixa' as Page, label: 'Fluxo de Caixa' },
          { id: 'grafico-financeiro' as Page, label: 'Gráfico Financeiro' },
        ],
      },
      {
        id: 'compras',
        label: 'Compras',
        icon: <ShoppingCart size={17} />,
        subLabel: 'COMPRAS',
        items: [
          { id: 'pedido-compra' as Page, label: 'Pedido de Compra' },
          { id: 'orcamentos-compras' as Page, label: 'Orçamentos' },
        ],
      },
      {
        id: 'faturamento',
        label: 'Faturamento',
        icon: <Receipt size={17} />,
        subLabel: 'FATURAMENTO',
        items: [
          { id: 'contas-a-receber' as Page, label: 'Contas a Receber' },
        ],
      },
      {
        id: 'contabilidade',
        label: 'Contabilidade',
        icon: <BookOpen size={17} />,
        subLabel: 'CONTABILIDADE',
        items: [
          { id: 'certificados' as Page, label: 'Certificados e Certidões' },
        ],
      },
    ],
  },
  {
    id: 'engenharia-section',
    label: 'ENGENHARIA',
    type: 'grouped' as const,
    groups: [
      {
        id: 'planejamento-controle',
        label: 'Planejamento e Controle',
        icon: <GitBranch size={17} />,
        subLabel: 'PLANEJAMENTO E CONTROLE',
        items: [
          { id: 'projetos' as Page, label: 'Projetos' },
          { id: 'compatibilizacao' as Page, label: 'Compatibilização' },
          { id: 'orcamentos-engenharia' as Page, label: 'Orçamentos' },
          { id: 'cronograma-fisico' as Page, label: 'Cronograma Físico' },
          { id: 'cronograma-fisico-financeiro' as Page, label: 'Cronograma Físico-Financ.' },
        ],
      },
      {
        id: 'graficos',
        label: 'Gráficos',
        icon: <PieChart size={17} />,
        subLabel: 'GRÁFICOS',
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
        id: 'rdo-group',
        label: 'Diário de Obra (RDO)',
        icon: <ClipboardList size={17} />,
        subLabel: 'DIÁRIO DE OBRA (RDO)',
        items: [
          { id: 'rdo' as Page, label: 'Gerenciar RDO' },
          { id: 'rdorelatorio' as Page, label: 'Relatórios' },
        ],
      },
      {
        id: 'controladoria',
        label: 'Controladoria',
        icon: <CheckSquare size={17} />,
        subLabel: 'CONTROLADORIA',
        items: [
          { id: 'controle-qualidade' as Page, label: 'Controle de Qualidade' },
          { id: 'controle-tecnico' as Page, label: 'Controle Técnico' },
          { id: 'medicoes' as Page, label: 'Medições' },
        ],
      },
      {
        id: 'almoxarifado-group',
        label: 'Almoxarifado',
        icon: <Package size={17} />,
        subLabel: 'ALMOXARIFADO',
        items: [
          { id: 'estoque' as Page, label: 'Estoque' },
          { id: 'relatorio-estoque' as Page, label: 'Relatório de Estoque' },
        ],
      },
      {
        id: 'sesmt',
        label: 'Segurança (SESMT)',
        icon: <ShieldAlert size={17} />,
        subLabel: 'SEGURANÇA (SESMT)',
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
    id: 'configuracoes-section',
    label: 'CONFIGURAÇÕES',
    type: 'mixed' as const,
    groups: [
      {
        id: 'corporativo',
        label: 'Corporativo',
        icon: <Building2 size={17} />,
        subLabel: 'CORPORATIVO',
        items: [
          { id: 'empresas' as Page, label: 'Empresas' },
        ],
      },
      {
        id: 'rh',
        label: 'RH',
        icon: <Users size={17} />,
        subLabel: 'RH',
        items: [
          { id: 'colaboradores' as Page, label: 'Colaboradores' },
          { id: 'funcoes' as Page, label: 'Funções' },
        ],
      },
    ],
    flatItems: [
      { id: 'cdc' as Page, label: 'Centro de Custos', icon: <DollarSign size={17} /> },
      { id: 'insumos' as Page, label: 'Insumos', icon: <Database size={17} /> },
      { id: 'obras' as Page, label: 'Obras', icon: <HardHat size={17} /> },
      { id: 'ativos-operacionais' as Page, label: 'Ativos Operacionais', icon: <Truck size={17} /> },
      { id: 'planos-assinatura' as Page, label: 'Planos de Assinatura', icon: <CreditCard size={17} /> },
      { id: 'configuracoes' as Page, label: 'Configurações', icon: <Settings size={17} /> },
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
  const userRole = 'Dir. de Engenharia';

  const isGroupOpen = (id: string) => openGroups.includes(id);

  const activeItemClass = 'bg-blue-600 text-white font-semibold rounded-lg';
  const inactiveItemClass = 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg';
  const activeGroupClass = 'text-blue-600 font-semibold';
  const inactiveGroupClass = 'text-slate-600 hover:bg-slate-50 hover:text-slate-900';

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

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-thin">
        {NAV_SECTIONS.map(section => (
          <div key={section.id} className="mb-1">
            {/* Section label */}
            {!isCollapsed && (
              <div className="px-4 pt-3 pb-1 text-[10px] font-bold tracking-[1.5px] text-slate-400">
                {section.label}
              </div>
            )}

            {/* FLAT items (Gerenciamento) */}
            {section.type === 'flat' && (section as any).items.map((item: any) => (
              <div key={item.id} className="px-2">
                <button
                  onClick={() => setActivePage(item.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-all duration-150 mb-0.5',
                    activePage === item.id ? activeItemClass : inactiveItemClass
                  )}
                >
                  <span className={cn('shrink-0', activePage === item.id ? 'text-white' : 'text-slate-400')}>
                    {item.icon}
                  </span>
                  {!isCollapsed && <span>{item.label}</span>}
                </button>
              </div>
            ))}

            {/* GROUPED items (Administrativo, Engenharia) */}
            {section.type === 'grouped' && (section as any).groups.map((group: any) => (
              <div key={group.id} className="px-2">
                <button
                  onClick={() => toggleGroup(group.id)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-all duration-150 rounded-lg mb-0.5',
                    isGroupOpen(group.id) ? activeGroupClass : inactiveGroupClass
                  )}
                >
                  <span className={cn('shrink-0', isGroupOpen(group.id) ? 'text-blue-600' : 'text-slate-400')}>
                    {group.icon}
                  </span>
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left">{group.label}</span>
                      <ChevronDown
                        size={14}
                        className={cn('text-slate-400 transition-transform duration-200', isGroupOpen(group.id) && 'rotate-180 text-blue-600')}
                      />
                    </>
                  )}
                </button>

                {/* Subitems */}
                {!isCollapsed && isGroupOpen(group.id) && (
                  <div className="mb-1 pl-2">
                    {group.items.map((item: any) => (
                      <button
                        key={item.id}
                        onClick={() => setActivePage(item.id)}
                        className={cn(
                          'w-full flex items-center px-3 py-1.5 text-[12.5px] transition-all duration-150 rounded-lg mb-0.5',
                          activePage === item.id
                            ? 'bg-slate-100 text-slate-900 font-semibold'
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

            {/* MIXED items (Configurações — grupos + itens simples) */}
            {section.type === 'mixed' && (
              <>
                {(section as any).groups.map((group: any) => (
                  <div key={group.id} className="px-2">
                    <button
                      onClick={() => toggleGroup(group.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-all duration-150 rounded-lg mb-0.5',
                        isGroupOpen(group.id) ? activeGroupClass : inactiveGroupClass
                      )}
                    >
                      <span className={cn('shrink-0', isGroupOpen(group.id) ? 'text-blue-600' : 'text-slate-400')}>
                        {group.icon}
                      </span>
                      {!isCollapsed && (
                        <>
                          <span className="flex-1 text-left">{group.label}</span>
                          <ChevronDown
                            size={14}
                            className={cn('text-slate-400 transition-transform duration-200', isGroupOpen(group.id) && 'rotate-180 text-blue-600')}
                          />
                        </>
                      )}
                    </button>
                    {!isCollapsed && isGroupOpen(group.id) && (
                      <div className="mb-1 pl-2">
                        {group.items.map((item: any) => (
                          <button
                            key={item.id}
                            onClick={() => setActivePage(item.id)}
                            className={cn(
                              'w-full flex items-center px-3 py-1.5 text-[12.5px] transition-all duration-150 rounded-lg mb-0.5',
                              activePage === item.id
                                ? 'bg-slate-100 text-slate-900 font-semibold'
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
                {(section as any).flatItems.map((item: any) => (
                  <div key={item.id} className="px-2">
                    <button
                      onClick={() => setActivePage(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2 text-[13px] transition-all duration-150 mb-0.5',
                        activePage === item.id ? activeItemClass : inactiveItemClass
                      )}
                    >
                      <span className={cn('shrink-0', activePage === item.id ? 'text-white' : 'text-slate-400')}>
                        {item.icon}
                      </span>
                      {!isCollapsed && <span>{item.label}</span>}
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        ))}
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
                <div className="text-[10px] text-slate-400 truncate">{userRole}</div>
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
