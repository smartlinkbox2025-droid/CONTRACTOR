import * as XLSX from 'xlsx';
import { Project, ProjectItem, CashFlow, RealEstateStudy, calculateItemFinancials } from '../db';

/**
 * Configure Right-To-Left view for the worksheet
 */
function setWorksheetRTL(ws: XLSX.WorkSheet) {
  if (!ws['!views']) ws['!views'] = [];
  ws['!views'].push({ RTL: true });
}

/**
 * Export Project items (BOQ) to Excel
 */
export function exportProjectItemsToExcel(project: Project, items: ProjectItem[]) {
  const data = items.map((item, index) => {
    const financials = calculateItemFinancials(item);
    return {
      'م': index + 1,
      'اسم البند / الأعمال': item.name,
      'القطاع الهندسي': item.sector === 'CIVIL' ? 'مدني / إنشائي' : item.sector === 'ARCHITECTURAL' ? 'معماري وتشطيب' : 'إلكتروميكانيكال',
      'تكلفة المواد (ر.س)': item.materialCost,
      'تكلفة العمالة (ر.س)': item.laborCost,
      'شامل الضريبة': item.isVatInclusive ? 'نعم' : 'لا (15%)',
      'قيمة الضريبة (ر.س)': financials.vatAmount,
      'احتياطي الطوارئ (ر.س)': financials.contingencyAmount,
      'ربح المقاول (ر.س)': financials.profitAmount,
      'التكلفة الإجمالية للمالك (ر.س)': financials.totalOwnerCost,
      'نسبة الإنجاز الفعلي': `${item.completionPercent}%`
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  setWorksheetRTL(ws);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // م
    { wch: 35 },  // اسم البند
    { wch: 18 },  // القطاع
    { wch: 18 },  // تكلفة المواد
    { wch: 18 },  // تكلفة العمالة
    { wch: 15 },  // شامل الضريبة
    { wch: 18 },  // قيمة الضريبة
    { wch: 18 },  // الطوارئ
    { wch: 18 },  // الربح
    { wch: 25 },  // التكلفة الإجمالية
    { wch: 18 }   // نسبة الإنجاز
  ];
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'جدول الكميات والتكلفة');
  
  XLSX.writeFile(wb, `جدول_كميات_مشروع_${project.name.replace(/\s+/g, '_')}.xlsx`);
}

/**
 * Export Cash Flow statement to Excel
 */
export function exportCashFlowToExcel(flows: CashFlow[], projectNameMap: Record<number, string>) {
  const data = flows.map((flow, index) => {
    return {
      'م': index + 1,
      'المشروع المرتبط': flow.projectId === 0 ? 'حسابات عامة' : (projectNameMap[flow.projectId] || `مشروع #${flow.projectId}`),
      'نوع المعاملة': flow.type === 'INCOME' ? 'دخل / دفعة مستلمة (+)' : 'مصروف / خرج (-)',
      'القطاع الهندسي': flow.sector === 'CIVIL' ? 'مدني / إنشائي' : 
                        flow.sector === 'ARCHITECTURAL' ? 'معماري وتشطيب' : 
                        flow.sector === 'ELECTROMECHANICAL' ? 'إلكتروميكانيكال' : 
                        flow.sector === 'MANAGEMENT' ? 'إدارة وتشغيل' : 'أخرى',
      'المبلغ (ر.س)': flow.amount,
      'التاريخ': flow.date,
      'البيان والتفاصيل': flow.description
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  setWorksheetRTL(ws);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // م
    { wch: 25 },  // المشروع
    { wch: 20 },  // النوع
    { wch: 20 },  // القطاع
    { wch: 15 },  // المبلغ
    { wch: 15 },  // التاريخ
    { wch: 40 }   // التفاصيل
  ];
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'كشف التدفقات النقدية');

  XLSX.writeFile(wb, 'كشف_التدفقات_النقدية_العام.xlsx');
}

/**
 * Export Real Estate Feasibility Studies to Excel
 */
export function exportFeasibilityStudiesToExcel(studies: RealEstateStudy[]) {
  const data = studies.map((study, index) => {
    const netProfit = study.expectedSellingPrice - study.capitalCost;
    const roi = (netProfit / study.capitalCost) * 100;
    const noi = study.annualRentalIncome - study.operatingExpenses;
    const rentalYield = (noi / study.capitalCost) * 100;

    return {
      'م': index + 1,
      'اسم العقار / الأرض': study.propertyName,
      'رأس المال والإنشاء (ر.س)': study.capitalCost,
      'سعر البيع المتوقع (ر.س)': study.expectedSellingPrice,
      'صافي أرباح البيع المباشر (ر.س)': netProfit,
      'عائد الاستثمار لربح البيع (ROI)': `${roi.toFixed(2)}%`,
      'الدخل الإيجاري السنوي (ر.س)': study.annualRentalIncome,
      'المصاريف التشغيلية السنوية (ر.س)': study.operatingExpenses,
      'صافي الدخل الإيجاري السنوي (NOI)': noi,
      'العائد الإيجاري الصافي السنوي': `${rentalYield.toFixed(2)}%`
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  setWorksheetRTL(ws);

  // Set column widths
  const colWidths = [
    { wch: 5 },   // م
    { wch: 25 },  // اسم العقار
    { wch: 20 },  // رأس المال
    { wch: 20 },  // سعر البيع المتوقع
    { wch: 22 },  // صافي أرباح البيع
    { wch: 25 },  // عائد البيع
    { wch: 20 },  // الدخل الإيجاري
    { wch: 22 },  // المصاريف التشغيلية
    { wch: 22 },  // صافي الدخل NOI
    { wch: 25 }   // العائد الإيجاري
  ];
  ws['!cols'] = colWidths;

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'دراسات الجدوى العقارية');

  XLSX.writeFile(wb, 'دراسات_الجدوى_الاستثمارية_العقارية.xlsx');
}
