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
}

interface SubGroup {
  label: string;
  items: NavItem[];
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ReactNode;
  items: NavItem[];
  subGroups?: SubGroup[];
}

function MoreVertical({ size, className }: { size: number; className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      className={className}>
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
        { id: 'dashboard',   label: 'Dashboard' },
        { id: 'indicadores', label: 'Indicadores' },
        { id: 'kanban',      label: 'Kanban' },
      ],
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
            { id: 'contas-pagar',      label: 'Contas a Pagar' },
            { id: 'fluxo-caixa',       label: 'Fluxo de Caixa' },
            { id: 'grafico-financeiro', label: 'Gráfico Financeiro' },
          ],
        },
        {
          label: 'Compras',
          items: [
            { id: 'pedido-compra', label: 'Pedido de Compra' },
            { id: 'orcamentos',    label: 'Orçamentos' },
          ],
        },
        {
          label: 'Faturamento',
          items: [
            { id: 'contas-receber', label: 'Contas a Receber' },
          ],
        },
        {
          label: 'Contabilidade',
          items: [
            { id: 'certificados', label: 'Certificados e Certidões' },
          ],
        },
      ],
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
            { id: 'projetos',                    label: 'Projetos' },
            { id: 'compatibilizacao',            label: 'Compatibilização' },
            { id: 'orcamentos-eng',              label: 'Orçamentos' },
            { id: 'cronograma-fisico',           label: 'Cronograma Físico' },
            { id: 'cronograma-fisico-financeiro', label: 'Cronograma Físico-Financeiro' },
          ],
        },
        {
          label: 'Gráficos',
          items: [
            { id: 'gantt',          label: 'Gantt' },
            { id: 'curva-s',        label: 'Curva S' },
            { id: 'curva-abc',      label: 'Curva ABC' },
            { id: 'desempenho-pxr', label: 'Desempenho P x R' },
            { id: 'histograma',     label: 'Histograma' },
            { id: 'produtividade',  label: 'Produtividade' },
          ],
        },
        {
          label: 'Diário de Obra RDO',
          items: [
            { id: 'rdo',          label: 'Gerenciar RDO' },
            { id: 'rdorelatorio', label: 'Relatórios' },
          ],
        },
        {
          label: 'Controladoria',
          items: [
            { id: 'controle-qualidade', label: 'Controle de Qualidade' },
            { id: 'controle-tecnico',   label: 'Controle Técnico' },
            { id: 'medicoes',           label: 'Medições' },
          ],
        },
        {
          label: 'Almoxarifado',
          items: [
            { id: 'almoxarifado',      label: 'Estoque' },
            { id: 'relatorio-estoque', label: 'Relatório de Estoque' },
          ],
        },
        {
          label: 'Segurança SESMT',
          items: [
            { id: 'ficha-epis', label: 'Ficha de EPIs' },
            { id: 'dds',        label: 'DDS' },
            { id: 'risco-zero', label: 'Risco Zero' },
            { id: 'cat',        label: 'CAT' },
            { id: 'pgr',        label: 'PGR' },
            { id: 'pcmso',      label: 'PCMSO' },
            { id: 'ltcat',      label: 'LTCAT' },
            { id: 'pgrcc',      label: 'PGRCC' },
          ],
        },
      ],
    },
    {
      id: 'configuracoes',
      label: 'Configurações',
      icon: <Settings size={18} />,
      subGroups: [
        {
          label: 'Corporativo',
          items: [
            { id: 'empresas', label: 'Empresas' },
          ],
        },
        {
          label: 'RH',
          items: [
            { id: 'colaboradores', label: 'Colaboradores' },
            { id: 'funcoes',       label: 'Funções' },
          ],
        },
      ],
      items: [
        { id: 'cdc',                 label: 'Centro de Custos' },
        { id: 'insumos',             label: 'Insumos' },
        { id: 'obras',               label: 'Obras' },
        { id: 'ativos-operacionais', label: 'Ativos Operacionais' },
        { id: 'planos-assinatura',   label: 'Planos de Assinatura' },
        { id: 'configuracoes-geral', label: 'Configurações' },
      ],
    },
  ];

  const itemBase = "w-full text-left px-3 py-[7px] rounded-lg text-[13px] transition-colors duration-150";
  const itemActive = "bg-slate-100 text-slate-900 font-semibold";
  const itemInactive = "text-slate-500 hover:bg-slate-50 hover:text-slate-800";

  function NavItemButton({ item }: { item: NavItem }) {
    return (
      <button
        key={item.id}
        onClick={() => setActivePage(item.id)}
        className={cn(itemBase, activePage === item.id ? itemActive : itemInactive)}
      >
        {item.label}
      </button>
    );
  }

  return (
    <aside className={cn(
      "fixed left-0 top-0 bottom-0 z-[100] bg-white border-r border-slate-200 flex flex-col transition-all duration-300",
      isCollapsed ? "w-[64px]" : "w-[260px]"
    )}>
      {/* Brand */}
      <div className="h-[64px] border-b border-slate-100 flex items-center px-4 gap-3 relative shrink-0">
        <div className="w-[36px] h-[36px] shrink-0 bg-gradient-to-br from-accent-primary to-[#1e40af] rounded-lg flex items-center justify-center font-display text-base text-white tracking-wider shadow-md shadow-accent-primary/20">
          EV
        </div>
        {!isCollapsed && (
          <div className="overflow-hidden">
            <div className="font-display text-[18px] tracking-[2px] text-accent-primary leading-none uppercase">Construflow</div>
            <div className="text-[9px] text-slate-400 tracking-[1.5px] uppercase mt-0.5 font-semibold">Gestão de Obras</div>
          </div>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setIsCollapsed(!isCollapsed); }}
          title={isCollapsed ? "Expandir" : "Recolher"}
          className="absolute top-1/2 right-[-12px] -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all z-[101] shadow-sm"
        >
          <ChevronLeft size={13} className={cn("transition-transform duration-300", isCollapsed && "rotate-180")} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin px-2">
        {navGroups.map(group => {
          const isOpen = openGroups.includes(group.id);
          return (
            <div key={group.id} className="mb-0.5">
              {/* Group header */}
              <button
                onClick={() => toggleGroup(group.id)}
                className={cn(
                  "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150 group",
                  isOpen ? "text-slate-900 bg-slate-50" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <span className={cn("shrink-0 transition-colors", isOpen ? "text-accent-primary" : "text-slate-400 group-hover:text-slate-600")}>
                  {group.icon}
                </span>
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-left">{group.label}</span>
                    <ChevronDown size={14} className={cn("transition-transform duration-200 text-slate-400", isOpen && "rotate-180")} />
                  </>
                )}
              </button>

              {/* Expanded content */}
              {!isCollapsed && isOpen && (
                <div className="mt-0.5 ml-2 pl-3 border-l border-slate-100">
                  {/* subGroups first */}
                  {group.subGroups?.map(sub => (
                    <div key={sub.label} className="mt-3 first:mt-2">
                      <p className="px-3 mb-1 text-[10px] font-bold tracking-[1.4px] uppercase text-slate-400 select-none">
                        {sub.label}
                      </p>
                      {sub.items.map(item => <NavItemButton key={item.id} item={item} />)}
                    </div>
                  ))}
                  {/* flat items */}
                  {group.items.length > 0 && (
                    <div className="mt-3 first:mt-2">
                      {group.items.map(item => <NavItemButton key={item.id} item={item} />)}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="h-px bg-slate-100 mx-3 shrink-0" />

      {/* User */}
      <div className="p-3 shrink-0 relative" ref={userMenuRef}>
        <div
          onClick={() => setShowUserMenu(!showUserMenu)}
          className={cn(
            "flex items-center gap-3 px-2 py-2 rounded-xl cursor-pointer transition-colors hover:bg-slate-50 border border-transparent",
            showUserMenu && "bg-slate-50 border-slate-100"
          )}
        >
          <div className="w-[34px] h-[34px] rounded-lg shrink-0 bg-slate-100 border border-slate-200 flex items-center justify-center font-display text-sm text-accent-primary">
            JP
          </div>
          {!isCollapsed && (
            <>
              <div className="flex-1 overflow-hidden">
                <div className="text-[12px] font-semibold text-slate-800 truncate">Juliano Piassa</div>
                <div className="text-[10px] text-slate-400 truncate">Dir. de Engenharia</div>
              </div>
              <MoreVertical size={14} className={cn("text-slate-400 shrink-0", showUserMenu && "text-accent-primary")} />
            </>
          )}
        </div>

        <AnimatePresence>
          {showUserMenu && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.12 }}
              className={cn(
                "absolute bottom-full left-3 right-3 mb-2 bg-white border border-slate-200 rounded-xl shadow-lg z-[110] overflow-hidden",
                isCollapsed && "left-full ml-2 right-auto w-48 bottom-3"
              )}
            >
              <div className="px-3 py-2.5 border-b border-slate-100">
                <div className="text-[10px] font-bold text-accent-primary uppercase tracking-widest">Conta Evolution</div>
                <div className="text-[11px] text-slate-500 mt-0.5 truncate">jpiassa@gmail.com</div>
              </div>
              <div className="p-1.5">
                <button
                  onClick={() => { setActivePage('perfil'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <User size={13} /> Meu Perfil
                </button>
                <button
                  onClick={() => { setActivePage('usuarios'); setShowUserMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                >
                  <Shield size={13} /> Permissões
                </button>
                <div className="h-px bg-slate-100 my-1" />
                <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[12px] text-red-500 hover:bg-red-50 transition-colors font-semibold">
                  <LogOut size={13} /> Sair do Sistema
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
