import React, { useState, useEffect } from 'react';
import { 
  db, 
  initializeDatabase, 
  CompanyProfile, 
  Project, 
  CashFlow, 
  RealEstateStudy,
  DEFAULT_COMPANY_PROFILE 
} from './db';

// Modular Components
import Dashboard from './components/Dashboard';
import Projects from './components/Projects';
import ProjectDetails from './components/ProjectDetails';
import CashFlowMonitor from './components/CashFlowMonitor';
import FeasibilityStudies from './components/FeasibilityStudies';
import SettingsBackup from './components/SettingsBackup';
import CompanyLogo from './components/CompanyLogo';

// Icons
import { 
  LayoutDashboard, 
  Building2, 
  DollarSign, 
  TrendingUp, 
  Settings, 
  Menu,
  X
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  
  // Database State Variables
  const [profile, setProfile] = useState<CompanyProfile>(DEFAULT_COMPANY_PROFILE);
  const [projects, setProjects] = useState<Project[]>([]);
  const [cashFlows, setCashFlows] = useState<CashFlow[]>([]);
  const [studies, setStudies] = useState<RealEstateStudy[]>([]);
  const [isDbLoaded, setIsDbLoaded] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Fetch all tables from IndexedDB
  const fetchAllData = async () => {
    try {
      // Ensure DB initialized with profile first
      await initializeDatabase();

      const compProfile = await db.company_profile.get(1);
      if (compProfile) {
        setProfile(compProfile);
      }

      const allProjects = await db.projects.toArray();
      setProjects(allProjects);

      const allFlows = await db.cash_flow.toArray();
      setCashFlows(allFlows);

      const allStudies = await db.real_estate_studies.toArray();
      setStudies(allStudies);

      setIsDbLoaded(true);
    } catch (err) {
      console.error('Failed to load data from IndexedDB:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectId(projectId);
    setActiveTab('projects'); // remains on projects, but selection opens details
    setIsMobileMenuOpen(false);
  };

  const handleNavigate = (tabName: string) => {
    setActiveTab(tabName);
    setSelectedProjectId(null); // Clear selected project when leaving
    setIsMobileMenuOpen(false);
  };

  if (!isDbLoaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="flex justify-center mb-6">
            <CompanyLogo size={120} showText={true} />
          </div>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-700 mx-auto"></div>
          <p className="text-slate-500 text-sm font-bold">جاري تحميل قواعد البيانات المحلية فائقة السرعة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-850 flex flex-col font-sans">
      
      {/* 1. Header (Navbar) */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 no-print shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          
          {/* Logo & Corporate branding */}
          <div className="flex items-center gap-3">
            <CompanyLogo size={42} showText={false} customLogoBase64={profile.logoBase64} />
            <div>
              <h1 className="text-sm sm:text-base font-black text-blue-900 leading-tight">
                {profile.companyName || 'مؤسسة بحر جدة للمقاولات'}
              </h1>
              <span className="text-[9px] sm:text-[10px] text-slate-500 uppercase tracking-wider font-bold block">
                {profile.headerText || 'مقاولات وتطوير عقاري | جدة'}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs font-bold">
            <button
              onClick={() => handleNavigate('dashboard')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition border ${
                activeTab === 'dashboard'
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm shadow-blue-700/15'
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>الرئيسية</span>
            </button>

            <button
              onClick={() => handleNavigate('projects')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition border ${
                activeTab === 'projects' && selectedProjectId === null
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm shadow-blue-700/15'
                  : selectedProjectId !== null
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Building2 className="h-4 w-4" />
              <span>المشاريع والكميات</span>
            </button>

            <button
              onClick={() => handleNavigate('cashflow')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition border ${
                activeTab === 'cashflow'
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm shadow-blue-700/15'
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <DollarSign className="h-4 w-4" />
              <span>الخزينة والحسابات</span>
            </button>

            <button
              onClick={() => handleNavigate('studies')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition border ${
                activeTab === 'studies'
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm shadow-blue-700/15'
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>دراسات الجدوى</span>
            </button>

            <button
              onClick={() => handleNavigate('settings')}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition border ${
                activeTab === 'settings'
                  ? 'bg-blue-700 text-white border-blue-700 shadow-sm shadow-blue-700/15'
                  : 'text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Settings className="h-4 w-4" />
              <span>الإعدادات والنسخ</span>
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-xl transition border border-slate-200"
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2 text-sm font-bold shadow-md">
            <button
              onClick={() => handleNavigate('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                activeTab === 'dashboard' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <LayoutDashboard className="h-5 w-5" />
              <span>الرئيسية</span>
            </button>

            <button
              onClick={() => handleNavigate('projects')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                activeTab === 'projects' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Building2 className="h-5 w-5" />
              <span>المشاريع والكميات</span>
            </button>

            <button
              onClick={() => handleNavigate('cashflow')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                activeTab === 'cashflow' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <DollarSign className="h-5 w-5" />
              <span>الخزينة والحسابات</span>
            </button>

            <button
              onClick={() => handleNavigate('studies')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                activeTab === 'studies' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <TrendingUp className="h-5 w-5" />
              <span>دراسات الجدوى</span>
            </button>

            <button
              onClick={() => handleNavigate('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                activeTab === 'settings' ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Settings className="h-5 w-5" />
              <span>الإعدادات والنسخ</span>
            </button>
          </div>
        )}
      </header>

      {/* 2. Main content container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Render selected view */}
        {activeTab === 'dashboard' && (
          <Dashboard
            projects={projects}
            cashFlows={cashFlows}
            studies={studies}
            onNavigate={handleNavigate}
            onSelectProject={handleSelectProject}
          />
        )}

        {activeTab === 'projects' && selectedProjectId === null && (
          <Projects
            projects={projects}
            onSelectProject={handleSelectProject}
            onRefresh={fetchAllData}
          />
        )}

        {activeTab === 'projects' && selectedProjectId !== null && (
          <ProjectDetails
            projectId={selectedProjectId}
            profile={profile}
            onBack={() => setSelectedProjectId(null)}
            onRefresh={fetchAllData}
          />
        )}

        {activeTab === 'cashflow' && (
          <CashFlowMonitor
            cashFlows={cashFlows}
            projects={projects}
            onRefresh={fetchAllData}
          />
        )}

        {activeTab === 'studies' && (
          <FeasibilityStudies
            studies={studies}
            onRefresh={fetchAllData}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsBackup
            profile={profile}
            onRefresh={fetchAllData}
          />
        )}

      </main>

      {/* 3. Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500 mt-12 no-print shadow-xs">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} {profile.companyName || 'مؤسسة بحر جدة للمقاولات'}. جميع الحقوق محفوظة.</p>
          <p className="mt-1 text-slate-450">نظام لوكال-فيرست متكامل PWA يعمل كلياً بدون اتصال بالإنترنت.</p>
        </div>
      </footer>

    </div>
  );
}
