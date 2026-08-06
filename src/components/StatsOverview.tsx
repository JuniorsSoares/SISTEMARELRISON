import React from 'react';
import { DollarSign, Clock, CheckCircle2, TrendingUp } from 'lucide-react';
import { CommissionRecord } from '../types';
import { formatCurrency } from '../utils/formatters';

interface StatsOverviewProps {
  records: CommissionRecord[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ records }) => {
  const activeRecords = records.filter((r) => r.status !== 'cancelled');

  const totalSales = activeRecords.reduce((acc, curr) => acc + (curr.saleValue || 0), 0);
  const totalCommission = activeRecords.reduce((acc, curr) => acc + (curr.commissionValue || 0), 0);

  const paidCommission = records
    .filter((r) => r.status === 'paid')
    .reduce((acc, curr) => acc + (curr.commissionValue || 0), 0);

  const pendingCommission = records
    .filter((r) => r.status === 'pending')
    .reduce((acc, curr) => acc + (curr.commissionValue || 0), 0);

  return (
    <div id="stats-overview-container" className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 mb-4">
      {/* Total Comissões */}
      <div id="stat-total-commission-card" className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-slate-500">Total Comissões</span>
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            {formatCurrency(totalCommission)}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {activeRecords.length} lançamentos
          </p>
        </div>
      </div>

      {/* Comissões Pendentes (A Receber) */}
      <div id="stat-pending-commission-card" className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-amber-800">A Receber</span>
          <div className="p-1.5 rounded-lg bg-amber-100 text-amber-700">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-black text-amber-900 tracking-tight">
            {formatCurrency(pendingCommission)}
          </div>
          <p className="text-[11px] text-amber-700/80 font-medium mt-0.5">
            {records.filter((r) => r.status === 'pending').length} pendentes
          </p>
        </div>
      </div>

      {/* Comissões Pagas */}
      <div id="stat-paid-commission-card" className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-bold text-emerald-800">Comissões Pagas</span>
          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-black text-emerald-900 tracking-tight">
            {formatCurrency(paidCommission)}
          </div>
          <p className="text-[11px] text-emerald-700/80 font-medium mt-0.5">
            {records.filter((r) => r.status === 'paid').length} pagos
          </p>
        </div>
      </div>

      {/* Total das Vendas */}
      <div id="stat-total-sales-card" className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-xs">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold text-slate-500">Total em Vendas</span>
          <div className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <div>
          <div className="text-lg sm:text-xl font-bold text-slate-800 tracking-tight">
            {formatCurrency(totalSales)}
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Volume negociado
          </p>
        </div>
      </div>
    </div>
  );
};
