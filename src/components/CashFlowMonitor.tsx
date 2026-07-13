import React, { useState } from 'react';
import { db, CashFlow, Project } from '../db';
import { exportCashFlowToExcel } from '../utils/excelExport';
import DocumentPreview from './DocumentPreview';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Filter, 
  FileSpreadsheet, 
  FileText,
  X 
} from 'lucide-react';

interface CashFlowMonitorProps {
  cashFlows: CashFlow[];
  projects: Project[];
  onRefresh: () => void;
}

export default function CashFlowMonitor({
  cashFlows,
  projects,
  onRefresh,
}: CashFlowMonitorProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [projectId, setProjectId] = useState(0); // 0 for general cash flow
  const [type, setType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [sector, setSector] = useState<'CIVIL' | 'ARCHITECTURAL' | 'ELECTROMECHANICAL' | 'MANAGEMENT' | 'OTHER'>('CIVIL');
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  // Filtering states
  const [filterProjectId, setFilterProjectId] = useState<number | 'all'>('all');
  const [filterType, setFilterType] = useState<'all' | 'INCOME' | 'EXPENSE'>('all');

  // Previewer state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Name mapping for projects
  const projectNameMap: Record<number, string> = {};
  projects.forEach(p => {
    if (p.id) projectNameMap[p.id] = p.name;
  });

  const handleAddFlow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || !description.trim()) return;

    try {
      await db.cash_flow.add({
        projectId: Number(projectId),
        type,
        sector,
        amount: Number(amount),
        date,
        description: description.trim(),
      });

      // Reset
      setAmount(0);
      setDescription('');
      setProjectId(0);
      setSector('CIVIL');
      setShowAddForm(false);
      onRefresh();
    } catch (err) {
      console.error('Failed to add cash flow:', err);
    }
  };

  const handleDeleteFlow = async (id: number) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذه المعاملة المالية نهائياً من دفتر الخزينة؟')) return;
    try {
      await db.cash_flow.delete(id);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete cash flow:', err);
    }
  };

  // Filtered Cash Flows
  const filteredFlows = cashFlows.filter(flow => {
    const projectMatch = filterProjectId === 'all' || flow.projectId === Number(filterProjectId);
    const typeMatch = filterType === 'all' || flow.type === filterType;
    return projectMatch && typeMatch;
  });

  // Safe metrics
  const totalIncome = filteredFlows
    .filter(f => f.type === 'INCOME')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalExpense = filteredFlows
    .filter(f => f.type === 'EXPENSE')
    .reduce((acc, f) => acc + f.amount, 0);

  const netBalance = totalIncome - totalExpense;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900">إدارة حسابات الخزينة والتدفقات النقدية</h2>
          <p className="text-xs md:text-sm text-slate-500">تابع العمليات المالية وحركات الصرف، وراقب ميزانية الخزينة والسيولة النقدية المتوفرة.</p>
        </div>
        
        <div className="flex gap-2 text-sm font-bold flex-wrap">
          <button
            onClick={() => exportCashFlowToExcel(filteredFlows, projectNameMap)}
            disabled={filteredFlows.length === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-emerald-700 border border-slate-200 px-4 py-2.5 rounded-xl transition disabled:opacity-50 shadow-xs cursor-pointer"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>تصدير لـ Excel</span>
          </button>
          
          <button
            onClick={() => setIsPreviewOpen(true)}
            disabled={filteredFlows.length === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-blue-700 border border-slate-200 px-4 py-2.5 rounded-xl transition disabled:opacity-50 shadow-xs cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>معاينة وطباعة PDF</span>
          </button>

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white border border-blue-700 px-4 py-2.5 rounded-xl transition shadow-sm hover:shadow-md cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>تسجيل حركة بالخزينة</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition">
          <div>
            <span className="text-[10px] text-slate-500 block mb-1 font-bold">المقبوضات المفلترة (وارد)</span>
            <span className="text-xl font-black text-emerald-600">{totalIncome.toLocaleString()} ر.س</span>
          </div>
          <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-2.5 rounded-xl">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition">
          <div>
            <span className="text-[10px] text-slate-500 block mb-1 font-bold">المدفوعات المفلترة (منصرف)</span>
            <span className="text-xl font-black text-rose-600">{totalExpense.toLocaleString()} ر.س</span>
          </div>
          <div className="bg-rose-50 text-rose-700 border border-rose-100 p-2.5 rounded-xl">
            <TrendingDown className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition">
          <div>
            <span className="text-[10px] text-slate-500 block mb-1 font-bold">صافي السيولة النقدية للحركات</span>
            <span className={`text-xl font-black ${netBalance >= 0 ? 'text-blue-700' : 'text-rose-600'}`}>
              {netBalance.toLocaleString()} ر.س
            </span>
          </div>
          <div className={`p-2.5 rounded-xl border ${
            netBalance >= 0 ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-rose-50 text-rose-700 border-rose-100'
          }`}>
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Filter Control Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 items-center">
        <div className="flex items-center gap-2 text-slate-700 text-xs font-black shrink-0">
          <Filter className="h-4 w-4 text-blue-700" />
          <span>تصفية وعرض المعاملات:</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-xs">
          <div>
            <select
              value={filterProjectId}
              onChange={(e) => setFilterProjectId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-semibold focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
            >
              <option value="all">جميع المشاريع والحسابات العامة</option>
              <option value="0">حسابات عامة (غير مرتبطة بمشروع)</option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 font-semibold focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
            >
              <option value="all">جميع أنواع المعاملات المالية (وارد / خرج)</option>
              <option value="INCOME">المقبوضات والدفوعات الواردة فقط (+)</option>
              <option value="EXPENSE">المصروفات والصرف للموردين فقط (-)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-slate-150">
          <h3 className="font-black text-slate-900 text-sm">دفتر يومية الحركات النقدية المفصل</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/70 text-slate-600 border-b border-slate-200 font-bold">
                <th className="p-3 text-center w-10">م</th>
                <th className="p-3">المشروع المرتبط</th>
                <th className="p-3 text-center w-36">نوع المعاملة</th>
                <th className="p-3 text-center">القطاع المرتبط</th>
                <th className="p-3 text-center">التاريخ</th>
                <th className="p-3">البيان والشرح والتفاصيل</th>
                <th className="p-3 font-black text-center text-slate-800">المبلغ الكلي</th>
                <th className="p-3 text-center w-16">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {filteredFlows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-16 text-center text-slate-400 font-medium">
                    لا توجد أي حركات نقدية مسجلة تتطابق مع التصفية المختارة.
                  </td>
                </tr>
              ) : (
                filteredFlows.map((flow, index) => (
                  <tr 
                    key={flow.id || index} 
                    className={`border-b border-slate-150 transition ${
                      flow.type === 'INCOME' ? 'bg-emerald-50/10 hover:bg-emerald-50/20' : 'bg-rose-50/10 hover:bg-rose-50/20'
                    }`}
                  >
                    <td className="p-3 text-center text-slate-400 font-mono">{index + 1}</td>
                    <td className="p-3 font-bold text-slate-900">
                      {flow.projectId === 0 ? (
                        <span className="text-blue-700 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded text-[10px] font-bold">حسابات عامة</span>
                      ) : (
                        projectNameMap[flow.projectId] || `مشروع #${flow.projectId}`
                      )}
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        flow.type === 'INCOME' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-rose-50 text-rose-700 border border-rose-100'
                      }`}>
                        {flow.type === 'INCOME' ? 'دفعة واردة (+)' : 'مصروف خرج (-)'}
                      </span>
                    </td>
                    <td className="p-3 text-center text-slate-700 font-medium">
                      {flow.sector === 'CIVIL' && 'مدني / إنشائي'}
                      {flow.sector === 'ARCHITECTURAL' && 'معماري وتشطيب'}
                      {flow.sector === 'ELECTROMECHANICAL' && 'كهرباء وسباكة'}
                      {flow.sector === 'MANAGEMENT' && 'إدارة وتشغيل'}
                      {flow.sector === 'OTHER' && 'أخرى'}
                    </td>
                    <td className="p-3 text-center text-slate-500 font-mono">{flow.date}</td>
                    <td className="p-3 text-slate-700 font-medium">{flow.description}</td>
                    <td className={`p-3 text-center font-black text-sm font-mono ${
                      flow.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {flow.type === 'INCOME' ? '+' : '-'}{flow.amount.toLocaleString()} ر.س
                    </td>
                    <td className="p-3 text-center">
                      <button
                        onClick={() => flow.id && handleDeleteFlow(flow.id)}
                        className="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-rose-50 border border-transparent hover:border-rose-100 transition"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Transaction Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex justify-between items-center border-b border-slate-150 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-900">تسجيل حركة مالية جديدة بالخزينة</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-lg transition border border-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddFlow} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-500 font-bold block mb-1">المشروع المرتبط</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                >
                  <option value={0}>حسابات عامة (غير مرتبطة بمشروع)</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-500 font-bold block mb-1">نوع المعاملة</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  >
                    <option value="INCOME">مقبوضات / دفعة واردة (+)</option>
                    <option value="EXPENSE">مصروفات / خروج صندوق (-)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-500 font-bold block mb-1">القطاع المرتبط</label>
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  >
                    <option value="CIVIL">مدني / إنشائي</option>
                    <option value="ARCHITECTURAL">معماري وتزيين</option>
                    <option value="ELECTROMECHANICAL">كهرباء وأنظمة وسباكة</option>
                    <option value="MANAGEMENT">إدارية وعمومية</option>
                    <option value="OTHER">أخرى</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-500 font-bold block mb-1">قيمة المبلغ (ر.س) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="text-slate-500 font-bold block mb-1">تاريخ الحركة</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-900 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">شرح وتفصيل الحركة *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: سداد الفاتورة المعتمدة لشركة الخرسانة الجاهزة"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2 text-slate-900 focus:border-blue-700 focus:ring-1 focus:ring-blue-700"
                />
              </div>

              <div className="pt-4 border-t border-slate-150 flex justify-end gap-2 text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl transition border border-slate-200"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-blue-700 hover:bg-blue-800 text-white px-5 py-2 rounded-xl transition shadow-sm"
                >
                  تسجيل المعاملة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Print & PDF Previewer */}
      <DocumentPreview
        type="cashflow"
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        profile={{
          id: 1,
          companyName: '',
          headerText: '',
          logoBase64: ''
        }}
        cashFlows={filteredFlows}
        projectNameMap={projectNameMap}
      />

    </div>
  );
}
