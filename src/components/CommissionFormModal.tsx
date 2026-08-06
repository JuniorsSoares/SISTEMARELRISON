import React, { useState, useEffect } from 'react';
import { X, Calendar, User, DollarSign, Percent, FileText, CheckCircle2 } from 'lucide-react';
import { CommissionRecord, CommissionStatus } from '../types';
import { getTodayDateString } from '../utils/formatters';

interface CommissionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (record: CommissionRecord) => void;
  initialRecord?: CommissionRecord | null;
}

export const CommissionFormModal: React.FC<CommissionFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialRecord,
}) => {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [name, setName] = useState<string>('');
  const [saleValue, setSaleValue] = useState<string>('');
  const [commissionRate, setCommissionRate] = useState<number>(10); // 10 ou 30
  const [commissionValue, setCommissionValue] = useState<string>('');
  const [status, setStatus] = useState<CommissionStatus>('pending');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (initialRecord) {
      setDate(initialRecord.date || getTodayDateString());
      setName(initialRecord.name || '');
      setSaleValue(initialRecord.saleValue?.toString() || '');
      // Ensure rate is either 10 or 30
      const rate = initialRecord.commissionRate === 30 ? 30 : 10;
      setCommissionRate(rate);
      setCommissionValue(initialRecord.commissionValue?.toString() || '');
      setStatus(initialRecord.status || 'pending');
      setNotes(initialRecord.notes || '');
    } else {
      // Reset defaults
      setDate(getTodayDateString());
      setName('');
      setSaleValue('');
      setCommissionRate(10);
      setCommissionValue('');
      setStatus('pending');
      setNotes('');
    }
  }, [initialRecord, isOpen]);

  // Recalculate commission when sale value or rate changes
  const handleSaleValueChange = (val: string) => {
    setSaleValue(val);
    const numSale = parseFloat(val) || 0;
    const calcVal = (numSale * commissionRate) / 100;
    setCommissionValue(numSale > 0 ? calcVal.toFixed(2) : '');
  };

  const handleSelectRate = (rate: number) => {
    setCommissionRate(rate);
    const numSale = parseFloat(saleValue) || 0;
    const calcVal = (numSale * rate) / 100;
    setCommissionValue(numSale > 0 ? calcVal.toFixed(2) : '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Por favor, informe o nome do colaborador ou cliente.');
      return;
    }

    if (!date) {
      alert('Por favor, informe a data.');
      return;
    }

    const parsedSale = parseFloat(saleValue) || 0;
    const parsedComm = parseFloat(commissionValue) || (parsedSale * commissionRate) / 100;

    const recordToSave: CommissionRecord = {
      id: initialRecord?.id || `comm-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      date,
      name: name.trim(),
      saleValue: parsedSale,
      commissionRate,
      commissionValue: parsedComm,
      status,
      notes: notes.trim(),
      createdAt: initialRecord?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    onSave(recordToSave);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div id="commission-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div 
        id="commission-modal-card" 
        className="bg-white border border-slate-200 text-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              {initialRecord ? 'Editar Comissão' : 'Nova Comissão'}
            </h2>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-sm">
          {/* Nome */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Cliente / Descrição da Venda *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="input-commission-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Cliente Maria ou Contrato X"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Data */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Data *
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="input-commission-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Valor da Venda */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Valor Total da Venda (R$)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="input-commission-sale-value"
                type="number"
                step="0.01"
                min="0"
                value={saleValue}
                onChange={(e) => handleSaleValueChange(e.target.value)}
                placeholder="0.00"
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all font-semibold"
              />
            </div>
          </div>

          {/* Comissão Fixa: 10% ou 30% */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Taxa de Comissão Fixa
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectRate(10)}
                className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center space-x-2 transition-all ${
                  commissionRate === 10
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Percent className="w-4 h-4" />
                <span>10% de Comissão</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectRate(30)}
                className={`py-3 px-4 rounded-xl border text-sm font-bold flex items-center justify-center space-x-2 transition-all ${
                  commissionRate === 30
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Percent className="w-4 h-4" />
                <span>30% de Comissão</span>
              </button>
            </div>
          </div>

          {/* Valor da Comissão Calculado */}
          <div className="bg-emerald-50 p-3.5 rounded-xl border border-emerald-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Valor da Comissão ({commissionRate}%)
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                Calculado
              </span>
            </div>
            <div className="text-2xl font-black text-emerald-700">
              {commissionValue ? `R$ ${parseFloat(commissionValue).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'R$ 0,00'}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Status do Pagamento
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStatus('pending')}
                className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center space-x-1 transition-all ${
                  status === 'pending'
                    ? 'bg-amber-50 border-amber-300 text-amber-800 ring-2 ring-amber-300'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>⏳ Pendente</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('paid')}
                className={`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center space-x-1 transition-all ${
                  status === 'paid'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-800 ring-2 ring-emerald-300'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>✅ Pago</span>
              </button>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observações (Opcional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <textarea
                id="input-commission-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detalhes ou observação breve..."
                className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-3 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold transition-colors text-center text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              id="submit-commission-btn"
              className="w-1/2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all shadow-md active:scale-95 text-center text-sm"
            >
              {initialRecord ? 'Salvar' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
