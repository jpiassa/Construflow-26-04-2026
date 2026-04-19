import React from 'react';
import {
  LayoutDashboard,
  Settings,
  ChevronLeft,
  ChevronDown,
  HardHat,
  Landmark,
  LogOut,
  User,
  Shield,
  DollarSign,
  Database,
  Truck,
  CreditCard,
  PlusCircle,
  Clock,
  Ruler,
  Package,
  FileText,
  Users,
  AlertTriangle,
  BookOpen,
  Activity,
  Trash2,
  Globe,
  UserPlus,
  Briefcase
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Page } from '@/src/types';
import { useClickOutside } from '@/src/hooks/useClickOutside';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  openGroups: string[];
  toggleGroup: (id: string) => void;
}

interface NavItem {
  id: Page;
  label: string;
  icon?: React.ReactNode;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  items: NavItem[];
  subGroups?: { label: string; items: NavItem[] }[];
}

function MoreVertical({ size, className }: { size: number, className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}

export function Sidebar({ activePage, setActivePage, isCollapsed, setIsCollapsed, openGroups, toggleGroup }: SidebarProps) {
  const [showUserMenu, setShowUserMenu] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement>(null);

  useClickOutside(userMenuRef, () => setShowUserMenu(false));

  const navGroups: NavGroup[] = [
    {
      id: 'gerenciamento',
      label: 'Gerenciamento',
      icon: <LayoutDashboard size={18} />,
      items: [
        { id: 'dashboard', label: 'Dashboard' },
        { id: 'indicadores', label: 'Indicadores' },
        { id: 'kanban', label: 'Kanban' },
      ]
    },
    {
      id: 'administrativo',
      label: 'Administrativo',
      icon: <Landmark size={18} />,
      items: [],
      subGroups: [
        {
          label: 'Financeiro',
          items: [
            { id: 'contas-pagar', label: 'Contas a Pagar' },
            { id: 'fluxo-caixa', label: 'Fluxo de Caixa' },
            { id: 'grafico-financeiro', label: 'Gráfico Financeiro' },
          ]
        },
        {
          label: 'Compras',
          items: [
            { id: 'pedido-compra', label: 'Pedido de Compra' },
            { id: 'orcamentos', label: 'Orçamentos' },
          ]
        },
        {
          label: 'Faturamento',
          items: [
            { id: 'contas-receber', label: 'Contas a Receber' },
          ]
        },
        {
          label: 'Contabilidade',
          items: [
            { id: 'certificados', label: 'Certificados e Certidões' },
          ]
        },
      ]
    },
    {
      id: 'engenharia',
      label: 'Engenharia',
      icon: <HardHat size={18} />,
      items: [],
      subGroups: [
        {
          label: 'Planejamento e Controle',
          items: [
            { id: 'projetos', label: 'Projetos' },
            { id: 'compatibilizacao', label: 'Compatibilização' },
            { id: 'orcamentos-eng', label: 'Orçamentos' },
            { id: 'cronograma-fisico', label: 'Cronograma Físico' },
            { id: 'cronograma-fisico-financeiro', label: 'Cronograma Físico-Financeiro' },
          ]
        },
        {
          label: 'Gráficos',
          items: [
            { id: 'gantt', label: 'Gantt' },
            { id: 'curva-s', label: 'Curva S' },
            { id: 'curva-abc', label: 'Curva ABC' },
            { id: 'desempenho-pxr', label: 'Desempenho P x R' },
            { id: 'histograma', label: 'Histograma' },
            { id: 'produtividade', label: 'Produtividade' },
          ]
        },
        {
          label: 'Diário de Obra RDO',
          items: [
            { id: 'rdo',         label: 'Gerenciar RDO', icon: <PlusCircle size={13} /> },
            { id: 'rdorelatorio', label: 'Relatórios',   icon: <Clock size={13} /> },
          ]
        },
        {
          label: 'Controladoria',
          items: [
            { id: 'controle-qualidade', label: 'Controle de Qualidade', icon: <Shield size={13} /> },
            { id: 'controle-tecnico',   label: 'Controle Técnico',      icon: <Settings size={13} /> },
            { id: 'medicoes',           label: 'Medições',              icon: <Ruler size={13} /> },
          ]
        },
        {
          label: 'Almoxarifado',
          items: [
            { id: 'almoxarifado',      label: 'Estoque',              icon: <Package size={13} /> },
            { id: 'relatorio-estoque', label: 'Relatório de Estoque', icon: <FileText size={13} /> },
          ]
        },
        {
          label: 'Segurança SESMT',
          items: [
            { id: 'ficha-epis', label: 'Ficha de EPIs', icon: <User size={13} /> },
            { id: 'dds',        label: 'DDS',           icon: <Users size={13} /> },
            { id: 'risco-zero', label: 'Risco Zero',    icon: <AlertTriangle size={13} /> },
            { id: 'cat',        label: 'CAT',           icon: <FileText size={13} /> },
            { id: 'pgr',        label: 'PGR',           icon: <BookOpen size={13} /> },
            { id: 'pcmso',      label: 'PCMSO',         icon: <Activity size={13} /> },
            { id: 'ltcat',      label: 'LTCAT',         icon: <FileText size={13} /> },
            { id: 'pgrcc',      label: 'PGRCC',         icon: <Trash2 size={13} /> },
          ]
        },
      ]
    },
    {
      id: 'configuracoes',
      label: 'Configurações',
      icon: <Settings size={18} />,
      subGroups: [
        {
          label: 'Corporativo',
          items: [
            { id: 'empresas', label: 'Empresas', icon: <Globe size={13} /> },
          ]
        },
        {
          label: 'RH',
          items: [
            { id: 'colaboradores', label: 'Colaboradores', icon: <UserPlus size={13} /> },
            { id: 'funcoes',       label: 'Funções',       icon: <Briefcase size={13} /> },
          ]
        },
      ],
      items: [
        { id: 'cdc',                label: 'Centro de Custos',    icon: <DollarSign size={13} /> },
        { id: 'insumos',            label: 'Insumos',             icon: <Database size={13} /> },
        { id: 'obras',              label: 'Obras',               icon: <HardHat size={13} /> },
        { id: 'ativos-operacionais', label: 'Ativos Operacionais', icon: <Truck size={13} /> },
        { id: 'planos-assinatura',  label: 'Planos de Assinatura', icon: <CreditCard size={13} /> },
        { id: 'configuracoes-geral', label: 'Configurações',      icon: <Settings size={13} /> },
      ],
    },
  ];

  const activeItemClass = "bg-slate-100 text-slate-800 font-bold rounded-xl";
  const inactiveItemClass = "text-slate-600 hover:text-slate-900 hover:bg-slate-100";

  return (
    <aside className={cn(
      "fixed left-0 top-0 bottom-0 z-[100] bg-white border-r border-slate-200 flex flex-col transition-all duration-300 shadow-sm",
      isCollapsed ? "w-[72px]" : "w-[270px]"
    )}>
      {/* Brand */}
      <div className="h-[72px] border-b border-slate-100 flex items-center px-[18px] gap-3 relative shrink-0">
        <div className="w-[42px] h-[42px] shrink-0 bg-gradient-to-br from-accent-primary to-[#1e40af] rounded-xl flex items-center justify-center font-display text-xl text-white tracking-wider shadow-lg shadow-accent-primary/20">
          EV
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden whitespace-nowrap">
            <div className="font-display text-[20px] tracking-[2px] text-accent-primary leading-none uppercase">Novo</div>
            <div className="text-[9px] text-text-muted tracking-[1.5px] uppercase mt-1 truncate font-bold">Novo Centro de Custos</div>
          </div>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setIsCollapsed(!isCollapsed); }}
          title={isCollapsed ? "Expandir Menu" : "Recolher Menu"}
          className="absolute top-1/2 right-[-14px] -translate-y-1/2 w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer text-slate-400 transition-all hover:bg-slate-100 hover:text-slate-700 z-[101] shadow-sm"
        >
          <ChevronLeft size={14} className={cn("transition-transform duration-300", isCollapsed && "rotate-180")} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        {navGroups.map(group => (
          <div key={group.id} className="mb-1 px-3">
            <button
              onClick={() => toggleGroup(group.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-300 group",
                openGroups.includes(group.id)
                  ? "bg-[#1e40af] text-white font-bold"
                  : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <span className={cn(
                "transition-colors shrink-0",
                openGroups.includes(group.id) ? "text-white" : "text-slate-500 group-hover:text-slate-700"
              )}>{group.icon}</span>
              {!isCollapsed && (
                <>
                  <span className="flex-1 text-left tracking-tight">{group.label}</span>
                  <ChevronDown size={12} className={cn(
                    "transition-transform duration-300",
                    openGroups.includes(group.id) ? "rotate-180 opacity-80" : "opacity-40"
                  )} />
                </>
              )}
            </button>

            {!isCollapsed && openGroups.includes(group.id) && (
              <div className="mt-1 space-y-0.5">
                {group.subGroups?.map(sub => (
                  <div key={sub.label} className="mt-3">
                    <div className="pl-4 pr-3 py-1 text-[9px] font-bold tracking-[1.6px] uppercase text-slate-400">
                      {sub.label}
                    </div>
                    {sub.items.map(item => (
                      <button
                        key={item.id}
                        onClick={() => setActivePage(item.id)}
                        className={cn(
                          "w-full flex items-center gap-2 pl-4 pr-3 py-2 text-left text-xs transition-all rounded-xl",
                          activePage === item.id ? activeItemClass : inactiveItemClass
                        )}
                      >
                        {item.icon && <span className="shrink-0 opacity-60">{item.icon}</span>}
                        {item.label}
                      </button>
                    ))}
                  </div>
                ))}

                {group.items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    className={cn(
                      "w-full flex items-center gap-2 pl-4 pr-3 py-2 text-left text-xs transition-all rounded-xl",
                      activePage === item.id ? activeItemClass : inactiveItemClass
                    )}
                  >
                    {item.icon && <span className="shrink-0 opacity-60">{item.icon}</span>}
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="h-[1px] bg-slate-100 mx-4 shrink-0" />

      {/* User */}
      <div className="p-4 border-t border-slate-100 shrink-0 relative" ref={userMenuRef}>
        <div
          onClick={() => setShowUserMenu(!showUserMenu)}
          className={cn(
            "flex items-center gap-3 p-2 rounded-2xl transition-all hover:bg-slate-50 cursor-pointer group border border-transparent hover:border-slate-100",
            showUserMenu && "bg-slate-50 border-slate-100"
          )}
        >
          <div className="w-[40px] h-[40px] rounded-xl shrink-0 bg-slate-50 border border-slate-200 flex items-center justify-center font-display text-base text-accent-primary shadow-sm group-hover:border-accent-primary/30 transition-colors">
            JP
          </div>
          {!isCollapsed && (
            <>
              <div className="flex-1 min-width-0 overflow-hidden">
                <div className="text-[13px] font-bold text-text-primary truncate">Juliano Piassa</div>
                <div className="text-[10px] text-text-muted tracking-[0.5px] truncate font-medium">Dir. de Engenharia</div>
              </div>
              <div className={cn("p-1.5 rounded-lg hover:bg-white transition-colors text-text-muted", showUserMenu && "text-accent-primary")}>
                <MoreVertical size={14} />
              </div>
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
                "absolute bottom-full left-4 right-4 mb-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-[110] overflow-hidden",
                isCollapsed && "left-full ml-2 right-auto w-48 bottom-4"
              )}
            >
              <div className="p-3 border-b border-slate-100 bg-slate-50/50">
                <div className="text-[11px] font-black text-accent-primary uppercase tracking-widest mb-1">Conta Evolution</div>
                <div className="text-[10px] text-text-muted font-medium truncate">jpiassa@gmail.com</div>
              </div>
              <div className="p-2">
                <button
                  onClick={() => { setActivePage('perfil'); setShowUserMenu(false); }}
                  title="Ver Meu Perfil"
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
                >
                  <User size={14} />
                  <span>Meu Perfil</span>
                </button>
                <button
                  onClick={() => { setActivePage('usuarios'); setShowUserMenu(false); }}
                  title="Gerenciar Permissões"
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all"
                >
                  <Shield size={14} />
                  <span>Permissões</span>
                </button>
                <div className="h-[1px] bg-slate-100 my-2" />
                <button
                  title="Sair do Sistema"
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-red-500 hover:bg-red-50 transition-all font-bold"
                >
                  <LogOut size={14} />
                  <span>Sair do Sistema</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
