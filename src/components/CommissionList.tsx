import React from 'react';
import { 
  Search, 
  Check, 
  Edit3, 
  Trash2, 
  Calendar, 
  User, 
  CheckCircle2, 
  Clock, 
  XCircle,
  ArrowUpDown,
  Plus
} from 'lucide-react';
import { CommissionRecord, FilterOptions, CommissionStatus } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';

interface CommissionListProps {
  records: CommissionRecord[];
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  onEdit: (record: CommissionRecord) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, newStatus: CommissionStatus) => void;
  onOpenForm: () => void;
}

export const CommissionList: React.FC<CommissionListProps> = ({
  records,
  filters,
  onFilterChange,
  onEdit,
  onDelete,
  onToggleStatus,
  onOpenForm,
}) => {
  // Filter & Sort Logic
  const filteredRecords = records.filter((record) => {
    // Search query
    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matchName = record.name.toLowerCase().includes(q);
      const matchNotes = (record.notes || '').toLowerCase().includes(q);
      if (!matchName && !matchNotes) return false;
    }

    // Status filter
    if (filters.status !== 'all' && record.status !== filters.status) {
      return false;
    }

    // Date Range filter
    if (filters.dateRange !== 'all') {
      const recordDate = new Date(record.date + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (filters.dateRange === 'today') {
        const todayStr = today.toISOString().split('T')[0];
        if (record.date !== todayStr) return false;
      } else if (filters.dateRange === 'this_week') {
        const firstDayOfWeek = new Date(today);
        firstDayOfWeek.setDate(today.getDate() - today.getDay());
        if (recordDate < firstDayOfWeek) return false;
      } else if (filters.dateRange === 'this_month') {
        if (recordDate.getMonth() !== today.getMonth() || recordDate.getFullYear() !== today.getFullYear()) {
          return false;
        }
      }
    }

    return true;
  });

  // Sorting
  const sortedRecords = [...filteredRecords].sort((a, b) => {
    if (filters.sortBy === 'date_desc') {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    }
    if (filters.sortBy === 'date_asc') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    if (filters.sortBy === 'value_desc') {
      return b.commissionValue - a.commissionValue;
    }
    if (filters.sortBy === 'value_asc') {
      return a.commissionValue - b.commissionValue;
    }
    if (filters.sortBy === 'name') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  const getStatusBadge = (status: CommissionStatus) => {
    switch (status) {
      case 'paid':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
            Pago
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5 mr-1 text-amber-600" />
            Pendente
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />
            Cancelado
          </span>
        );
    }
  };

  return (
    <div id="commission-list-container" className="space-y-3">
      {/* Controls Header: Search & Filter Tabs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row gap-2 sm:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              id="search-commissions-input"
              type="text"
              value={filters.search}
              onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
              placeholder="Buscar por nome ou observação..."
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
            />
          </div>

          {/* Sorting Dropdown */}
          <div className="flex items-center space-x-2">
            <div className="relative flex-1 sm:w-48">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <select
                id="sort-commissions-select"
                value={filters.sortBy}
                onChange={(e) => onFilterChange({ ...filters, sortBy: e.target.value as any })}
                className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600 appearance-none font-medium"
              >
                <option value="date_desc">Mais Recentes</option>
                <option value="date_asc">Mais Antigos</option>
                <option value="value_desc">Maior Comissão</option>
                <option value="value_asc">Menor Comissão</option>
                <option value="name">Nome (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Filter Pills / Status Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          {/* Status Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5 max-w-full no-scrollbar">
            <button
              onClick={() => onFilterChange({ ...filters, status: 'all' })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filters.status === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos ({records.length})
            </button>
            <button
              onClick={() => onFilterChange({ ...filters, status: 'pending' })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filters.status === 'pending'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pendentes ({records.filter((r) => r.status === 'pending').length})
            </button>
            <button
              onClick={() => onFilterChange({ ...filters, status: 'paid' })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filters.status === 'paid'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Pagos ({records.filter((r) => r.status === 'paid').length})
            </button>
          </div>

          {/* Period Quick Select */}
          <div className="flex items-center space-x-1 text-xs">
            <select
              value={filters.dateRange}
              onChange={(e) => onFilterChange({ ...filters, dateRange: e.target.value as any })}
              className="bg-slate-100 border border-slate-200 text-slate-700 text-xs rounded-xl px-2.5 py-1.5 font-medium focus:outline-none"
            >
              <option value="all">Todo o Período</option>
              <option value="today">Hoje</option>
              <option value="this_week">Esta Semana</option>
              <option value="this_month">Este Mês</option>
            </select>
          </div>
        </div>
      </div>

      {/* List Count Header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
          Lista de Comissões ({sortedRecords.length})
        </h3>
        {filters.search || filters.status !== 'all' || filters.dateRange !== 'all' ? (
          <button
            onClick={() => onFilterChange({ search: '', status: 'all', dateRange: 'all', sortBy: 'date_desc' })}
            className="text-xs text-indigo-600 font-semibold hover:underline"
          >
            Limpar Filtros
          </button>
        ) : null}
      </div>

      {/* Empty State */}
      {sortedRecords.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <p className="text-slate-800 font-bold text-sm">
            Nenhuma comissão encontrada.
          </p>
          <p className="text-xs text-slate-500">
            Crie um novo registro ou mude os filtros de pesquisa.
          </p>
          <button
            onClick={onOpenForm}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-all shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1" />
            Cadastrar Comissão
          </button>
        </div>
      ) : (
        <>
          {/* MOBILE CARDS LAYOUT */}
          <div className="grid grid-cols-1 md:hidden gap-2.5">
            {sortedRecords.map((record) => (
              <div
                key={record.id}
                id={`commission-card-${record.id}`}
                className="bg-white border border-slate-200 rounded-2xl p-3.5 space-y-2.5 shadow-xs transition-all active:bg-slate-50/50"
              >
                {/* Header of card: Name & Status */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <User className="w-4 h-4 text-indigo-600 shrink-0" />
                      <h4 className="font-bold text-slate-900 text-base leading-snug">{record.name}</h4>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5">
                      <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1 text-slate-400" />
                        {formatDate(record.date)}
                      </span>
                      <span>•</span>
                      <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md text-[11px]">
                        Comissão: {record.commissionRate}%
                      </span>
                    </div>
                  </div>

                  <div>{getStatusBadge(record.status)}</div>
                </div>

                {/* Values row */}
                <div className="bg-slate-50 rounded-xl p-2.5 flex items-center justify-between border border-slate-100">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 block">Valor da Venda</span>
                    <span className="text-sm font-semibold text-slate-700">{formatCurrency(record.saleValue)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-emerald-700 block">Comissão ({record.commissionRate}%)</span>
                    <span className="text-base font-black text-emerald-600">{formatCurrency(record.commissionValue)}</span>
                  </div>
                </div>

                {/* Notes if any */}
                {record.notes ? (
                  <p className="text-xs text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
                    {record.notes}
                  </p>
                ) : null}

                {/* Action buttons footer */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  {/* Quick toggle paid status button */}
                  {record.status === 'pending' ? (
                    <button
                      onClick={() => onToggleStatus(record.id, 'paid')}
                      className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 transition-all active:scale-95 min-h-[38px]"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      Marcar como Pago
                    </button>
                  ) : record.status === 'paid' ? (
                    <button
                      onClick={() => onToggleStatus(record.id, 'pending')}
                      className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all"
                    >
                      Voltar p/ Pendente
                    </button>
                  ) : (
                    <div />
                  )}

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onEdit(record)}
                      className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                      title="Editar"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(record.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP TABLE VIEW */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Data</th>
                  <th className="py-3 px-4">Cliente / Descrição</th>
                  <th className="py-3 px-4 text-right">Valor Venda</th>
                  <th className="py-3 px-4 text-center">Taxa</th>
                  <th className="py-3 px-4 text-right">Comissão</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-600">
                      {formatDate(record.date)}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <div>{record.name}</div>
                      {record.notes ? (
                        <div className="text-xs text-slate-500 font-normal truncate max-w-xs">
                          {record.notes}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700 font-medium">
                      {formatCurrency(record.saleValue)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md text-xs">
                        {record.commissionRate}%
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-black text-emerald-600 text-base">
                      {formatCurrency(record.commissionValue)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {getStatusBadge(record.status)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1">
                        {record.status === 'pending' ? (
                          <button
                            onClick={() => onToggleStatus(record.id, 'paid')}
                            className="p-1.5 text-xs bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 border border-emerald-200 rounded-lg transition-all font-bold"
                            title="Marcar como Pago"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        ) : null}

                        <button
                          onClick={() => onEdit(record)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(record.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
