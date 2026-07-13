import React from 'react';
import { Project, CashFlow, RealEstateStudy } from '../db';
import { 
  Building2, 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Briefcase, 
  FileCheck, 
  MapPin, 
  Clock 
} from 'lucide-react';

interface DashboardProps {
  projects: Project[];
  cashFlows: CashFlow[];
  studies: RealEstateStudy[];
  onNavigate: (tab: string) => void;
  onSelectProject: (projectId: number) => void;
}

export default function Dashboard({
  projects,
  cashFlows,
  studies,
  onNavigate,
  onSelectProject,
}: DashboardProps) {
  // Calculate analytics
  const totalProjectsCount = projects.length;
  
  const totalIncome = cashFlows
    .filter(f => f.type === 'INCOME')
    .reduce((acc, f) => acc + f.amount, 0);

  const totalExpense = cashFlows
    .filter(f => f.type === 'EXPENSE')
    .reduce((acc, f) => acc + f.amount, 0);

  const netLiquidity = totalIncome - totalExpense;
  const totalStudiesCount = studies.length;

  // Last 3 projects added
  const recentProjects = [...projects]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 3);

  // Last 4 cash flow actions
  const recentFlows = [...cashFlows]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-l from-blue-900 via-blue-950 to-indigo-900 border border-blue-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-white leading-tight">
            لوحة الإشراف المالي والإنشائي الذكي
          </h2>
          <p className="text-blue-100/80 text-sm mt-2 max-w-xl">
            مرحباً بك في النظام القيادي المتكامل لإدارة المقاولات، حساب وتفتيت التكاليف الهندسية، مراقبة التدفقات النقدية الفورية، ودراسة جدوى التطوير العقاري.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => onNavigate('projects')}
            className="bg-white hover:bg-slate-100 text-blue-950 font-bold px-5 py-3 rounded-xl transition shadow-lg text-sm"
          >
            إضافة مشروع جديد
          </button>
          <button
            onClick={() => onNavigate('cashflow')}
            className="bg-blue-800 hover:bg-blue-700 text-white font-semibold px-5 py-3 rounded-xl border border-blue-600 transition text-sm"
          >
            حسابات الخزينة
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Total Projects */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition duration-250">
          <div>
            <span className="text-xs font-bold text-slate-500 block mb-1">المشاريع الإنشائية</span>
            <span className="text-2xl font-black text-slate-900">{totalProjectsCount}</span>
            <span className="text-[10px] text-blue-700 block mt-1 font-bold">تحت الإدارة والتنفيذ</span>
          </div>
          <div className="bg-blue-50 text-blue-700 border border-blue-100 p-3 rounded-xl">
            <Building2 className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 2: Net Cash Reserve */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition duration-250">
          <div>
            <span className="text-xs font-bold text-slate-500 block mb-1">السيولة النقدية الكلية</span>
            <span className={`text-2xl font-black ${netLiquidity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {netLiquidity.toLocaleString()} ر.س
            </span>
            <span className="text-[10px] text-slate-500 block mt-1 font-semibold">صافي رصيد الخزينة الحالي</span>
          </div>
          <div className="bg-purple-50 text-purple-700 border border-purple-100 p-3 rounded-xl">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 3: Total Income */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition duration-250">
          <div>
            <span className="text-xs font-bold text-slate-500 block mb-1">إجمالي المقبوضات (الوارد)</span>
            <span className="text-2xl font-black text-emerald-600">
              {totalIncome.toLocaleString()} {totalIncome > 0 && 'ر.س'}
            </span>
            <span className="text-[10px] text-emerald-600 block mt-1 font-bold">دفعات الملاك والمستثمرين</span>
          </div>
          <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 p-3 rounded-xl">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Metric 4: Total Expenses */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between shadow-xs hover:shadow-md transition duration-250">
          <div>
            <span className="text-xs font-bold text-slate-500 block mb-1">إجمالي المصروفات (المنصرف)</span>
            <span className="text-2xl font-black text-rose-600">
              {totalExpense.toLocaleString()} {totalExpense > 0 && 'ر.س'}
            </span>
            <span className="text-[10px] text-rose-600 block mt-1 font-bold">مصاريف المواد والعمالة والموردين</span>
          </div>
          <div className="bg-rose-50 text-rose-700 border border-rose-100 p-3 rounded-xl">
            <TrendingDown className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* 3. Detailed Sections: Recent Projects & Recent Flows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle Column: Recent Projects */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-blue-700" />
                <h3 className="font-black text-lg text-slate-900">المشاريع المضافة مؤخراً</h3>
              </div>
              <button
                onClick={() => onNavigate('projects')}
                className="text-xs font-bold text-blue-750 hover:underline"
              >
                عرض كل المشاريع ←
              </button>
            </div>

            {recentProjects.length === 0 ? (
              <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                <Building2 className="h-10 w-10 mx-auto mb-3 opacity-30 text-slate-400" />
                <p className="text-sm">لم تقم بإضافة أي مشاريع حتى الآن</p>
                <button
                  onClick={() => onNavigate('projects')}
                  className="mt-3 text-xs bg-blue-50 text-blue-700 hover:bg-blue-100 px-3 py-1.5 rounded-lg font-bold transition border border-blue-100"
                >
                  إضافة مشروعك الأول
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {recentProjects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => proj.id && onSelectProject(proj.id)}
                    className="group bg-slate-50/50 hover:bg-blue-50/30 border border-slate-150 hover:border-blue-200 p-4 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:translate-x-1"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-100 text-blue-700 p-2.5 rounded-lg group-hover:bg-blue-750 group-hover:text-white transition border border-slate-200/50">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm group-hover:text-blue-750 transition">
                          {proj.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                          <span className="bg-slate-200/80 px-2 py-0.5 rounded text-[10px] text-slate-700 font-bold">
                            {proj.type}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            {proj.location || 'جدة'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 font-mono">
                      {new Date(proj.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick stats bottom */}
          {recentProjects.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-150 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                اكتشف جداول الكميات والعقود بالنقر على المشروع
              </span>
              <span className="font-bold text-blue-700">إجمالي {totalProjectsCount} مشاريع</span>
            </div>
          )}
        </div>

        {/* Right Column: General Cash Flow Activity */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-purple-600" />
                <h3 className="font-black text-lg text-slate-900">الحركات المالية الأخيرة</h3>
              </div>
              <button
                onClick={() => onNavigate('cashflow')}
                className="text-xs font-bold text-blue-700 hover:underline"
              >
                دفتر الخزينة ←
              </button>
            </div>

            {recentFlows.length === 0 ? (
              <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                <DollarSign className="h-10 w-10 mx-auto mb-3 opacity-30 text-slate-400" />
                <p className="text-sm">لا توجد حركات مالية مسجلة</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentFlows.map((flow) => (
                  <div
                    key={flow.id}
                    className="bg-slate-50/50 p-3 rounded-xl border border-slate-150 flex items-center justify-between text-xs hover:border-slate-300 transition"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800 max-w-[150px] truncate">
                        {flow.description}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-450">
                        <span className={`px-1.5 py-0.5 rounded font-bold ${
                          flow.type === 'INCOME' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
                        }`}>
                          {flow.type === 'INCOME' ? 'دخل' : 'صرف'}
                        </span>
                        <span>•</span>
                        <span>{flow.date}</span>
                      </div>
                    </div>
                    <span className={`font-black font-mono text-sm ${
                      flow.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {flow.type === 'INCOME' ? '+' : '-'}{flow.amount.toLocaleString()} ر.س
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick feasibility counts */}
          <div className="mt-6 pt-4 border-t border-slate-150 bg-slate-50 p-3 rounded-xl border border-slate-200/70 flex items-center justify-between text-xs text-slate-500">
            <div>
              <span className="block text-slate-450 text-[10px] font-bold">دراسات الجدوى النشطة</span>
              <span className="text-sm font-bold text-slate-800">{totalStudiesCount} دراسات جاهزة</span>
            </div>
            <button
              onClick={() => onNavigate('studies')}
              className="bg-white hover:bg-slate-100 text-[10px] text-slate-700 font-bold px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs transition"
            >
              عرض الفرص الاستثمارية
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
