import React, { useState } from 'react';
import { db, Project, DEFAULT_CONSTRUCTION_ITEMS, ProjectItem } from '../db';
import { 
  Building2, 
  MapPin, 
  Plus, 
  Trash2, 
  Calendar,
  X
} from 'lucide-react';

interface ProjectsProps {
  projects: Project[];
  onSelectProject: (projectId: number) => void;
  onRefresh: () => void;
}

export default function Projects({
  projects,
  onSelectProject,
  onRefresh,
}: ProjectsProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'فيلا' | 'عمارة' | 'مشروع' | 'آخر'>('فيلا');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('جدة');

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      const newProjectId = await db.projects.add({
        name: name.trim(),
        type,
        description: description.trim(),
        location: location.trim(),
        createdAt: Date.now()
      });

      // If the project type is 'فيلا' or 'عمارة' or 'مشروع', inject the 12 default items automatically!
      if (type === 'فيلا' || type === 'عمارة' || type === 'مشروع') {
        const defaultItemsToInsert: ProjectItem[] = DEFAULT_CONSTRUCTION_ITEMS.map(di => ({
          projectId: Number(newProjectId),
          name: di.name,
          sector: di.sector,
          materialCost: di.materialCost,
          laborCost: di.laborCost,
          isVatInclusive: false, // Default standard 15% is NOT inclusive
          vatPercent: 15,
          contingencyBufferPercent: 5,
          contractorProfitPercent: 10,
          contractorProfitFixed: 0,
          profitType: 'PERCENT',
          completionPercent: 0
        }));

        await db.project_items.bulkAdd(defaultItemsToInsert);
      }

      // Reset form
      setName('');
      setDescription('');
      setLocation('جدة');
      setType('فيلا');
      setShowAddForm(false);
      onRefresh();
    } catch (err) {
      console.error('Failed to add project:', err);
    }
  };

  const handleDeleteProject = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering card click
    if (!confirm('هل أنت متأكد من رغبتك في حذف هذا المشروع نهائياً؟ سيتم حذف كافة بنوده وتفاصيله وحركاته المالية المرتبطة.')) return;

    try {
      await db.projects.delete(id);
      // Clean up linked items and cash flows
      await db.project_items.where('projectId').equals(id).delete();
      await db.cash_flow.where('projectId').equals(id).delete();
      onRefresh();
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900">إدارة وتتبع المشاريع الإنشائية</h2>
          <p className="text-xs md:text-sm text-slate-500">تتبع المشاريع الإنشائية الخاصة بك، وتفتيت تكاليفها وتوليد جداول الكميات والتعاقدات.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white font-bold px-4 py-2.5 rounded-xl transition shadow-sm hover:shadow-md text-sm border border-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>إضافة مشروع جديد</span>
        </button>
      </div>

      {/* Add Project Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex justify-between items-center border-b border-slate-150 pb-4 mb-4">
              <h3 className="text-lg font-bold text-slate-900">إطلاق مشروع إنشائي جديد</h3>
              <button
                onClick={() => setShowAddForm(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-1.5 rounded-lg transition border border-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddProject} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">اسم المشروع / العقد *</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: فيلا حي الياقوت - جدة"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-755 focus:ring-1 focus:ring-blue-700 rounded-xl px-4 py-2 text-sm text-slate-950 placeholder-slate-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">نوع المشروع</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-4 py-2 text-sm text-slate-950"
                >
                  <option value="فيلا">فيلا سكنية (سيتم حقن 12 بنداً تلقائياً)</option>
                  <option value="عمارة">عمارة استثمارية (سيتم حقن 12 بنداً تلقائياً)</option>
                  <option value="مشروع">مشروع تطوير شامل (سيتم حقن 12 بنداً تلقائياً)</option>
                  <option value="آخر">مشروع آخر مخصص (يبدأ فارغاً)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">موقع تنفيذ المشروع</label>
                <input
                  type="text"
                  placeholder="مثال: جدة - أبحر الشمالية"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-4 py-2 text-sm text-slate-950"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">الوصف العام والتفاصيل</label>
                <textarea
                  placeholder="اكتب نبذة أو شروط خاصة بالتنفيذ..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-slate-200 focus:border-blue-700 focus:ring-1 focus:ring-blue-700 rounded-xl px-4 py-2 text-sm text-slate-950 resize-none"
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
                  تأكيد وإنشاء المشروع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Projects List as Cards */}
      {projects.length === 0 ? (
        <div className="text-center py-24 bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
          <Building2 className="h-16 w-16 text-slate-300 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-bold text-slate-900 mb-1">لا توجد مشاريع مضافة حالياً</h3>
          <p className="text-xs text-slate-500 mb-6">انقر على الزر بالأعلى لإضافة مشروعك الأول والبدء في حساب التكاليف والكميات.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="bg-blue-700 hover:bg-blue-800 text-white font-bold px-5 py-2.5 rounded-xl transition shadow-sm text-sm"
          >
            تأسيس مشروعك الأول
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              onClick={() => proj.id && onSelectProject(proj.id)}
              className="group bg-white hover:bg-slate-50/50 border border-slate-200 hover:border-blue-200 rounded-2xl p-6 cursor-pointer flex flex-col justify-between transition-all hover:shadow-md relative overflow-hidden shadow-xs"
            >
              {/* Colored side-border indicating type */}
              <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-blue-700 group-hover:bg-blue-800 transition"></div>
              
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-slate-100 text-blue-755 p-2.5 rounded-xl border border-slate-200/50 group-hover:bg-blue-700 group-hover:text-white transition">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <button
                    onClick={(e) => proj.id && handleDeleteProject(proj.id, e)}
                    className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100 transition"
                    title="حذف المشروع"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="text-lg font-black text-slate-900 group-hover:text-blue-800 transition leading-tight mb-2">
                  {proj.name}
                </h3>
                
                {proj.description && (
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                    {proj.description}
                  </p>
                )}
              </div>

              <div className="border-t border-slate-150 pt-4 mt-4 space-y-2 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="bg-blue-50 px-2.5 py-1 rounded text-[10px] text-blue-700 font-bold border border-blue-100">
                    {proj.type}
                  </span>
                  <span className="flex items-center gap-1 text-slate-500 font-bold">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {proj.location || 'جدة'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                  <Calendar className="h-3 w-3" />
                  <span>تاريخ البدء: {new Date(proj.createdAt).toLocaleDateString('ar-SA')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
