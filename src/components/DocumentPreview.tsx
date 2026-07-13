import React from 'react';
import { CompanyProfile, Project, ProjectItem, calculateItemFinancials } from '../db';
import CompanyLogo from './CompanyLogo';
import { X, Printer, FileText } from 'lucide-react';

interface DocumentPreviewProps {
  type: 'boq' | 'contract' | 'cashflow' | 'feasibility';
  isOpen: boolean;
  onClose: () => void;
  profile: CompanyProfile;
  project?: Project;
  projectItems?: ProjectItem[];
  // Contract specific props
  contractData?: {
    ownerName: string;
    contractorName: string;
    durationDays: number;
    advancePercent: number;
    retentionPercent: number;
    delayPenalty: number;
  };
  // General props for print data
  cashFlows?: any[];
  projectNameMap?: Record<number, string>;
  studies?: any[];
}

export default function DocumentPreview({
  type,
  isOpen,
  onClose,
  profile,
  project,
  projectItems = [],
  contractData,
  cashFlows = [],
  projectNameMap = {},
  studies = []
}: DocumentPreviewProps) {
  if (!isOpen) return null;

  const today = new Date().toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Calculate project financial sums
  const totalBaseMaterial = projectItems.reduce((acc, item) => acc + item.materialCost, 0);
  const totalBaseLabor = projectItems.reduce((acc, item) => acc + item.laborCost, 0);
  
  let totalVat = 0;
  let totalContingency = 0;
  let totalProfit = 0;
  let totalOwnerCost = 0;

  projectItems.forEach(item => {
    const calc = calculateItemFinancials(item);
    totalVat += calc.vatAmount;
    totalContingency += calc.contingencyAmount;
    totalProfit += calc.profitAmount;
    totalOwnerCost += calc.totalOwnerCost;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 no-print">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Top Control Bar */}
        <div className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 text-amber-500" />
            <h3 className="text-lg font-bold text-white">
              {type === 'boq' && 'معاينة جدول كميات وتكاليف المشروع'}
              {type === 'contract' && 'معاينة عقد المقاولة الإنشائي'}
              {type === 'cashflow' && 'معاينة كشف التدفقات النقدية'}
              {type === 'feasibility' && 'معاينة تقرير دراسة الجدوى العقارية'}
            </h3>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 px-4 py-2 rounded-xl font-bold transition-all shadow-md hover:shadow-amber-500/20"
            >
              <Printer className="h-4 w-4" />
              <span>طباعة وتصدير PDF</span>
            </button>
            <button
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-2 rounded-xl transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Paper Sheet View (A4 Styled representation) */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-950/40">
          <div 
            id="print-document" 
            className="bg-white text-slate-900 mx-auto p-8 md:p-12 shadow-lg min-h-[297mm] w-full max-w-[210mm] relative flex flex-col"
            dir="rtl"
          >
            
            {/* 1. Official Letterhead Header */}
            <div className="border-b-4 border-slate-900 pb-6 mb-8 flex justify-between items-start">
              <div className="flex-1">
                <h1 className="text-xl md:text-2xl font-black text-slate-900 leading-tight">
                  {profile.companyName || 'مؤسسة بحر جدة للمقاولات (JSEA)'}
                </h1>
                <p className="text-xs md:text-sm text-slate-600 mt-1 font-semibold">
                  {profile.headerText || 'مقاولات وتطوير عقاري | جدة'}
                </p>
                <div className="h-1 w-24 bg-amber-500 mt-3 rounded"></div>
                <div className="text-xs text-slate-500 mt-4 space-y-1">
                  <div>التاريخ: {today}</div>
                  {project && <div>المشروع: {project.name}</div>}
                  {project && <div>الموقع: {project.location || 'جدة'}</div>}
                </div>
              </div>
              <div className="flex flex-col items-center">
                <CompanyLogo size={70} showText={true} customLogoBase64={profile.logoBase64} />
              </div>
            </div>

            {/* Document Title / Banner */}
            <div className="text-center mb-8">
              <span className="bg-slate-900 text-amber-500 text-sm md:text-base font-bold px-6 py-2 rounded-lg inline-block border-2 border-slate-900 uppercase tracking-wider">
                {type === 'boq' && 'جدول تفاصيل كميات وتكاليف بنود المشروع'}
                {type === 'contract' && 'وثيقة عقد اتفاقية أعمال إنشائية ومقاولة'}
                {type === 'cashflow' && 'تقرير كشف حركة التدفقات النقدية والسيولة'}
                {type === 'feasibility' && 'تقرير دراسة جدوى استثمارية وتطوير عقاري'}
              </span>
            </div>

            {/* 2. Document Content Area */}
            <div className="flex-1 text-sm text-slate-800 leading-relaxed">
              
              {/* TYPE A: BOQ PREVIEW */}
              {type === 'boq' && project && (
                <div>
                  <div className="bg-slate-100 p-4 rounded-lg mb-6 grid grid-cols-2 md:grid-cols-3 gap-4 border border-slate-200">
                    <div>
                      <span className="text-xs text-slate-500 block">اسم المشروع</span>
                      <span className="font-bold text-slate-900">{project.name}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">نوع المبنى</span>
                      <span className="font-bold text-slate-900">{project.type}</span>
                    </div>
                    <div>
                      <span className="text-xs text-slate-500 block">موقع التنفيذ</span>
                      <span className="font-bold text-slate-900">{project.location || 'جدة'}</span>
                    </div>
                  </div>

                  <table className="w-full text-right border-collapse border border-slate-300 text-xs mb-6">
                    <thead>
                      <tr className="bg-slate-900 text-white border-b border-slate-300">
                        <th className="p-2 border border-slate-300 text-center w-8">م</th>
                        <th className="p-2 border border-slate-300">البند / طبيعة الأعمال</th>
                        <th className="p-2 border border-slate-300 text-center">القطاع</th>
                        <th className="p-2 border border-slate-300 text-center">المواد</th>
                        <th className="p-2 border border-slate-300 text-center">العمالة</th>
                        <th className="p-2 border border-slate-300 text-center">الضريبة</th>
                        <th className="p-2 border border-slate-300 text-center">الطوارئ</th>
                        <th className="p-2 border border-slate-300 text-center">الربح</th>
                        <th className="p-2 border border-slate-300 text-center font-bold">التكلفة الإجمالية</th>
                        <th className="p-2 border border-slate-300 text-center">الإنجاز</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projectItems.map((item, idx) => {
                        const calc = calculateItemFinancials(item);
                        return (
                          <tr key={item.id || idx} className="border-b border-slate-300 hover:bg-slate-50">
                            <td className="p-2 border border-slate-300 text-center">{idx + 1}</td>
                            <td className="p-2 border border-slate-300 font-semibold text-slate-900">{item.name}</td>
                            <td className="p-2 border border-slate-300 text-center text-[10px]">
                              {item.sector === 'CIVIL' && 'مدني'}
                              {item.sector === 'ARCHITECTURAL' && 'معماري'}
                              {item.sector === 'ELECTROMECHANICAL' && 'كهرباء/سباكة'}
                            </td>
                            <td className="p-2 border border-slate-300 text-center">{item.materialCost.toLocaleString()} ر.س</td>
                            <td className="p-2 border border-slate-300 text-center">{item.laborCost.toLocaleString()} ر.س</td>
                            <td className="p-2 border border-slate-300 text-center text-slate-500">{calc.vatAmount.toLocaleString()} ر.س</td>
                            <td className="p-2 border border-slate-300 text-center text-slate-500">{calc.contingencyAmount.toLocaleString()} ر.s</td>
                            <td className="p-2 border border-slate-300 text-center text-slate-500">{calc.profitAmount.toLocaleString()} ر.س</td>
                            <td className="p-2 border border-slate-300 text-center font-bold text-slate-900">{calc.totalOwnerCost.toLocaleString()} ر.س</td>
                            <td className="p-2 border border-slate-300 text-center font-medium text-amber-600">{item.completionPercent}%</td>
                          </tr>
                        );
                      })}
                      
                      {/* Financial Totals */}
                      <tr className="bg-slate-100 font-bold border-t-2 border-slate-900">
                        <td colSpan={3} className="p-3 border border-slate-300 text-center">الإجماليات الكلية للمشروع</td>
                        <td className="p-3 border border-slate-300 text-center text-slate-900">{totalBaseMaterial.toLocaleString()} ر.س</td>
                        <td className="p-3 border border-slate-300 text-center text-slate-900">{totalBaseLabor.toLocaleString()} ر.س</td>
                        <td className="p-3 border border-slate-300 text-center text-slate-600">{totalVat.toLocaleString()} ر.س</td>
                        <td className="p-3 border border-slate-300 text-center text-slate-600">{totalContingency.toLocaleString()} ر.س</td>
                        <td className="p-3 border border-slate-300 text-center text-slate-600">{totalProfit.toLocaleString()} ر.س</td>
                        <td className="p-3 border border-slate-300 text-center text-lg text-slate-900 underline" colSpan={2}>
                          {totalOwnerCost.toLocaleString()} ر.س
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <p className="text-xs text-slate-500 mt-4 leading-normal">
                    * يمثل هذا المستند بياناً تفصيلياً معتمداً للكميات والأسعار المقدرة من قبل المؤسسة للمشروع المذكور أعلاه وفقاً للأنظمة والمواصفات المتبعة.
                  </p>
                </div>
              )}

              {/* TYPE B: CONTRACT PREVIEW */}
              {type === 'contract' && project && contractData && (
                <div className="space-y-4 text-xs md:text-sm">
                  <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2 mb-4 leading-normal">
                    <p><strong>الطرف الأول (المالك المستفيد):</strong> {contractData.ownerName || 'المحترم / صاحب العمل'}</p>
                    <p><strong>الطرف الثاني (المقاول المنفذ):</strong> {contractData.contractorName || profile.companyName}</p>
                    <p><strong>موضوع التعاقد:</strong> تنفيذ أعمال المقاولة والبناء الموضحة بجدول بنود كميات المشروع المرفق.</p>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-300 pb-1 mt-6">تمهيد العقد وأهدافه</h4>
                  <p className="text-justify leading-relaxed text-slate-700">
                    حيث أن الطرف الأول يمتلك الأرض الواقعة في <strong className="text-slate-950">{project.location || 'جدة'}</strong> ويرغب في إنشاء وإكمال مشروع من نوع <strong className="text-slate-950">{project.type}</strong> وهو المشروع المسمى <strong className="text-slate-950">({project.name})</strong>، وحيث أن الطرف الثاني مقاول إنشائي مرخص ومؤهل ولديه الخبرة التامة، فقد تلاقت الإرادات على توقيع هذا العقد وفق البنود التالية:
                  </p>

                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-300 pb-1 mt-6">المادة الأولى: وثائق التعاقد والقيمة المالية</h4>
                  <p className="text-justify leading-relaxed text-slate-700">
                    يعتبر التمهيد وجدول الكميات وبنود تفتيت التكلفة المرفق جزءاً لا يتجزأ من هذا العقد. القيمة الإجمالية المقدرة لتنفيذ أعمال هذا العقد هي: <strong className="text-slate-950 text-base">{totalOwnerCost.toLocaleString()} ر.س</strong> (فقط {totalOwnerCost.toLocaleString()} ريال سعودي لا غير)، ويتم دفعها كدفعات على النحو التالي:
                  </p>

                  {/* Payments calculation breakdown */}
                  <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-200/60 my-4">
                    <h5 className="font-bold text-slate-900 mb-2">الجدولة المالية وعملية الصرف للدفعات:</h5>
                    <ul className="list-disc list-inside space-y-2 text-slate-800">
                      <li>
                        <strong>الدفعة المقدمة (%{contractData.advancePercent}):</strong> يتم صرفها للطرف الثاني عند توقيع العقد وقيمتها:
                        <span className="font-bold text-slate-950 mx-1">
                          {((totalOwnerCost * contractData.advancePercent) / 100).toLocaleString()} ر.س
                        </span>
                      </li>
                      <li>
                        <strong>محبوس ضمان الصيانة (%{contractData.retentionPercent}):</strong> يُحتجز كضمان للأعمال لحين الاستلام النهائي وقيمته:
                        <span className="font-bold text-slate-950 mx-1">
                          {((totalOwnerCost * contractData.retentionPercent) / 100).toLocaleString()} ر.س
                        </span>
                      </li>
                      <li>
                        <strong>صافي المستخلصات الإنشائية المتبقية (%{100 - contractData.advancePercent - contractData.retentionPercent}):</strong> يتم صرفها مقسمة على مراحل الإنجاز الفعلي وقيمتها الكلية:
                        <span className="font-bold text-slate-950 mx-1">
                          {(totalOwnerCost - ((totalOwnerCost * (contractData.advancePercent + contractData.retentionPercent)) / 100)).toLocaleString()} ر.س
                        </span>
                      </li>
                    </ul>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-300 pb-1 mt-6">المادة الثانية: مدة التنفيذ وغرامات التأخير</h4>
                  <p className="text-justify leading-relaxed text-slate-700">
                    يلتزم الطرف الثاني بإنجاز وتسليم كافة الأعمال موضوع هذا العقد بالكامل خلال مدة أقصاها <strong className="text-slate-950">{contractData.durationDays} يوماً</strong> من تاريخ توقيع العقد وصرف الدفعة المقدمة. وفي حال تأخر الطرف الثاني عن التسليم يطبق عليه غرامة مالية يومية قدرها <strong className="text-slate-950">{contractData.delayPenalty} ر.س</strong> عن كل يوم تأخير.
                  </p>

                  <h4 className="font-bold text-slate-900 text-sm border-b border-slate-300 pb-1 mt-6">المادة الثالثة: القوة القاهرة والتحكيم</h4>
                  <p className="text-justify leading-relaxed text-slate-700">
                    يخضع هذا العقد لأنظمة ومحاكم المملكة العربية السعودية، وأي نزاع ينشأ لا سمح الله يتم حله ودياً، وفي حال تعذر ذلك يتم اللجوء للتحكيم الهندسي أو الجهات القضائية المختصة بمدينة جدة كمرجع أساسي معتمد للأطراف.
                  </p>
                </div>
              )}

              {/* TYPE C: CASH FLOW PREVIEW */}
              {type === 'cashflow' && (
                <div>
                  <p className="text-slate-600 mb-4 font-semibold text-xs text-center">
                    سجل كامل بحركة التدفقات النقدية والسيولة المسجلة في الخزينة حتى اليوم
                  </p>

                  <table className="w-full text-right border-collapse border border-slate-300 text-xs">
                    <thead>
                      <tr className="bg-slate-900 text-white border-b border-slate-300">
                        <th className="p-2 border border-slate-300 text-center w-8">م</th>
                        <th className="p-2 border border-slate-300">المشروع المرتبط</th>
                        <th className="p-2 border border-slate-300 text-center">نوع الحركة</th>
                        <th className="p-2 border border-slate-300 text-center">القطاع الهندسي</th>
                        <th className="p-2 border border-slate-300 text-center">التاريخ</th>
                        <th className="p-2 border border-slate-300">البيان / التفاصيل</th>
                        <th className="p-2 border border-slate-300 text-center font-bold">المبلغ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cashFlows.map((flow, idx) => (
                        <tr key={flow.id || idx} className="border-b border-slate-300 hover:bg-slate-50">
                          <td className="p-2 border border-slate-300 text-center">{idx + 1}</td>
                          <td className="p-2 border border-slate-300 font-semibold text-slate-900">
                            {flow.projectId === 0 ? 'حسابات عامة' : (projectNameMap[flow.projectId] || `مشروع #${flow.projectId}`)}
                          </td>
                          <td className="p-2 border border-slate-300 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              flow.type === 'INCOME' 
                                ? 'bg-green-100 text-green-800 border border-green-200' 
                                : 'bg-rose-100 text-rose-800 border border-rose-200'
                            }`}>
                              {flow.type === 'INCOME' ? 'دفعة مقبوضة (+)' : 'مصروف خرج (-)'}
                            </span>
                          </td>
                          <td className="p-2 border border-slate-300 text-center text-slate-600">
                            {flow.sector === 'CIVIL' && 'مدني'}
                            {flow.sector === 'ARCHITECTURAL' && 'معماري'}
                            {flow.sector === 'ELECTROMECHANICAL' && 'كهرباء/سباكة'}
                            {flow.sector === 'MANAGEMENT' && 'إدارة'}
                            {flow.sector === 'OTHER' && 'أخرى'}
                          </td>
                          <td className="p-2 border border-slate-300 text-center text-slate-500">{flow.date}</td>
                          <td className="p-2 border border-slate-300 text-slate-700">{flow.description}</td>
                          <td className={`p-2 border border-slate-300 text-center font-bold ${
                            flow.type === 'INCOME' ? 'text-green-700' : 'text-rose-600'
                          }`}>
                            {flow.type === 'INCOME' ? '+' : '-'}{flow.amount.toLocaleString()} ر.س
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {/* Calculate Net Safe Balance */}
                  <div className="flex justify-end mt-6">
                    <div className="bg-slate-900 text-white p-4 rounded-xl border-2 border-slate-900 text-center w-64">
                      <span className="text-xs text-amber-500 block">صافي السيولة النقدية المتوفرة</span>
                      <span className="text-xl font-black">
                        {cashFlows.reduce((acc, f) => acc + (f.type === 'INCOME' ? f.amount : -f.amount), 0).toLocaleString()} ر.س
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* TYPE D: FEASIBILITY PREVIEW */}
              {type === 'feasibility' && (
                <div>
                  <p className="text-slate-600 mb-6 font-semibold text-xs text-center">
                    تقرير تحليلي مفصل لدراسات الجدوى العقارية والمحافظ الاستثمارية الجاهزة
                  </p>

                  <div className="space-y-6">
                    {studies.map((study, idx) => {
                      const netProfit = study.expectedSellingPrice - study.capitalCost;
                      const roi = (netProfit / study.capitalCost) * 100;
                      const noi = study.annualRentalIncome - study.operatingExpenses;
                      const rentalYield = (noi / study.capitalCost) * 100;

                      return (
                        <div key={study.id || idx} className="border border-slate-300 rounded-xl p-6 bg-slate-50 space-y-4 page-break-inside-avoid">
                          <div className="border-b border-slate-300 pb-2 flex justify-between items-center">
                            <h4 className="font-bold text-slate-900 text-base">#{idx + 1} - {study.propertyName}</h4>
                            <span className="text-xs font-semibold bg-slate-200 text-slate-800 px-3 py-1 rounded-full">دراسة جدوى متكاملة</span>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div>
                              <span className="text-slate-500 block">رأس المال والإنشاء</span>
                              <span className="font-bold text-slate-900 text-sm">{study.capitalCost.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">سعر البيع المتوقع</span>
                              <span className="font-bold text-slate-900 text-sm">{study.expectedSellingPrice.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">أرباح البيع المباشر</span>
                              <span className="font-bold text-green-700 text-sm">{netProfit.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">العائد المباشر على الاستثمار ROI</span>
                              <span className="font-black text-amber-600 text-sm">{roi.toFixed(2)}%</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs bg-white p-3 rounded-lg border border-slate-200">
                            <div>
                              <span className="text-slate-500 block">الإيجار السنوي المتوقع</span>
                              <span className="font-semibold text-slate-800">{study.annualRentalIncome.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">المصاريف التشغيلية</span>
                              <span className="font-semibold text-slate-800">{study.operatingExpenses.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">صافي الدخل السنوي NOI</span>
                              <span className="font-bold text-slate-900">{noi.toLocaleString()} ر.س</span>
                            </div>
                            <div>
                              <span className="text-slate-500 block">معدل العائد الصافي السنوي</span>
                              <span className="font-black text-emerald-600">{rentalYield.toFixed(2)}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>

            {/* 3. Official Signatures Footer (Contract / Document) */}
            <div className="border-t-2 border-slate-400 pt-8 mt-12 grid grid-cols-2 gap-8 text-xs text-center">
              <div>
                <p className="font-bold text-slate-900 mb-10">الطرف الأول (صاحب العمل / المالك المعتمد)</p>
                <div className="h-0.5 w-32 bg-slate-400 mx-auto mb-2"></div>
                <p className="text-slate-500">التوقيع والختم</p>
              </div>
              <div>
                <p className="font-bold text-slate-900 mb-10">الطرف الثاني (المقاول المنفذ / المؤسسة)</p>
                <div className="h-0.5 w-32 bg-slate-400 mx-auto mb-2"></div>
                <p className="text-slate-500">التوقيع والختم المعتمد</p>
              </div>
            </div>

            {/* Footer page details */}
            <div className="text-[10px] text-slate-400 mt-12 text-center border-t border-slate-200 pt-4 flex justify-between">
              <span>تطبيق المقاول والاستثمار العقاري الذكي - PWA</span>
              <span>صفحة 1 من 1</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
