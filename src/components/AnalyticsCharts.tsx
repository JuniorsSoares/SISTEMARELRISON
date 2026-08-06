import React from 'react';
import { PieChart, CheckCircle2, Clock, Wallet } from 'lucide-react';
import { CommissionRecord } from '../types';
import { formatCurrency } from '../utils/formatters';

interface AnalyticsChartsProps {
  records: CommissionRecord[];
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ records }) => {
  const activeRecords = records.filter((r) => r.status !== 'cancelled');

  const totalCommValue = activeRecords.reduce((acc, curr) => acc + (curr.commissionValue || 0), 0) || 1;
  const paidCommValue = activeRecords.filter((r) => r.status === 'paid').reduce((acc, curr) => acc + (curr.commissionValue || 0), 0);
  const pendingCommValue = activeRecords.filter((r) => r.status === 'pending').reduce((acc, curr) => acc + (curr.commissionValue || 0), 0);

  const paidPercentage = Math.round((paidCommValue / totalCommValue) * 100);
  const pendingPercentage = Math.round((pendingCommValue / totalCommValue) * 100);

  // Rate breakdown (10% vs 30%)
  const rate10Count = activeRecords.filter((r) => r.commissionRate === 10).length;
  const rate30Count = activeRecords.filter((r) => r.commissionRate === 30).length;
  const rateOtherCount = activeRecords.filter((r) => r.commissionRate !== 10 && r.commissionRate !== 30).length;
  const totalCount = activeRecords.length || 1;

  return (
    <div id="analytics-section-container" className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
      {/* Resumo por Status de Pagamento */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-emerald-50 text-emerald-700 rounded-lg">
              <Wallet className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Status das Comissões
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
            {activeRecords.length} lançamentos
          </span>
        </div>

        <div className="space-y-3 pt-1">
          {/* Recebidas (Pagas) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-emerald-800 flex items-center">
                <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                Recebidas (Pagas)
              </span>
              <span className="text-emerald-700">{formatCurrency(paidCommValue)} ({paidPercentage}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(paidPercentage, 2)}%` }}
              />
            </div>
          </div>

          {/* A Receber (Pendentes) */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-amber-800 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" />
                A Receber (Pendentes)
              </span>
              <span className="text-amber-700">{formatCurrency(pendingCommValue)} ({pendingPercentage}%)</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-amber-500 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(pendingPercentage, 2)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Taxas Fixas (10% vs 30%) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
              <PieChart className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Distribuição de Taxa Fixa
            </h3>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          {/* 10% */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700">Taxa 10% ({rate10Count} comissões)</span>
              <span className="text-indigo-600">{Math.round((rate10Count / totalCount) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(Math.round((rate10Count / totalCount) * 100), 2)}%` }}
              />
            </div>
          </div>

          {/* 30% */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-700">Taxa 30% ({rate30Count} comissões)</span>
              <span className="text-emerald-600">{Math.round((rate30Count / totalCount) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(Math.round((rate30Count / totalCount) * 100), 2)}%` }}
              />
            </div>
          </div>

          {rateOtherCount > 0 ? (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>Outras Taxas ({rateOtherCount})</span>
                <span>{Math.round((rateOtherCount / totalCount) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-slate-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.max(Math.round((rateOtherCount / totalCount) * 100), 2)}%` }}
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

