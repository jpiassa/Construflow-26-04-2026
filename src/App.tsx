/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Sidebar } from '@/src/components/layout/Sidebar';
import { Header } from '@/src/components/layout/Header';
import { DashboardView } from '@/src/components/views/Dashboard';
import { IndicadoresView } from '@/src/components/views/Indicadores';
import { KanbanView } from '@/src/components/views/Kanban';
import { ObrasView } from '@/src/components/views/Obras';
import { EmpresasView } from '@/src/components/views/Empresas';
import { ColaboradoresView } from '@/src/components/views/Colaboradores';
import { FuncoesView } from '@/src/components/views/Funcoes';
import { AlmoxarifadoView } from '@/src/components/views/Almoxarifado';
import { MaquinasView } from '@/src/components/views/Maquinas';
import { EquipamentosView } from '@/src/components/views/Equipamentos';
import { FerramentasView } from '@/src/components/views/Ferramentas';
import { CDCView } from '@/src/components/views/CDC';
import { PlanningView } from '@/src/components/views/Planning';
import { RDOView } from '@/src/components/views/RDO';
import { RDORelatorioView } from '@/src/components/views/RDORelatorio';
import { RDOEntryView } from '@/src/components/views/RDOEntry';
import { RDOMensalView } from '@/src/components/views/RDOMensal';
import { ClimaView } from '@/src/components/views/Clima';
import { NotificacoesView } from '@/src/components/views/Notificacoes';
import { ContasAPagarView } from '@/src/components/views/ContasAPagar';
import { FluxoCaixaView } from '@/src/components/views/FluxoCaixa';
import { ContasAReceberView } from '@/src/components/views/ContasAReceber';
import { Page } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { WeatherData, fetchWeatherByCity } from '@/src/services/weatherService';
import { AuthProvider, useAuth } from '@/src/contexts/AuthContext';
import { Login } from '@/src/components/auth/Login';
import { ErrorBoundary } from '@/src/components/common/ErrorBoundary';
import { db } from '@/src/lib/firebase';
import { doc, getDocFromServer } from 'firebase/firestore';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. The client is offline.");
    }
  }
}

const INITIAL_NOTIFICATIONS = [
  { 
    id: 1, 
    title: 'Nova Empresa Cadastrada', 
    description: 'Evolution Empreendimentos foi adicionada ao sistema.', 
    time: 'há 5 min', 
    type: 'info',
    sender: 'Sistema',
    isRead: false
  },
  { 
    id: 2, 
    title: 'Obra em Atraso', 
    description: 'A obra "Edifício Horizonte" ultrapassou o prazo previsto.', 
    time: 'há 2 horas', 
    type: 'warning',
    sender: 'Eng. Ricardo',
    isRead: false
  },
  { 
    id: 3, 
    title: 'Relatório Gerado', 
    description: 'O relatório mensal de produtividade está disponível.', 
    time: 'há 4 horas', 
    type: 'success',
    sender: 'Financeiro',
    isRead: true
  },
];

export default function App() {
  useEffect(() => {
    testConnection();
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}

function AppContent() {
  const { user, loading } = useAuth();
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [selectedObraId, setSelectedObraId] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>(['gerenciamento']);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [breadcrumbExtra, setBreadcrumbExtra] = useState<string | null>(null);
  const [planningResetKey, setPlanningResetKey] = useState(0);

  useEffect(() => {
    const initWeather = async () => {
      try {
        const data = await fetchWeatherByCity('Curitiba');
        setWeatherData(data);
      } catch (error) {
        console.error('Error fetching initial weather:', error);
      }
    };
    initWeather();
  }, []);

  const toggleGroup = (id: string) => {
    setOpenGroups(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);
  };

  const [editingRdo, setEditingRdo] = useState<any>(null);

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardView setActivePage={setActivePage} selectedObraId={selectedObraId} setSelectedObraId={setSelectedObraId} />;
      case 'indicadores':
        return <IndicadoresView />;
      case 'kanban':
        return <KanbanView />;
      case 'obras':
        return <ObrasView setActivePage={setActivePage} setSelectedObraId={setSelectedObraId} />;
      case 'empresas':
        return <EmpresasView />;
      case 'colaboradores':
        return <ColaboradoresView />;
      case 'funcoes':
        return <FuncoesView />;
      case 'almoxarifado':
        return <AlmoxarifadoView />;
      case 'maquinas':
        return <MaquinasView />;
      case 'equipamentos':
        return <EquipamentosView />;
      case 'ferramentas':
        return <FerramentasView />;
      case 'cdc':
        return <CDCView />;
      case 'planejamento':
        return <PlanningView setBreadcrumbExtra={setBreadcrumbExtra} resetKey={planningResetKey} />;
      case 'rdo':
        return <RDOView setActivePage={setActivePage} setEditingRdo={setEditingRdo} />;
      case 'rdorelatorio':
        return <RDORelatorioView setActivePage={setActivePage} />;
      case 'rdo-entry':
        return <RDOEntryView setActivePage={setActivePage} editingRdo={editingRdo} setEditingRdo={setEditingRdo} />;
      case 'rdo-mensal':
        return <RDOMensalView setActivePage={setActivePage} />;
      case 'clima':
        return <ClimaView setActivePage={setActivePage} weatherData={weatherData} setWeatherData={setWeatherData} />;
      case 'notificacoes':
        return <NotificacoesView notifications={notifications} setNotifications={setNotifications} />;
      case 'contas-a-pagar':
        return <ContasAPagarView />;
      case 'fluxo-caixa':
        return <FluxoCaixaView />;
      case 'contas-a-receber':
        return <ContasAReceberView />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-[60vh] text-text-muted">
            <div className="text-4xl mb-4">🚧</div>
            <h2 className="text-xl font-display tracking-widest uppercase">Página em Construção</h2>
            <p className="text-sm mt-2">A funcionalidade "{activePage}" está sendo implementada.</p>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="flex min-h-screen bg-bg text-text-primary overflow-hidden font-sans">
      <Sidebar 
        activePage={activePage} 
        setActivePage={setActivePage} 
        isCollapsed={isSidebarCollapsed} 
        setIsCollapsed={setIsSidebarCollapsed}
        openGroups={openGroups}
        toggleGroup={toggleGroup}
      />

      <div className={cn(
        "flex-1 flex flex-col transition-all duration-300",
        isSidebarCollapsed ? "md:ml-[72px]" : "md:ml-[270px]"
      )}>
        <Header 
          activePage={activePage} 
          setActivePage={setActivePage} 
          weatherData={weatherData}
          setWeatherData={setWeatherData}
          notifications={notifications}
          setNotifications={setNotifications}
          breadcrumbExtra={breadcrumbExtra}
          onBreadcrumbClick={(page) => {
            if (page === 'planejamento') {
              setPlanningResetKey(prev => prev + 1);
            }
            setActivePage(page);
          }}
        />

        <main className="flex-1 p-8 overflow-y-auto relative z-10 scrollbar-thin scrollbar-thumb-slate-200">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
}
