import Dexie, { Table } from 'dexie';

// 1. Interfaces
export interface CompanyProfile {
  id: number;
  companyName: string;
  headerText: string;
  logoBase64: string;
}

export interface Project {
  id?: number;
  name: string;
  type: 'فيلا' | 'عمارة' | 'مشروع' | 'آخر';
  description: string;
  location: string;
  createdAt: number;
}

export interface ProjectItem {
  id?: number;
  projectId: number;
  name: string;
  sector: 'CIVIL' | 'ARCHITECTURAL' | 'ELECTROMECHANICAL';
  materialCost: number;
  laborCost: number;
  isVatInclusive: boolean;
  vatPercent: number; // default 15%
  contingencyBufferPercent: number; // default 5%
  contractorProfitPercent: number; // default 10%
  contractorProfitFixed: number;
  profitType: 'PERCENT' | 'FIXED';
  completionPercent: number; // 0 to 100
}

export interface CashFlow {
  id?: number;
  projectId: number; // 0 for general cash flow, or project ID
  type: 'INCOME' | 'EXPENSE';
  sector: 'CIVIL' | 'ARCHITECTURAL' | 'ELECTROMECHANICAL' | 'MANAGEMENT' | 'OTHER';
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
}

export interface RealEstateStudy {
  id?: number;
  propertyName: string;
  capitalCost: number;
  expectedSellingPrice: number;
  annualRentalIncome: number;
  operatingExpenses: number;
}

// 2. Dexie Database Definition
export class AqarMoqawelDatabase extends Dexie {
  company_profile!: Table<CompanyProfile>;
  projects!: Table<Project>;
  project_items!: Table<ProjectItem>;
  cash_flow!: Table<CashFlow>;
  real_estate_studies!: Table<RealEstateStudy>;

  constructor() {
    super('AqarMoqawelDB');
    this.version(1).stores({
      company_profile: 'id',
      projects: '++id, name, type, createdAt',
      project_items: '++id, projectId, sector',
      cash_flow: '++id, projectId, type, sector, date',
      real_estate_studies: '++id, propertyName'
    });
  }
}

export const db = new AqarMoqawelDatabase();

// 3. Helper Functions for Business Logic Calculations
export interface CalculatedItemValues {
  vatAmount: number;
  contingencyAmount: number;
  profitAmount: number;
  totalOwnerCost: number;
}

export function calculateItemFinancials(item: ProjectItem): CalculatedItemValues {
  const baseCost = item.materialCost + item.laborCost;
  
  // Tax (VAT) Calculation
  const vatAmount = item.isVatInclusive 
    ? 0.0 
    : baseCost * (item.vatPercent / 100);

  // Contingency Buffer
  const contingencyAmount = baseCost * (item.contingencyBufferPercent / 100);

  // Contractor Profit
  const profitAmount = item.profitType === 'PERCENT'
    ? baseCost * (item.contractorProfitPercent / 100)
    : item.contractorProfitFixed;

  // Total Owner Cost
  const totalOwnerCost = baseCost + vatAmount + contingencyAmount + profitAmount;

  return {
    vatAmount: Math.round(vatAmount * 100) / 100,
    contingencyAmount: Math.round(contingencyAmount * 100) / 100,
    profitAmount: Math.round(profitAmount * 100) / 100,
    totalOwnerCost: Math.round(totalOwnerCost * 100) / 100
  };
}

// Default Company Profile
export const DEFAULT_COMPANY_PROFILE: CompanyProfile = {
  id: 1,
  companyName: 'مؤسسة بحر جدة للمقاولات (JSEA)',
  headerText: 'مقاولات وتطوير عقاري | جدة',
  logoBase64: '' // Users can upload or we display custom logo
};

// Default 12 standard items for injection
export const DEFAULT_CONSTRUCTION_ITEMS = [
  { name: 'أعمال الحفر والردم والتسوية', sector: 'CIVIL' as const, materialCost: 4000, laborCost: 6000 },
  { name: 'صب الخرسانة العادية لأساسات القواعد', sector: 'CIVIL' as const, materialCost: 8000, laborCost: 3500 },
  { name: 'الخرسانة المسلحة للقواعد والرقاب والميد', sector: 'CIVIL' as const, materialCost: 18000, laborCost: 9000 },
  { name: 'أعمال أعمدة وجدران الدور الأرضي', sector: 'CIVIL' as const, materialCost: 14000, laborCost: 7500 },
  { name: 'أعمال صب أسقف الخرسانة المسلحة', sector: 'CIVIL' as const, materialCost: 22000, laborCost: 11000 },
  { name: 'أعمال المباني والبلوك والصبات الكحلية', sector: 'CIVIL' as const, materialCost: 9000, laborCost: 5000 },
  { name: 'تأسيس السباكة والكهرباء والأنظمة', sector: 'ELECTROMECHANICAL' as const, materialCost: 12000, laborCost: 8000 },
  { name: 'أعمال اللياسة الداخلية والخارجية والقدة', sector: 'ARCHITECTURAL' as const, materialCost: 7000, laborCost: 13000 },
  { name: 'أعمال العزل المائي والحراري للأسطح والحمامات', sector: 'ARCHITECTURAL' as const, materialCost: 6000, laborCost: 4000 },
  { name: 'أعمال بلاط الأرضيات والرخام والبورسلان', sector: 'ARCHITECTURAL' as const, materialCost: 16000, laborCost: 9500 },
  { name: 'التشطيبات الكهربائية النهائية والإنارة الذكية', sector: 'ELECTROMECHANICAL' as const, materialCost: 9500, laborCost: 4500 },
  { name: 'أعمال الدهانات والديكورات الجبسية والواجهات', sector: 'ARCHITECTURAL' as const, materialCost: 11000, laborCost: 8500 }
];

// Database initialization
export async function initializeDatabase() {
  const profileCount = await db.company_profile.count();
  if (profileCount === 0) {
    await db.company_profile.put(DEFAULT_COMPANY_PROFILE);
  }
}
