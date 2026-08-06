import React, { useRef } from 'react';
import { X, Database, Download, Upload, RefreshCw, Trash2, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { CommissionRecord } from '../types';
import { dbService } from '../lib/storage';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  records: CommissionRecord[];
  onImportRecords: (records: CommissionRecord[]) => void;
  onResetData: () => void;
}

export const DatabaseModal: React.FC<DatabaseModalProps> = ({
  isOpen,
  onClose,
  records,
  onImportRecords,
  onResetData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [confirmMode, setConfirmMode] = React.useState<'example' | 'clear' | null>(null);

  if (!isOpen) return null;

  const handleExportJSON = () => {
    const jsonStr = dbService.exportJSON(records);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_comissoes_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csvStr = dbService.exportCSV(records);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `comissoes_relatorio_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onImportRecords(parsed);
          alert(`Backup importado com sucesso! ${parsed.length} registros salvos.`);
          onClose();
        } else {
          alert('Arquivo de backup inválido. Formato esperado: lista JSON.');
        }
      } catch (err) {
        alert('Erro ao carregar arquivo de backup. Verifique o formato.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="database-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div 
        id="database-modal-card" 
        className="bg-white border border-slate-200 text-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Banco de Dados Local</h2>
              <p className="text-xs text-slate-500">Armazenamento interno seguro no celular/computador</p>
            </div>
          </div>
          <button
            id="close-db-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4 text-sm">
          {/* Status badge */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-start space-x-3 text-emerald-900">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-800">
                Banco de Dados Ativo e Seguro
              </h4>
              <p className="text-xs text-emerald-700 leading-relaxed">
                Todos os lançamentos ficam salvos localmente (IndexedDB). Você não perde seus dados ao atualizar ou reabrir o aplicativo.
              </p>
              <div className="text-xs font-bold text-emerald-800 pt-1">
                Total Registrado: {records.length} {records.length === 1 ? 'comissão' : 'comissões'}
              </div>
            </div>
          </div>

          {/* Export Actions */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Exportar Relatório e Backup
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={handleExportCSV}
                className="flex items-center justify-center space-x-2 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>Exportar Planilha (CSV)</span>
              </button>

              <button
                onClick={handleExportJSON}
                className="flex items-center justify-center space-x-2 p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors"
              >
                <Download className="w-4 h-4 text-indigo-600" />
                <span>Baixar Backup (JSON)</span>
              </button>
            </div>
          </div>

          {/* Import Backup */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Restaurar Backup
            </h4>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center justify-center space-x-2 p-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl font-bold text-xs transition-colors"
            >
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>Importar Arquivo Backup (JSON)</span>
            </button>
          </div>

          {/* Danger Zone / Reset */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <h4 className="text-xs font-bold text-rose-600 uppercase tracking-wider">
              Limpeza e Restauração de Dados
            </h4>

            {confirmMode === 'example' ? (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs space-y-2">
                <p className="font-bold text-amber-900">Restaurar dados de exemplo?</p>
                <p className="text-amber-800">Isso substituirá seus dados atuais pelos dados iniciais de demonstração.</p>
                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => setConfirmMode(null)}
                    className="w-1/2 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      onResetData();
                      setConfirmMode(null);
                      onClose();
                    }}
                    className="w-1/2 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold"
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            ) : confirmMode === 'clear' ? (
              <div className="bg-rose-50 border border-rose-200 rounded-xl p-3 text-xs space-y-2">
                <p className="font-bold text-rose-900">Apagar TODOS os registros?</p>
                <p className="text-rose-800">Esta ação excluirá permanentemente todos os lançamentos salvos.</p>
                <div className="flex items-center space-x-2 pt-1">
                  <button
                    onClick={() => setConfirmMode(null)}
                    className="w-1/2 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      dbService.clearAll();
                      onImportRecords([]);
                      setConfirmMode(null);
                      onClose();
                    }}
                    className="w-1/2 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold"
                  >
                    Sim, Apagar Tudo
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setConfirmMode('example')}
                  className="w-1/2 flex items-center justify-center space-x-1.5 p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-semibold text-xs border border-slate-200"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Carregar Exemplo</span>
                </button>

                <button
                  onClick={() => setConfirmMode('clear')}
                  className="w-1/2 flex items-center justify-center space-x-1.5 p-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Apagar Tudo</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-center">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
