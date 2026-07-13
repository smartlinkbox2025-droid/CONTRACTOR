import React, { useState } from 'react';
import { db, RealEstateStudy } from '../db';
import { exportFeasibilityStudiesToExcel } from '../utils/excelExport';
import DocumentPreview from './DocumentPreview';
import { 
  Building2, 
  Percent, 
  TrendingUp, 
  DollarSign, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  FileText,
  X 
} from 'lucide-react';

interface FeasibilityStudiesProps {
  studies: RealEstateStudy[];
  onRefresh: () => void;
}

export default function FeasibilityStudies({
  studies,
  onRefresh,
}: FeasibilityStudiesProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [propertyName, setPropertyName] = useState('');
  const [capitalCost, setCapitalCost] = useState(0);
  const [expectedSellingPrice, setExpectedSellingPrice] = useState(0);
  const [annualRentalIncome, setAnnualRentalIncome] = useState(0);
  const [operatingExpenses, setOperatingExpenses] = useState(0);

  // Print state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleAddStudy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyName.trim() || capitalCost <= 0) return;

    try {
      await db.real_estate_studies.add({
        propertyName: propertyName.trim(),
        capitalCost: Number(capitalCost),
        expectedSellingPrice: Number(expectedSellingPrice),
        annualRentalIncome: Number(annualRentalIncome),
        operatingExpenses: Number(operatingExpenses),
      });

      // Reset
      setPropertyName('');
      setCapitalCost(0);
      setExpectedSellingPrice(0);
      setAnnualRentalIncome(0);
      setOperatingExpenses(0);
      setShowAddForm(false);
      onRefresh();
    } catch (err) {
      console.error('Failed to add study:', err);
    }
  };

  const handleDeleteStudy = async (id: number) => {
    if (!confirm('هل أنت متأكد من رغبتك في حذف دراسة الجدوى العقارية هذه نهائياً؟')) return;
    try {
      await db.real_estate_studies.delete(id);
      onRefresh();
    } catch (err) {
      console.error('Failed to delete study:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-white">دراسات الجدوى العقارية والفرص الاستثمارية</h2>
          <p className="text-xs md:text-sm text-slate-400">تحليل الأراضي والمشروعات وحساب العائد المتوقع على رأس المال (ROI) والدخل التشغيلي الصافي (NOI).</p>
        </div>

        <div className="flex gap-2 text-sm font-bold">
          <button
            onClick={() => exportFeasibilityStudiesToExcel(studies)}
            disabled={studies.length === 0}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-800 px-4 py-2.5 rounded-xl transition disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>تصدير لـ Excel</span>
          </button>
          
          <button
            onClick={() => setIsPreviewOpen(true)}
            disabled={studies.length === 0}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-amber-500 border border-slate-800 px-4 py-2.5 rounded-xl transition disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>معاينة وطباعة PDF</span>
          </button>

          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2.5 rounded-xl transition shadow-lg hover:shadow-amber-500/10"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة فرصة استثمارية</span>
          </button>
        </div>
      </div>

      {/* Grid of study cards with mathematical calculations */}
      {studies.length === 0 ? (
        <div className="text-center py-24 bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <Percent className="h-16 w-16 text-slate-700 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-bold text-white mb-1">لا توجد دراسات جدوى مسجلة</h3>
          <p className="text-xs text-slate-400 mb-6">انقر على الزر لإطلاق دراسة جدوى جديدة وتحليل العوائد والأرباح التشغيلية للعقارات.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl transition shadow-lg text-sm"
          >
            تحليل فرصة استثمارية
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {studies.map((study, index) => {
            // MATH CALCULATIONS MENTIONED IN MARKDOWN:
            const netProfit = study.expectedSellingPrice - study.capitalCost;
            const roi = study.capitalCost > 0 ? (netProfit / study.capitalCost) * 100 : 0;
            const noi = study.annualRentalIncome - study.operatingExpenses;
            const rentalYield = study.capitalCost > 0 ? (noi / study.capitalCost) * 100 : 0;

            return (
              <div 
                key={study.id || index}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top line with title and actions */}
                  <div className="flex justify-between items-start border-b border-slate-800 pb-3 mb-4">
                    <div>
                      <h3 className="text-lg font-black text-white">{study.propertyName}</h3>
                      <span className="text-[10px] text-slate-500 font-bold block mt-0.5">دراسة جدوى استثمارية عقارية</span>
                    </div>
                    <button
                      onClick={() => study.id && handleDeleteStudy(study.id)}
                      className="text-slate-500 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-500/10 transition"
                      title="حذف الفرصة"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Visual Analysis Panels */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-xs">
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[10px] block font-bold">تكلفة الإنشاء الكلية</span>
                      <span className="font-black text-white mt-1 block">{study.capitalCost.toLocaleString()} ر.س</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[10px] block font-bold">سعر البيع المتوقع</span>
                      <span className="font-black text-white mt-1 block">{study.expectedSellingPrice.toLocaleString()} ر.س</span>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-850">
                      <span className="text-slate-500 text-[10px] block font-bold">صافي أرباح البيع</span>
                      <span className={`font-black mt-1 block ${netProfit >= 0 ? 'text-green-500' : 'text-rose-500'}`}>
                        {netProfit.toLocaleString()} ر.س
                      </span>
                    </div>

                    <div className="bg-amber-500/10 p-3 rounded-xl border border-amber-500/20">
                      <span className="text-amber-400 text-[10px] block font-bold">عائد البيع (ROI)</span>
                      <span className="font-black text-amber-500 mt-1 block text-sm">{roi.toFixed(2)}%</span>
                    </div>
                  </div>

                  {/* Rental Feasibility Analysis Panel */}
                  <div className="bg-slate-950/60 p-4 border border-slate-800 rounded-xl space-y-3">
                    <span className="text-xs text-slate-400 font-bold block border-b border-slate-900 pb-1.5">
                      عائد الإيجار السنوي المقدر والتطوير
                    </span>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[11px]">
                      <div>
                        <span className="text-slate-500 block">الإيراد الإيجاري السنوي</span>
                        <span className="font-bold text-slate-300">{study.annualRentalIncome.toLocaleString()} ر.س</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">المصاريف التشغيلية</span>
                        <span className="font-bold text-slate-300">{study.operatingExpenses.toLocaleString()} ر.س</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">صافي الدخل NOI</span>
                        <span className="font-bold text-white">{noi.toLocaleString()} ر.س</span>
                      </div>
                      <div>
                        <span className="text-emerald-400 block">معدل العائد الإيجاري</span>
                        <span className="font-black text-emerald-500 text-xs">{rentalYield.toFixed(2)}% سنوياً</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Study Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-4">
              <h3 className="text-lg font-bold text-white">تحليل فرصة استثمار عقاري جديدة</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded-lg transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddStudy} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">اسم العقار / الأرض أو الفرصة *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: أرض أبحر التجارية لتطوير الشقق"
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">رأس المال والإنشاء الكلي *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={capitalCost}
                    onChange={(e) => setCapitalCost(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">سعر البيع المتوقع *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={expectedSellingPrice}
                    onChange={(e) => setExpectedSellingPrice(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">الدخل الإيجاري السنوي</label>
                  <input
                    type="number"
                    value={annualRentalIncome}
                    onChange={(e) => setAnnualRentalIncome(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">المصاريف التشغيلية السنوية</label>
                  <input
                    type="number"
                    value={operatingExpenses}
                    onChange={(e) => setOperatingExpenses(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-850 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-lg px-3 py-1.5 text-white"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 flex justify-end gap-2 text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl transition"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2 rounded-xl transition"
                >
                  إطلاق دراسة الجدوى
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Print & PDF Previewer */}
      <DocumentPreview
        type="feasibility"
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        profile={{
          id: 1,
          companyName: '',
          headerText: '',
          logoBase64: ''
        }}
        studies={studies}
      />

    </div>
  );
}
