export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  IDEATOR = 'IDEATOR',
  DEEP_PLANNER = 'DEEP_PLANNER',
  COACH = 'COACH',
  PORTFOLIO = 'PORTFOLIO',
  MONETIZER = 'MONETIZER',
  MEMORY = 'MEMORY',
  PLANNER = 'PLANNER',
  FAST_STREAMS = 'FAST_STREAMS',
  NICHE_SITE = 'NICHE_SITE',
  SKILL_PRODUCTIZER = 'SKILL_PRODUCTIZER',
  MICRO_SAAS = 'MICRO_SAAS'
}

export interface PortfolioAsset {
  symbol: string;
  name: string;
  type: 'Stock' | 'Bond' | 'REIT' | 'Crypto' | 'ETF' | 'Other';
  yield: number; // e.g., 5.4 for 5.4%
  allocation: number; // percentage, e.g. 20
  description: string;
  payoutFrequency: 'Monthly' | 'Quarterly' | 'Annually';
  riskRating: 'Low' | 'Medium' | 'High';
}

export interface AIInvestmentPortfolio {
  riskProfile: string;
  allocatedCapital: number;
  expectedAnnualYield: number; // weighted yield
  expectedMonthlyIncome: number;
  assets: PortfolioAsset[];
  riskAssessment: string;
  rebalancingStrategy: string;
}

export interface MonetizationCampaign {
  id: string;
  topic: string;
  keywords: string[];
  targetAudience: string;
  headline: string;
  seoMetaTitle: string;
  seoDescription: string;
  suggestedTags: string[];
  generatedArticle: string;
  platformDistribution: {
    blog: { suggestedHeadline: string; summary: string; excerpt: string; status: string };
    youtube: { videoIdeaOutline: string; recommendedTitle: string; voiceScriptExcerpt: string; descriptionMeta: string };
    social: { tweetText: string; linkedinPost: string; instagramBioTextHtml: string };
  };
  monetizationSetup: {
    adsensePlacements: string[];
    amazonAffiliatesKeywords: string[];
    expectedAdRevenueEstimate: string;
  };
}

export interface IncomeIdea {
  id: string;
  title: string;
  description: string;
  difficulty: 'Low' | 'Medium' | 'High';
  estimatedMonthlyIncome: string;
  initialInvestment: string;
  timeToLaunch: string;
  tags: string[];
}

export interface DetailedPlan {
  title: string;
  executiveSummary: string;
  stepByStep: string[];
  resourceList: string[];
  riskMitigation: string;
  scalabilityStrategy: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface FreedomPlan {
  monthlyIncome: number;
  essentialExpenses: number;
  discretionaryExpenses: number;
  totalDebt: number;
  budgetAllocation: {
    essentials: { percentage: number; amount: number; description: string };
    discretionary: { percentage: number; amount: number; description: string };
    debtSaving: { percentage: number; amount: number; description: string };
  };
  debtRepaymentPlan: {
    snowballStrategy: string;
    avalancheStrategy: string;
    calculatedMonthsToFree: number;
    immediateActionSteps: string[];
  };
  beginnerInvestments: {
    title: string;
    type: string;
    description: string;
    expectedYieldValue: string;
    actionToTake: string;
  }[];
  roadmap: {
    p1Immediate: string[];
    p2Consolidation: string[];
    p3Growth: string[];
  };
  actionChecklist: { id: string; text: string; completedByTime: string }[];
}

export interface FastStream {
  id: string;
  title: string;
  overview: string;
  howItWorks: string[];
  timeToReturns: string;
  risksAndDownsides: string[];
  immediateSteps: string[];
  earningPotential: string;
}

export interface NicheSitePlan {
  id: string;
  nicheTopic: string;
  viabilityScore: number;
  seoDifficulty: 'Low' | 'Medium' | 'High';
  audienceDemographics: string;
  nicheSelectionAnalysis: string;
  articles: {
    title: string;
    keywords: string[];
    intent: 'Informational' | 'Transactional' | 'Commercial';
    recommendedWordCount: number;
    brief: string;
  }[];
  websiteSetup: {
    domainAesthetic: string[];
    webSetupPlatform: string;
    pluginsNeeded: string[];
    estimatedMonthlyUpkeep: string;
  };
  monetizationModel: {
    recommendedAffiliatePrograms: string[];
    adsStrategyDescription: string;
    privateDigitalProductIdea: string;
  };
}

export interface SkillProductizationPlan {
  id: string;
  coreSkills: string;
  formatPreference: 'E-Book' | 'Masterclass / Mini-Course' | 'Template Pack' | 'Automated Service';
  productTitle: string;
  valueProposition: string;
  curriculumOrStructure: {
    sectionTitle: string;
    contents: string[];
  }[];
  productionChecklist: {
    toolName: string;
    purpose: string;
    estimatedTimeHours: number;
  }[];
  feeMatrixAndPlatforms: {
    platformName: string;
    typicalFees: string;
    audienceMatch: string;
  }[];
  leadMagnetAndEmailSeq: {
    magnetIdea: string;
    subjectLine: string;
    emailOutline: string;
  };
}

export interface MicroSaaSArchitectPlan {
  id: string;
  coreProblem: string;
  developerStack: 'No-Code' | 'NextJS / Firebase' | 'Full-Stack Node / Postgres';
  sassTitle: string;
  problemDiscoveryDescription: string;
  mvpFeatures: {
    featureName: string;
    importance: string;
    timeToBuildWeeks: number;
  }[];
  fullTechStack: {
    frontend: string;
    backend: string;
    database: string;
    paymentProcessor: string;
    hosting: string;
  };
  customerAcquisition: string[];
  pricingTiers: {
    tierName: string;
    monthlyPrice: string;
    featuresIncluded: string[];
  }[];
}


