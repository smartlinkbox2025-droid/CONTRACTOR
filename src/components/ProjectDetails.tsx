import React, { useState, useEffect } from 'react';
import { db, Project, ProjectItem, CompanyProfile, calculateItemFinancials, CashFlow } from '../db';
import { exportProjectItemsToExcel } from '../utils/excelExport';
import DocumentPreview from './DocumentPreview';
import { 
  Building2, 
  ArrowRight, 
  Plus, 
  Edit3, 
  Trash2, 
  FileSpreadsheet, 
  FileText, 
  DollarSign, 
  Settings, 
  Save, 
  X,
  PlusCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface ProjectDetailsProps {
  projectId: number;
  profile: CompanyProfile;
  onBack: () => void;
  onRefresh: () => void;
}

export default function ProjectDetails({
  projectId,
  profile,
  onBack,
  onRefresh,
}: ProjectDetailsProps) {
  const [project, setProject] = useState<Project | null>(null);
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [projectFlows, setProjectFlows] = useState<CashFlow[]>([]);
  const [activeTab, setActiveTab] = useState<'boq' | 'contract' | 'cashflow'>('boq');

  // Modal / Form states
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ProjectItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemSector, setItemSector] = useState<'CIVIL' | 'ARCHITECTURAL' | 'ELECTROMECHANICAL'>('CIVIL');
  const [materialCost, setMaterialCost] = useState(0);
  const [laborCost, setLaborCost] = useState(0);
  const [isVatInclusive, setIsVatInclusive] = useState(false);
  const [vatPercent, setVatPercent] = useState(15);
  const [contingencyBufferPercent, setContingencyBufferPercent] = useState(5);
  const [profitType, setProfitType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [contractorProfitPercent, setContractorProfitPercent] = useState(10);
  const [contractorProfitFixed, setContractorProfitFixed] = useState(0);
  const [completionPercent, setCompletionPercent] = useState(0);

  // Contract builder states
  const [ownerName, setOwnerName] = useState('');
  const [contractorName, setContractorName] = useState(profile.companyName || 'مؤسسة بحر جدة للمقاولات');
  const [durationDays, setDurationDays] = useState(180);
  const [advancePercent, setAdvancePercent] = useState(10);
  const [retentionPercent, setRetentionPercent] = useState(5);
  const [delayPenalty, setDelayPenalty] = useState(1000);

  // Cash flow form inside project states
  const [showFlowForm, setShowFlowForm] = useState(false);
  const [flowType, setFlowType] = useState<'INCOME' | 'EXPENSE'>('INCOME');
  const [flowSector, setFlowSector] = useState<'CIVIL' | 'ARCHITECTURAL' | 'ELECTROMECHANICAL' | 'MANAGEMENT' | 'OTHER'>('CIVIL');
  const [flowAmount, setFlowAmount] = useState(0);
  const [flowDate, setFlowDate] = useState(new Date().toISOString().split('T')[0]);
  const [flowDescription, setFlowDescription] = useState('');

  // Document Preview states
  const [previewType, setPreviewType] = useState<'boq' | 'contract'>('boq');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Load project details and linked items
  const loadData = async () => {
    try {
      const proj = await db.projects.get(projectId);
      if (proj) {
        setProject(proj);
        // Load items linked to this project
        const projectItems = await db.project_items.where('projectId').equals(projectId).toArray();
        setItems(projectItems);

        // Load cash flows linked to this project
        const flows = await db.cash_flow.where('projectId').equals(projectId).toArray();
        setProjectFlows(flows);
      }
    } catch (err) {
      console.error('Failed to load project details:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [projectId]);

  // Handle adding or editing a BOQ item
  const handleItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;

    const itemData: Omit<ProjectItem, 'id'> = {
      projectId,
      name: itemName.trim(),
      sector: itemSector,
      materialCost: Number(materialCost),
      laborCost: Number(laborCost),
      isVatInclusive,
      vatPercent: Number(vatPercent),
      contingencyBufferPercent: Number(contingencyBufferPercent),
      profitType,
      contractorProfitPercent: Number(contractorProfitPercent),
      contractorProfitFixed: Number(contractorProfitFixed),
      completionPercent: Number(completionPercent),
    };

    try {
      if (editingItem && editingItem.id) {
        await db.project_items.update(editingItem.id, itemData);
      } else {
        await db.project_items.add(itemData);
      }
      setShowItemForm(false);
      setEditingItem(null);
      resetItemForm();
      loadData();
      onRefresh();
    } catch (err) {
      console.error('Failed to save item:', err);
    }
  };

  const handleEditItem = (item: ProjectItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemSector(item.sector);
    setMaterialCost(item.materialCost);
    setLaborCost(item.laborCost);
    setIsVatInclusive(item.isVatInclusive);
    setVatPercent(item.vatPercent);
    setContingencyBufferPercent(item.contingencyBufferPercent);
    setProfitType(item.profitType);
    setContractorProfitPercent(item.contractorProfitPercent);
    setContractorProfitFixed(item.contractorProfitFixed);
    setCompletionPercent(item.completionPercent);
    setShowItemForm(true);
  };

  const handleDeleteItem = async (itemId: number) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا البند نهائياً؟')) return;
    try {
      await db.project_items.delete(itemId);
      loadData();
      onRefresh();
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  };

  const resetItemForm = () => {
    setItemName('');
    setItemSector('CIVIL');
    setMaterialCost(0);
    setLaborCost(0);
    setIsVatInclusive(false);
    setVatPercent(15);
    setContingencyBufferPercent(5);
    setProfitType('PERCENT');
    setContractorProfitPercent(10);
    setContractorProfitFixed(0);
    setCompletionPercent(0);
  };

  // Handle adding a cash flow movement inside the project context
  const handleFlowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (flowAmount <= 0 || !flowDescription.trim()) return;

    try {
      await db.cash_flow.add({
        projectId,
        type: flowType,
        sector: flowSector,
        amount: Number(flowAmount),
        date: flowDate,
        description: flowDescription.trim(),
      });

      setShowFlowForm(false);
      setFlowAmount(0);
      setFlowDescription('');
      setFlowSector('CIVIL');
      loadData();
      onRefresh();
    } catch (err) {
      console.error('Failed to save cash flow:', err);
    }
  };

  const handleDeleteFlow = async (id: number) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذه الحركة المالية من السجل؟')) return;
    try {
      await db.cash_flow.delete(id);
      loadData();
      onRefresh();
    } catch (err) {
      console.error('Failed to delete cash flow:', err);
    }
  };

  if (!project) return null;

  // Calculators for column sums
  let totalMaterials = 0;
  let totalLabor = 0;
  let totalVat = 0;
  let totalContingency = 0;
  let totalProfit = 0;
  let totalOwnerCost = 0;

  items.forEach(item => {
    totalMaterials += item.materialCost;
    totalLabor += item.laborCost;
    const calc = calculateItemFinancials(item);
    totalVat += calc.vatAmount;
    totalContingency += calc.contingencyAmount;
    totalProfit += calc.profitAmount;
    totalOwnerCost += calc.totalOwnerCost;
  });

  const projectNetCash = projectFlows.reduce((acc, flow) => {
    return acc + (flow.type === 'INCOME' ? flow.amount : -flow.amount);
  }, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Back to Projects Bar */}
      <div className="flex justify-between items-center bg-white border border-slate-200 rounded-2xl px-5 py-4 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl transition flex items-center justify-center border border-slate-200"
            title="الرجوع لقائمة المشاريع"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-black px-2 py-0.5 rounded-full">
                {project.type}
              </span>
              <h2 className="text-lg font-black text-slate-900">{project.name}</h2>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5 font-semibold">
              <span>الموقع: {project.location}</span>
              <span>•</span>
              <span>مفتوح في لوحة الإشراف والتعديل</span>
            </p>
          </div>
        </div>

        {/* Action button for exporting */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportProjectItemsToExcel(project, items)}
            disabled={items.length === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-emerald-700 border border-slate-200 px-3.5 py-2 rounded-xl font-bold transition text-xs disabled:opacity-50 shadow-xs cursor-pointer"
            title="تصدير جدول الكميات والتكلفة إلى Excel"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span className="hidden sm:inline">تصدير لـ Excel</span>
          </button>

          <button
            onClick={() => {
              setPreviewType('boq');
              setIsPreviewOpen(true);
            }}
            disabled={items.length === 0}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-blue-700 border border-slate-200 px-3.5 py-2 rounded-xl font-bold transition text-xs disabled:opacity-50 shadow-xs cursor-pointer"
            title="معاينة وطباعة جدول الكميات والأسعار"
          >
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">معاينة وطباعة PDF</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-200 text-sm font-semibold flex-wrap">
        <button
          onClick={() => setActiveTab('boq')}
          className={`pb-3 px-5 transition border-b-2 ${
            activeTab === 'boq' 
              ? 'text-blue-700 border-blue-700 font-bold' 
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          بنود التكلفة الإنشائية والكميات (BOQ)
        </button>
        <button
          onClick={() => setActiveTab('contract')}
          className={`pb-3 px-5 transition border-b-2 ${
            activeTab === 'contract' 
              ? 'text-blue-700 border-blue-700 font-bold' 
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          منشئ ومولد وثائق المقاولة وعقد البناء
        </button>
        <button
          onClick={() => setActiveTab('cashflow')}
          className={`pb-3 px-5 transition border-b-2 ${
            activeTab === 'cashflow' 
              ? 'text-blue-700 border-blue-700 font-bold' 
              : 'text-slate-500 border-transparent hover:text-slate-800'
          }`}
        >
          التدفقات النقدية والحركات المالية للمشروع
        </button>
      </div>

      {/* TAB 1: BOQ breakdown */}
      {activeTab === 'boq' && (
        <div className="space-y-6">
          {/* Quick info grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <span className="text-[10px] text-slate-500 block mb-1 font-bold">عدد البنود المضافة</span>
              <span className="text-xl font-black text-slate-900">{items.length} بنود أعمال</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <span className="text-[10px] text-slate-500 block mb-1 font-bold">إجمالي التكلفة المتوقعة للمالك</span>
              <span className="text-xl font-black text-blue-700">{totalOwnerCost.toLocaleString()} ر.س</span>
            </div>
            <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
              <span className="text-[10px] text-slate-500 block mb-1 font-bold">رصيد التدفقات النقدية الحالي</span>
              <span className={`text-xl font-black ${projectNetCash >= 0 ? 'text-green-600' : 'text-rose-600'}`}>
                {projectNetCash.toLocaleString()} ر.س
              </span>
            </div>
          </div>

          {/* BOQ Table Container */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-6 py-4 border-b border-slate-150 flex justify-between items-center">
              <h3 className="font-black text-slate-900 text-sm">تفصيل بنود تفتيت التكلفة</h3>
              <button
                onClick={() => {
                  setEditingItem(null);
                  resetItemForm();
                  setShowItemForm(true);
                }}
                className="flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة بند مخصص</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-600 border-b border-slate-200 font-bold">
                    <th className="p-3 font-semibold text-center w-10">م</th>
                    <th className="p-3 font-semibold">البند / طبيعة الأعمال الإنشائية</th>
                    <th className="p-3 font-semibold text-center">القطاع</th>
                    <th className="p-3 font-semibold text-center">تكلفة المواد</th>
                    <th className="p-3 font-semibold text-center">تكلفة العمالة</th>
                    <th className="p-3 font-semibold text-center">قيمة الضريبة</th>
                    <th className="p-3 font-semibold text-center">احتياطي طوارئ</th>
                    <th className="p-3 font-semibold text-center">الربح المحتسب</th>
                    <th className="p-3 font-bold text-center text-slate-800">تكلفة المالك</th>
                    <th className="p-3 font-semibold text-center w-24">نسبة الإنجاز</th>
                    <th className="p-3 font-semibold text-center w-20">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={11} className="p-12 text-center text-slate-400 font-semibold">
                        لا توجد أي بنود مضافة لهذا المشروع حالياً. انقر على الزر لإضافة بند جديد.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, index) => {
                      const financials = calculateItemFinancials(item);
                      return (
                        <tr key={item.id || index} className="border-b border-slate-150 hover:bg-slate-50/40 transition">
                          <td className="p-3 text-center text-slate-400 font-mono">{index + 1}</td>
                          <td className="p-3 font-bold text-slate-900">{item.name}</td>
                          <td className="p-3 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.sector === 'CIVIL' 
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' 
                                : item.sector === 'ARCHITECTURAL'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : 'bg-purple-50 text-purple-700 border border-purple-100'
                            }`}>
                              {item.sector === 'CIVIL' && 'إنشائي/مدني'}
                              {item.sector === 'ARCHITECTURAL' && 'معماري/تشطيب'}
                              {item.sector === 'ELECTROMECHANICAL' && 'كهرو-ميكانيكال'}
                            </span>
                          </td>
                          <td className="p-3 text-center text-slate-700 font-medium font-mono">{item.materialCost.toLocaleString()} ر.س</td>
                          <td className="p-3 text-center text-slate-700 font-medium font-mono">{item.laborCost.toLocaleString()} ر.س</td>
                          <td className="p-3 text-center text-slate-500 font-mono">
                            {financials.vatAmount > 0 ? `${financials.vatAmount.toLocaleString()} ر.س` : 'معفى/شامل'}
                          </td>
                          <td className="p-3 text-center text-slate-500 font-mono">
                            {financials.contingencyAmount.toLocaleString()} ر.س ({item.contingencyBufferPercent}%)
                          </td>
                          <td className="p-3 text-center text-slate-500 font-mono">
                            {financials.profitAmount.toLocaleString()} ر.س
                            {item.profitType === 'PERCENT' && ` (${item.contractorProfitPercent}%)`}
                          </td>
                          <td className="p-3 text-center font-bold text-blue-700 text-sm font-mono">
                            {financials.totalOwnerCost.toLocaleString()} ر.س
                          </td>
                          <td className="p-3">
                            <div className="flex flex-col gap-1 items-center">
                              <span className="font-bold text-blue-700 text-[10px] font-mono">{item.completionPercent}%</span>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden border border-slate-200">
                                <div 
                                  className="bg-blue-700 h-full rounded-full" 
                                  style={{ width: `${item.completionPercent}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex gap-1.5 justify-center">
                              <button
                                onClick={() => handleEditItem(item)}
                                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-lg transition border border-slate-200 cursor-pointer"
                                title="تعديل البند"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => item.id && handleDeleteItem(item.id)}
                                className="bg-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-1.5 rounded-lg transition border border-transparent hover:border-rose-100 cursor-pointer"
                                title="حذف البند"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}

                  {/* Financial sum aggregates */}
                  {items.length > 0 && (
                    <tr className="bg-slate-50 font-black border-t border-slate-200 text-slate-800">
                      <td colSpan={3} className="p-4 text-center">الإجمالي الكلي المعياري</td>
                      <td className="p-4 text-center text-slate-950 font-mono">{totalMaterials.toLocaleString()} ر.س</td>
                      <td className="p-4 text-center text-slate-955 font-mono">{totalLabor.toLocaleString()} ر.س</td>
                      <td className="p-4 text-center text-slate-600 font-mono">{totalVat.toLocaleString()} ر.س</td>
                      <td className="p-4 text-center text-slate-600 font-mono">{totalContingency.toLocaleString()} ر.س</td>
                      <td className="p-4 text-center text-slate-600 font-mono">{totalProfit.toLocaleString()} ر.س</td>
                      <td className="p-4 text-center text-blue-700 text-base font-mono" colSpan={3}>
                        {totalOwnerCost.toLocaleString()} ر.س
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONTRACT BUILDER */}
      {activeTab === 'contract' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Inputs Card */}
          <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 h-fit space-y-4 shadow-xs">
            <h3 className="font-black text-slate-900 text-sm border-b border-slate-150 pb-3 flex items-center gap-2">
              <Settings className="h-4 w-4 text-blue-700" />
              <span>إعداد شروط وثيقة المقاولة</span>
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-500 font-bold block mb-1">اسم الطرف الأول (المالك)</label>
                <input
                  type="text"
                  placeholder="المحترم / صاحب العمل"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-400"
                />
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">اسم الطرف الثاني (المقاول)</label>
                <input
                  type="text"
                  placeholder="مؤسسة بحر جدة للمقاولات"
                  value={contractorName}
                  onChange={(e) => setContractorName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-400"
                />
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">مدة التنفيذ الرسمية (بالأيام)</label>
                <input
                  type="number"
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">نسبة الدفعة المقدمة (%)</label>
                <input
                  type="number"
                  max={100}
                  value={advancePercent}
                  onChange={(e) => setAdvancePercent(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">محبوس ضمان الصيانة (%)</label>
                <input
                  type="number"
                  max={100}
                  value={retentionPercent}
                  onChange={(e) => setRetentionPercent(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-500 font-bold block mb-1">غرامة التأخير اليومية (ر.س)</label>
                <input
                  type="number"
                  value={delayPenalty}
                  onChange={(e) => setDelayPenalty(Number(e.target.value))}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-3 py-2 text-slate-900"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  setPreviewType('contract');
                  setIsPreviewOpen(true);
                }}
                disabled={items.length === 0}
                className="w-full flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-xl transition shadow-xs text-sm cursor-pointer border border-blue-700"
              >
                <FileText className="h-4 w-4" />
                <span>عرض وثيقة العقد المطبوعة</span>
              </button>
            </div>
          </div>

          {/* Right: Contract Live Calculations Map Preview */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
            <h3 className="font-black text-slate-900 text-sm border-b border-slate-150 pb-3 flex items-center justify-between">
              <span>توزيع المبالغ المالية وجدولة الصرف</span>
              <span className="text-xs text-blue-700 font-bold">مبني على إجمالي قيمة بنود التفتيت</span>
            </h3>

            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-800">
              <div className="space-y-4">
                <span className="text-slate-700 text-xs block font-black">ملخص الأرقام العقدية</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-semibold">القيمة الإجمالية للمشروع:</span>
                    <span className="font-black text-slate-900 font-mono">{totalOwnerCost.toLocaleString()} ر.س</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-semibold">نسبة الدفعة المقدمة:</span>
                    <span className="font-black text-slate-900 font-mono">%{advancePercent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-semibold">ضمان الصيانة المحبوس:</span>
                    <span className="font-black text-slate-900 font-mono">%{retentionPercent}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-550 font-semibold">المستخلصات المتبقية:</span>
                    <span className="font-black text-slate-900 font-mono">%{100 - advancePercent - retentionPercent}</span>
                  </div>
                </div>
              </div>

              {/* Financial pie cards */}
              <div className="space-y-3">
                <div className="bg-indigo-50 p-4 border border-indigo-150 rounded-xl">
                  <span className="text-[10px] text-indigo-700 block font-bold">الدفعة المقدمة المصروفة عند التوقيع</span>
                  <span className="text-lg font-black text-indigo-900 block mt-0.5 font-mono">
                    {((totalOwnerCost * advancePercent) / 100).toLocaleString()} ر.س
                  </span>
                </div>

                <div className="bg-amber-50 p-4 border border-amber-150 rounded-xl">
                  <span className="text-[10px] text-amber-700 block font-bold">محبوس ضمان الصيانة الممنوع لحين الاستلام</span>
                  <span className="text-lg font-black text-amber-900 block mt-0.5 font-mono">
                    {((totalOwnerCost * retentionPercent) / 100).toLocaleString()} ر.س
                  </span>
                </div>

                <div className="bg-emerald-50 p-4 border border-emerald-150 rounded-xl">
                  <span className="text-[10px] text-emerald-700 block font-bold">صافي التدفقات من المستخلصات المرحلية</span>
                  <span className="text-lg font-black text-emerald-900 block mt-0.5 font-mono">
                    {(totalOwnerCost - ((totalOwnerCost * (advancePercent + retentionPercent)) / 100)).toLocaleString()} ر.س
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs leading-relaxed text-slate-600 font-medium">
              <strong className="text-blue-700 block mb-1 font-bold">كيف يعمل منشئ العقود؟</strong>
              يقوم هذا الموديول بتحويل بنود الأعمال والكميات المحددة بالتفتيت إلى عقد قانوني متكامل الأركان يوزع المبالغ تلقائياً بالأرقام بناء على نسب الصيانة المقدمة والمحجوزة والنسب المئوية المحتسبة.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROJECT CASH FLOW LEDGER */}
      {activeTab === 'cashflow' && (
        <div className="space-y-6">
          {/* Cash stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block mb-1">السيولة النقدية المستلمة (وارد)</span>
                <span className="text-xl font-bold text-green-500">
                  {projectFlows.filter(f => f.type === 'INCOME').reduce((acc, f) => acc + f.amount, 0).toLocaleString()} ر.س
                </span>
              </div>
              <div className="bg-green-500/10 p-2 rounded-lg text-green-500">
                <TrendingUp className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block mb-1">إجمالي المنصرف (خرج البنود)</span>
                <span className="text-xl font-bold text-rose-500">
                  {projectFlows.filter(f => f.type === 'EXPENSE').reduce((acc, f) => acc + f.amount, 0).toLocaleString()} ر.س
                </span>
              </div>
              <div className="bg-rose-500/10 p-2 rounded-lg text-rose-500">
                <TrendingDown className="h-5 w-5" />
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block mb-1">صافي رصيد المشروع الفعلي</span>
                <span className={`text-xl font-black ${projectNetCash >= 0 ? 'text-amber-500' : 'text-rose-500'}`}>
                  {projectNetCash.toLocaleString()} ر.س
                </span>
              </div>
              <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Flow list table */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
              <h3 className="font-bold text-white text-sm">سجل المقبوضات والمدفوعات الخاصة بالمشروع</h3>
              <button
                onClick={() => setShowFlowForm(true)}
                className="flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 px-3 py-1.5 rounded-xl font-bold text-xs transition"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>تسجيل حركة نقدية</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th className="p-3 font-semibold text-center w-10">م</th>
                    <th className="p-3 font-semibold text-center w-32">النوع</th>
                    <th className="p-3 font-semibold text-center">القطاع الهندسي</th>
                    <th className="p-3 font-semibold text-center">التاريخ</th>
                    <th className="p-3 font-semibold">البيان والتفاصيل</th>
                    <th className="p-3 font-bold text-center">المبلغ</th>
                    <th className="p-3 font-semibold text-center w-20">حذف</th>
                  </tr>
                </thead>
                <tbody>
                  {projectFlows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-12 text-center text-slate-500">
                        لا توجد أي حركات نقدية مسجلة لهذا المشروع بعد.
                      </td>
                    </tr>
                  ) : (
                    projectFlows.map((flow, index) => (
                      <tr 
                        key={flow.id || index} 
                        className={`border-b border-slate-800 transition ${
                          flow.type === 'INCOME' ? 'bg-green-500/5 hover:bg-green-500/10' : 'bg-rose-500/5 hover:bg-rose-500/10'
                        }`}
                      >
                        <td className="p-3 text-center text-slate-500">{index + 1}</td>
                        <td className="p-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            flow.type === 'INCOME' 
                              ? 'bg-green-500/10 text-green-400 border border-green-500/20' 
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {flow.type === 'INCOME' ? 'دفعة مقبوضة (+)' : 'مصروف خرج (-)'}
                          </span>
                        </td>
                        <td className="p-3 text-center text-slate-300">
                          {flow.sector === 'CIVIL' && 'مدني / إنشائي'}
                          {flow.sector === 'ARCHITECTURAL' && 'معماري وتشطيب'}
                          {flow.sector === 'ELECTROMECHANICAL' && 'كهرباء وسباكة'}
                          {flow.sector === 'MANAGEMENT' && 'إدارة وتشغيل'}
                          {flow.sector === 'OTHER' && 'أخرى'}
                        </td>
                        <td className="p-3 text-center text-slate-500">{flow.date}</td>
                        <td className="p-3 font-semibold text-white">{flow.description}</td>
                        <td className={`p-3 text-center font-black text-sm ${
                          flow.type === 'INCOME' ? 'text-green-500' : 'text-rose-500'
                        }`}>
                          {flow.type === 'INCOME' ? '+' : '-'}{flow.amount.toLocaleString()} ر.س
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => flow.id && handleDeleteFlow(flow.id)}
                            className="text-slate-500 hover:text-rose-500 p-1 rounded transition"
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
        </div>
      )}

      {/* BOQ Item Form Modal */}
      {showItemForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white">
                {editingItem ? 'تعديل بند العمل الإنشائي' : 'إضافة بند تكلفة مخصص'}
              </h3>
              <button
                onClick={() => setShowItemForm(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleItemSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">اسم البند أو نوعية الأعمال *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: توريد وبناء البلوك الأسود المعزول"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">القطاع الهندسي</label>
                  <select
                    value={itemSector}
                    onChange={(e) => setItemSector(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                  >
                    <option value="CIVIL">مدني / إنشائي</option>
                    <option value="ARCHITECTURAL">معماري / تشطيب</option>
                    <option value="ELECTROMECHANICAL">كهرباء وسباكة وأنظمة</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">نسبة الإنجاز الفعلي (%0-100)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={completionPercent}
                    onChange={(e) => setCompletionPercent(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">تكلفة المواد (ر.س) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={materialCost}
                    onChange={(e) => setMaterialCost(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">تكلفة العمالة والتشغيل (ر.س) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={laborCost}
                    onChange={(e) => setLaborCost(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isVatInclusive"
                    checked={isVatInclusive}
                    onChange={(e) => setIsVatInclusive(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-800 bg-slate-900 text-amber-500 focus:ring-amber-500 focus:ring-offset-slate-900"
                  />
                  <label htmlFor="isVatInclusive" className="text-slate-300 font-bold cursor-pointer">
                    السعر شامل الضريبة
                  </label>
                </div>

                {!isVatInclusive && (
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">نسبة ضريبة القيمة المضافة (%)</label>
                    <input
                      type="number"
                      value={vatPercent}
                      onChange={(e) => setVatPercent(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">نسبة احتياطي الطوارئ (%)</label>
                  <input
                    type="number"
                    value={contingencyBufferPercent}
                    onChange={(e) => setContingencyBufferPercent(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-300 font-bold block mb-1">طريقة احتساب ربح المقاول</label>
                  <select
                    value={profitType}
                    onChange={(e) => setProfitType(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                  >
                    <option value="PERCENT">نسبة مئوية (%)</option>
                    <option value="FIXED">مبلغ ربح مقطوع (ر.س)</option>
                  </select>
                </div>

                {profitType === 'PERCENT' ? (
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">نسبة ربح المقاول (%)</label>
                    <input
                      type="number"
                      value={contractorProfitPercent}
                      onChange={(e) => setContractorProfitPercent(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-slate-400 font-bold block mb-1">مبلغ ربح المقاول المقطوع (ر.س)</label>
                    <input
                      type="number"
                      value={contractorProfitFixed}
                      onChange={(e) => setContractorProfitFixed(Number(e.target.value))}
                      className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2 text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowItemForm(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2 rounded-xl transition"
                >
                  حفظ وتأكيد البيانات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cash Flow Addition inside Project Modal Form */}
      {showFlowForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white">تسجيل حركة نقدية جديدة بالمشروع</h3>
              <button
                onClick={() => setShowFlowForm(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFlowSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">نوع الحركة المالية</label>
                  <select
                    value={flowType}
                    onChange={(e) => setFlowType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white font-bold"
                  >
                    <option value="INCOME">دفعة واردة (دخل الخزينة +)</option>
                    <option value="EXPENSE">مصاريف وتكاليف (خرج الخزينة -)</option>
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">القطاع المرتبط</label>
                  <select
                    value={flowSector}
                    onChange={(e) => setFlowSector(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="CIVIL">مدني / إنشائي</option>
                    <option value="ARCHITECTURAL">معماري وتشطيب</option>
                    <option value="ELECTROMECHANICAL">كهرباء وسباكة وأنظمة</option>
                    <option value="MANAGEMENT">إدارة وتشغيل</option>
                    <option value="OTHER">أخرى</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">المبلغ المالي (ر.س) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={flowAmount}
                    onChange={(e) => setFlowAmount(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">التاريخ</label>
                  <input
                    type="date"
                    required
                    value={flowDate}
                    onChange={(e) => setFlowDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">البيان والتفاصيل *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: صرف مستخلص أعمال صب السقف أو دفعة مقدمة"
                  value={flowDescription}
                  onChange={(e) => setFlowDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2 text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowFlowForm(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2 rounded-xl transition"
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
        type={previewType}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        profile={profile}
        project={project}
        projectItems={items}
        contractData={{
          ownerName,
          contractorName,
          durationDays,
          advancePercent,
          retentionPercent,
          delayPenalty,
        }}
      />

    </div>
  );
}
