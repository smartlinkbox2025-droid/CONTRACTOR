import React, { useState } from 'react';
import { db, CompanyProfile } from '../db';
import CompanyLogo from './CompanyLogo';
import { 
  Settings, 
  Database, 
  Upload, 
  Download, 
  Save, 
  Building2, 
  FileText,
  CheckCircle 
} from 'lucide-react';

interface SettingsBackupProps {
  profile: CompanyProfile;
  onRefresh: () => void;
}

export default function SettingsBackup({
  profile,
  onRefresh,
}: SettingsBackupProps) {
  const [companyName, setCompanyName] = useState(profile.companyName || 'مؤسسة بحر جدة للمقاولات (JSEA)');
  const [headerText, setHeaderText] = useState(profile.headerText || 'مقاولات وتطوير عقاري | جدة');
  const [logoBase64, setLogoBase64] = useState(profile.logoBase64 || '');
  const [statusMessage, setStatusMessage] = useState('');

  // Handle saving company profile settings
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await db.company_profile.put({
        id: 1,
        companyName: companyName.trim(),
        headerText: headerText.trim(),
        logoBase64: logoBase64.trim()
      });
      showStatus('تم حفظ بروفايل الشركة وشعار المؤسسة بنجاح!');
      onRefresh();
    } catch (err) {
      console.error('Failed to save profile:', err);
      showStatus('عذراً، فشل حفظ البيانات.');
    }
  };

  // Convert uploaded logo file to base64
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64Str = event.target?.result as string;
      setLogoBase64(base64Str);
      showStatus('تم رفع وتحويل صورة الشعار بنجاح! اضغط على حفظ للتأكيد.');
    };
    reader.readAsDataURL(file);
  };

  // Helper for status notification
  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  // 1. DATABASE BACKUP EXPORT
  const handleExportBackup = async () => {
    try {
      const backupData = {
        company_profile: await db.company_profile.toArray(),
        projects: await db.projects.toArray(),
        project_items: await db.project_items.toArray(),
        cash_flow: await db.cash_flow.toArray(),
        real_estate_studies: await db.real_estate_studies.toArray()
      };

      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `Backup_AqarMoqawel_${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      
      showStatus('تم تنزيل ملف النسخ الاحتياطي للجهاز بنجاح!');
    } catch (err) {
      console.error('Failed to export backup:', err);
      showStatus('فشل تصدير النسخة الاحتياطية.');
    }
  };

  // 2. DATABASE RESTORE IMPORT
  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('تنذير: سيقوم استرجاع هذه النسخة بمسح كافة المشاريع والبنود والعمليات الحالية واستبدالها ببيانات ملف النسخ الاحتياطي بالكامل. هل ترغب بالاستمرار؟')) {
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const jsonStr = event.target?.result as string;
        const backupData = JSON.parse(jsonStr);

        await db.transaction('rw', [
          db.company_profile, 
          db.projects, 
          db.project_items, 
          db.cash_flow, 
          db.real_estate_studies
        ], async () => {
          if (backupData.company_profile) {
            await db.company_profile.clear();
            await db.company_profile.bulkAdd(backupData.company_profile);
          }
          if (backupData.projects) {
            await db.projects.clear();
            await db.projects.bulkAdd(backupData.projects);
          }
          if (backupData.project_items) {
            await db.project_items.clear();
            await db.project_items.bulkAdd(backupData.project_items);
          }
          if (backupData.cash_flow) {
            await db.cash_flow.clear();
            await db.cash_flow.bulkAdd(backupData.cash_flow);
          }
          if (backupData.real_estate_studies) {
            await db.real_estate_studies.clear();
            await db.real_estate_studies.bulkAdd(backupData.real_estate_studies);
          }
        });

        // Load new values to state
        const updatedProfile = await db.company_profile.get(1);
        if (updatedProfile) {
          setCompanyName(updatedProfile.companyName);
          setHeaderText(updatedProfile.headerText);
          setLogoBase64(updatedProfile.logoBase64);
        }

        showStatus('تمت استعادة قاعدة البيانات بالكامل وتحديث النوافذ بنجاح!');
        onRefresh();
      } catch (err) {
        console.error('Failed to import database backup:', err);
        showStatus('عذراً، الملف المرفوع غير صالح أو تالف.');
      } finally {
        e.target.value = ''; // Reset input
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-white">إعدادات النظام والنسخ الاحتياطي</h2>
        <p className="text-xs md:text-sm text-slate-400">تخصيص الهوية الإنشائية لبروفايل المؤسسة وإجراء حزم التصدير والنسخ الاحتياطي لقاعدة البيانات.</p>
      </div>

      {statusMessage && (
        <div className="bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-xl px-4 py-3 text-xs font-bold flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Panel 1: Institution Profile Setup */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-white text-sm border-b border-slate-800 pb-3 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-amber-500" />
            <span>بروفايل الهوية المؤسسية (ترويسة التقارير والعقود)</span>
          </h3>

          <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-400 font-bold block mb-1">اسم المنشأة أو المؤسسة الرسمية</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
              />
            </div>

            <div>
              <label className="text-slate-400 font-bold block mb-1">النص التعريفي للهيدر (شرح الخدمة والموقع)</label>
              <input
                type="text"
                required
                value={headerText}
                onChange={(e) => setHeaderText(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 rounded-xl px-4 py-2 text-white"
              />
            </div>

            <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <label className="text-slate-300 font-bold block mb-2">شعار المؤسسة (صورة للتقارير)</label>
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 px-4 py-2 rounded-xl flex items-center gap-2 transition font-semibold">
                    <Upload className="h-4 w-4 text-amber-500" />
                    <span>رفع صورة الشعار</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {logoBase64 && (
                    <button
                      type="button"
                      onClick={() => setLogoBase64('')}
                      className="text-xs text-rose-500 hover:underline"
                    >
                      إعادة التعيين لشعار JSEA
                    </button>
                  )}
                </div>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  * يفضل رفع صورة شفافة مربعة ليتم رسمها كلوغو رسمي مدمج في عقود الملاك وجداول كميات PDF.
                </p>
              </div>

              {/* Logo Preview box */}
              <div className="flex flex-col items-center justify-center bg-slate-900 p-4 rounded-xl border border-slate-850 min-h-[120px]">
                <span className="text-[9px] text-slate-500 block mb-2">معاينة حية للشعار في الهيدر:</span>
                <CompanyLogo size={60} customLogoBase64={logoBase64} showText={true} />
              </div>
            </div>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl transition w-full shadow-lg hover:shadow-amber-500/10"
            >
              <Save className="h-4 w-4" />
              <span>حفظ التغييرات بالهوية</span>
            </button>
          </form>
        </div>

        {/* Panel 2: Database Backup Control */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-white text-sm border-b border-slate-800 pb-3 flex items-center gap-2">
              <Database className="h-4 w-4 text-amber-500" />
              <span>أدوات الصيانة والنسخ الاحتياطي (IndexedDB Backup)</span>
            </h3>

            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              تخضع قاعدة البيانات في هذا التطبيق لنظام <strong className="text-white">Local-First</strong>، مما يعني حفظ جميع بيانات المشاريع والبنود والدراسات بشكل آمن ومحلي على جهازك متصفح الويب.
            </p>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-[11px] text-slate-400 leading-relaxed space-y-2 mt-4">
              <p><strong>تصدير الملف:</strong> يمكنك حفظ نسخة كاملة ومستقلة على جهاز الكمبيوتر في حال رغبتك بالانتقال لجهاز آخر أو للتأمين ضد حذف الكاش.</p>
              <p><strong>استيراد الملف:</strong> يتيح لك إعادة بناء المشاريع والكميات بالكامل في ثوانٍ معدودة من خلال رفع ملف JSON المحفوظ مسبقاً.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            
            {/* Export Trigger */}
            <button
              onClick={handleExportBackup}
              className="flex items-center justify-center gap-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-white font-bold py-3 px-4 rounded-xl transition shadow-md"
            >
              <Download className="h-4.5 w-4.5 text-amber-500" />
              <div className="text-right">
                <span className="block text-xs text-white">تصدير قاعدة البيانات</span>
                <span className="block text-[9px] text-slate-500">حفظ Backup_AqarMoqawel.json</span>
              </div>
            </button>

            {/* Import Trigger */}
            <label className="cursor-pointer flex items-center justify-center gap-2 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-white font-bold py-3 px-4 rounded-xl transition shadow-md">
              <Upload className="h-4.5 w-4.5 text-amber-500" />
              <div className="text-right">
                <span className="block text-xs text-white">استعادة قاعدة البيانات</span>
                <span className="block text-[9px] text-slate-500">رفع واستعادة ملف JSON</span>
              </div>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>

          </div>
        </div>

      </div>

    </div>
  );
}
