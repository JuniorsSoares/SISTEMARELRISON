import React from 'react';
import { Database, Plus, PieChart, Wallet } from 'lucide-react';

interface HeaderProps {
  onOpenForm: () => void;
  onOpenDatabase: () => void;
  onToggleAnalytics: () => void;
  showAnalytics: boolean;
  recordsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenForm,
  onOpenDatabase,
  onToggleAnalytics,
  showAnalytics,
  recordsCount,
}) => {
  return (
    <header id="header-container" className="bg-white text-slate-900 sticky top-0 z-30 shadow-xs border-b border-slate-200">
      <div className="max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3">
        <div className="flex items-center justify-between">
          {/* Logo & Title */}
          <div className="flex items-center space-x-2.5">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 leading-tight">
                Comissões
              </h1>
              <p className="text-[11px] text-slate-500 font-medium">
                {recordsCount} {recordsCount === 1 ? 'registro' : 'registros'} salvos
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {/* Database button */}
            <button
              id="db-status-btn"
              onClick={onOpenDatabase}
              className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center space-x-1"
              title="Banco de Dados Local"
            >
              <Database className="w-4 h-4 text-indigo-600" />
              <span className="hidden sm:inline">Banco</span>
            </button>

            {/* Analytics button */}
            <button
              id="analytics-toggle-btn"
              onClick={onToggleAnalytics}
              className={`p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold transition-colors flex items-center space-x-1 ${
                showAnalytics
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
              title="Gráficos"
            >
              <PieChart className="w-4 h-4 text-indigo-600" />
              <span className="hidden sm:inline">Relatórios</span>
            </button>

            {/* Nova Comissão Button */}
            <button
              id="add-commission-header-btn"
              onClick={onOpenForm}
              className="flex items-center space-x-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Nova Comissão</span>
              <span className="sm:hidden">Nova</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
