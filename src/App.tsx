/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Database, PieChart, Wallet, RefreshCw, CheckCircle2 } from 'lucide-react';
import { CommissionRecord, FilterOptions, CommissionStatus } from './types';
import { dbService } from './lib/storage';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { CommissionList } from './components/CommissionList';
import { CommissionFormModal } from './components/CommissionFormModal';
import { DatabaseModal } from './components/DatabaseModal';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { ConfirmModal } from './components/ConfirmModal';

export default function App() {
  const [records, setRecords] = useState<CommissionRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingRecord, setEditingRecord] = useState<CommissionRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<CommissionRecord | null>(null);
  const [isDbModalOpen, setIsDbModalOpen] = useState<boolean>(false);
  const [showAnalytics, setShowAnalytics] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    status: 'all',
    dateRange: 'all',
    sortBy: 'date_desc',
  });

  // Load records from IndexedDB / LocalStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const data = await dbService.getAll();
        setRecords(data);
      } catch (err) {
        console.error('Erro ao carregar banco de dados:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Save or update record
  const handleSaveRecord = async (record: CommissionRecord) => {
    await dbService.save(record);
    const updated = await dbService.getAll();
    setRecords(updated);
    showToast(editingRecord ? 'Comissão atualizada!' : 'Comissão salva com sucesso!');
    setEditingRecord(null);
  };

  // Delete record trigger
  const handleDeleteRecord = (id: string) => {
    const target = records.find((r) => r.id === id);
    if (target) {
      setDeletingRecord(target);
    }
  };

  // Confirm delete execution
  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    const updated = await dbService.delete(deletingRecord.id);
    setRecords(updated);
    showToast(`Comissão de ${deletingRecord.name} excluída.`);
    setDeletingRecord(null);
  };

  // Toggle status
  const handleToggleStatus = async (id: string, newStatus: CommissionStatus) => {
    const target = records.find((r) => r.id === id);
    if (target) {
      const updatedRecord: CommissionRecord = { ...target, status: newStatus };
      await dbService.save(updatedRecord);
      const updated = await dbService.getAll();
      setRecords(updated);
      showToast(newStatus === 'paid' ? 'Comissão marcada como PAGA! 🎉' : 'Status alterado para pendente.');
    }
  };

  // Edit record
  const handleOpenEdit = (record: CommissionRecord) => {
    setEditingRecord(record);
    setIsFormOpen(true);
  };

  // Open Form for new
  const handleOpenNew = () => {
    setEditingRecord(null);
    setIsFormOpen(true);
  };

  // Import backup or reset
  const handleImportRecords = async (newRecords: CommissionRecord[]) => {
    await dbService.saveAll(newRecords);
    setRecords(newRecords);
    showToast('Banco de dados importado!');
  };

  const handleResetData = async () => {
    await dbService.clearAll();
    const data = await dbService.getAll();
    setRecords(data);
    showToast('Dados de exemplo restaurados!');
  };

  return (
    <div id="main-app-wrapper" className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased pb-20 md:pb-8">
      {/* Toast notification */}
      {toastMessage && (
        <div id="toast-notification" className="fixed top-4 right-4 z-50 bg-indigo-600 text-white font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center space-x-2 animate-in slide-in-from-top-2 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-300" />
          <span className="text-xs sm:text-sm">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <Header
        onOpenForm={handleOpenNew}
        onOpenDatabase={() => setIsDbModalOpen(true)}
        onToggleAnalytics={() => setShowAnalytics(!showAnalytics)}
        showAnalytics={showAnalytics}
        recordsCount={records.length}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-3 sm:py-5 space-y-4">
        {/* Loading Spinner */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
            <p className="text-sm font-semibold text-slate-500">Carregando comissões...</p>
          </div>
        ) : (
          <>
            {/* Metric Summary Overview Cards */}
            <StatsOverview records={records} />

            {/* Optional Analytics Charts Section */}
            {showAnalytics && <AnalyticsCharts records={records} />}

            {/* Commission List Section */}
            <CommissionList
              records={records}
              filters={filters}
              onFilterChange={setFilters}
              onEdit={handleOpenEdit}
              onDelete={handleDeleteRecord}
              onToggleStatus={handleToggleStatus}
              onOpenForm={handleOpenNew}
            />
          </>
        )}
      </main>

      {/* Mobile Floating Action Button (FAB) */}
      <div className="fixed bottom-16 right-4 z-40 md:hidden">
        <button
          id="mobile-fab-btn"
          onClick={handleOpenNew}
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg flex items-center justify-center transition-transform active:scale-90 border-2 border-white"
          title="Nova Comissão"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav id="mobile-bottom-nav" className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 md:hidden px-4 py-1.5 flex items-center justify-around">
        <button
          onClick={() => setShowAnalytics(false)}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold py-1 px-3 rounded-lg ${
            !showAnalytics ? 'text-indigo-600' : 'text-slate-400'
          }`}
        >
          <Wallet className="w-5 h-5" />
          <span>Comissões</span>
        </button>

        <button
          onClick={() => setShowAnalytics(!showAnalytics)}
          className={`flex flex-col items-center space-y-0.5 text-[10px] font-bold py-1 px-3 rounded-lg ${
            showAnalytics ? 'text-indigo-600' : 'text-slate-400'
          }`}
        >
          <PieChart className="w-5 h-5" />
          <span>Gráficos</span>
        </button>

        <button
          onClick={() => setIsDbModalOpen(true)}
          className="flex flex-col items-center space-y-0.5 text-[10px] font-bold text-slate-400 py-1 px-3"
        >
          <Database className="w-5 h-5 text-indigo-600" />
          <span>Banco</span>
        </button>
      </nav>

      {/* Form Modal (Add/Edit) */}
      <CommissionFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveRecord}
        initialRecord={editingRecord}
      />

      {/* Database Modal (Backup/Export/Import) */}
      <DatabaseModal
        isOpen={isDbModalOpen}
        onClose={() => setIsDbModalOpen(false)}
        records={records}
        onImportRecords={handleImportRecords}
        onResetData={handleResetData}
      />

      {/* Custom Confirm Modal for Deletion */}
      <ConfirmModal
        isOpen={Boolean(deletingRecord)}
        title="Excluir Comissão"
        message={
          deletingRecord
            ? `Tem certeza que deseja excluir o registro de ${deletingRecord.name}? Esta ação não poderá ser desfeita.`
            : ''
        }
        confirmLabel="Excluir Registro"
        cancelLabel="Cancelar"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onClose={() => setDeletingRecord(null)}
      />
    </div>
  );
}
