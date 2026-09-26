import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CaseProvider } from './context/CaseContext';
import { Sidebar } from './components/common/Sidebar';
import { Header } from './components/common/Header';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// Pages
import { Dashboard } from './pages/Dashboard';
import { AddressInvestigation } from './pages/AddressInvestigation';
import { TransactionInvestigation } from './pages/TransactionInvestigation';
import { BlockInvestigation } from './pages/BlockInvestigation';
import { EntityIntelligence } from './pages/EntityIntelligence';
import { ClusterExplorer } from './pages/ClusterExplorer';
import { GraphExplorerPage } from './pages/GraphExplorerPage';
import { FundFlowPage } from './pages/FundFlowPage';
import { TimelinePage } from './pages/TimelinePage';
import { RiskAnalyticsPage } from './pages/RiskAnalyticsPage';
import { CasesPage } from './pages/CasesPage';
import { CaseDetailPage } from './pages/CaseDetailPage';
import { EvidenceVaultPage } from './pages/EvidenceVaultPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReportDetailPage } from './pages/ReportDetailPage';
import { BlockchainDataPage } from './pages/BlockchainDataPage';
import { DataSourcesPage } from './pages/DataSourcesPage';
import { SystemHealthPage } from './pages/SystemHealthPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';
import { DataPlatformPage } from './pages/DataPlatformPage';
import { ModelLabPage } from './pages/ModelLabPage';
import { BenchmarkLabPage } from './pages/BenchmarkLabPage';
import { AiCopilotPage } from './pages/AiCopilotPage';
import { DataQualityLineagePage } from './pages/DataQualityLineagePage';
import { LiveNetworkPage } from './pages/LiveNetworkPage';
import { PatternRecognitionPage } from './pages/PatternRecognitionPage';

export default function App() {
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <AuthProvider>
      <CaseProvider>
        <Router>
          <div id="chaintrace-app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-row overflow-x-hidden font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
            {/* Left Global Navigation Sidebar */}
            <Sidebar />

            {/* Main Application Area */}
            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
              <Header onOpenSearch={() => setIsSearchOpen(true)} />

              {/* Dynamic Routed Views */}
              <main id="main-content-canvas" className="flex-1 pb-16">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/investigate/address" element={<AddressInvestigation />} />
                  <Route path="/investigate/transaction" element={<TransactionInvestigation />} />
                  <Route path="/investigate/block" element={<BlockInvestigation />} />
                  <Route path="/forensics/clusters" element={<ClusterExplorer />} />
                  <Route path="/forensics/patterns" element={<PatternRecognitionPage />} />
                  <Route path="/forensics/graph" element={<GraphExplorerPage />} />
                  <Route path="/forensics/fund-flow" element={<FundFlowPage />} />
                  <Route path="/forensics/timeline" element={<TimelinePage />} />
                  <Route path="/forensics/risk" element={<RiskAnalyticsPage />} />
                  <Route path="/cases" element={<CasesPage />} />
                  <Route path="/cases/:id" element={<CaseDetailPage />} />
                  <Route path="/cases/evidence" element={<EvidenceVaultPage />} />
                  <Route path="/cases/reports" element={<ReportsPage />} />
                  <Route path="/cases/reports/:id" element={<ReportDetailPage />} />
                  <Route path="/data/blockchain" element={<BlockchainDataPage />} />
                  <Route path="/data/entities" element={<EntityIntelligence />} />
                  <Route path="/data/sources" element={<DataSourcesPage />} />
                  <Route path="/system/health" element={<SystemHealthPage />} />
                  <Route path="/system/audit-logs" element={<AuditLogsPage />} />
                  <Route path="/system/settings" element={<SettingsPage />} />

                  {/* 15B Omniscale Platform & MLOps Routes */}
                  <Route path="/platform/data-lake" element={<DataPlatformPage />} />
                  <Route path="/platform/models" element={<ModelLabPage />} />
                  <Route path="/platform/benchmarks" element={<BenchmarkLabPage />} />
                  <Route path="/platform/ai-copilot" element={<AiCopilotPage />} />
                  <Route path="/platform/quality-lineage" element={<DataQualityLineagePage />} />
                  <Route path="/network/live" element={<LiveNetworkPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
            </div>

            {/* Global Search Modal */}
            <GlobalSearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
            />
          </div>
        </Router>
      </CaseProvider>
    </AuthProvider>
  );
}
