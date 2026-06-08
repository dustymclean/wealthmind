import { GoogleGenAI, Type } from "@google/genai";
import { IncomeIdea, DetailedPlan, AIInvestmentPortfolio, MonetizationCampaign, FreedomPlan, FastStream, NicheSitePlan, SkillProductizationPlan, MicroSaaSArchitectPlan } from "../types";

// Lazy-initialized Gemini Client helper to prevent early startup crashes or blank screens
let aiInstance: GoogleGenAI | null = null;

const getAiClient = (): GoogleGenAI => {
  if (!aiInstance) {
    let apiKey = "";
    
    // Safely look inside process.env for Node bundle-time compilation hooks
    try {
      if (typeof process !== "undefined" && process.env) {
        apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || "";
      }
    } catch (err) {
      // safe fallback
    }

    // Safely look inside import.meta.env for browser runtime variables
    if (!apiKey) {
      try {
        apiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY || "";
      } catch (err) {
        // safe fallback
      }
    }

    if (!apiKey) {
      throw new Error("Unable to initialize AI. Please configure your VITE_GEMINI_API_KEY or GEMINI_API_KEY inside the settings.");
    }
    
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
};

export const generatePassiveIncomeIdeas = async (
  skills: string,
  interests: string,
  capital: string,
  time: string
): Promise<IncomeIdea[]> => {
  const prompt = `
    You are an expert financial strategist specializing in passive income.
    Based on the user's profile below, generate 5 viable passive income ideas:
    
    Profile:
    - Skills: ${skills}
    - Interests: ${interests}
    - Available Capital: ${capital}
    - Time Availability: ${time}

    Return the response as a JSON array of objects matching the specified schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            estimatedMonthlyIncome: { type: Type.STRING },
            initialInvestment: { type: Type.STRING },
            timeToLaunch: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ["id", "title", "description", "difficulty", "estimatedMonthlyIncome", "initialInvestment", "timeToLaunch", "tags"]
        },
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as IncomeIdea[];
  }
  return [];
};

export const createDeepThoughtPlan = async (ideaTitle: string, ideaContext: string): Promise<DetailedPlan> => {
  const prompt = `
    Create a comprehensive, master-level business execution plan for a passive income stream titled: "${ideaTitle}".
    Context: ${ideaContext}
    
    Think deeply about potential pitfalls, market saturation, and unique angles. 
    Provide a step-by-step launch guide, required resources, risk mitigation strategies, and how to scale this to automation.
    Return the response in JSON matching the specified schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          executiveSummary: { type: Type.STRING },
          stepByStep: { type: Type.ARRAY, items: { type: Type.STRING } },
          resourceList: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskMitigation: { type: Type.STRING },
          scalabilityStrategy: { type: Type.STRING },
        },
        required: ["title", "executiveSummary", "stepByStep", "resourceList", "riskMitigation", "scalabilityStrategy"]
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as DetailedPlan;
  }
  throw new Error("Failed to generate plan");
};

export const chatWithFinancialTherapist = async (history: {role: string, parts: {text: string}[]}[], message: string): Promise<string> => {
  const ai = getAiClient();
  const chat = ai.chats.create({
    model: "gemini-3.5-flash",
    history: history,
    config: {
      systemInstruction: "You are a compassionate and wise Financial Mindset Coach. Your goal is to alleviate the user's financial anxiety, validate their feelings, and gently pivot them towards constructive, hopeful action. You are realistic but optimistic. Keep responses concise (under 150 words) unless asked for more.",
    }
  });

  const result = await chat.sendMessage({ message });
  return result.text || "I'm here to listen.";
};

export const generateAIPortfolio = async (
  capital: string,
  riskProfile: string
): Promise<AIInvestmentPortfolio> => {
  const prompt = `
    You are an expert investment analyst, certified financial planner (CFP) and automated portfolio builder.
    Analyze market trends, stable dividend assets, yields, interest rates, and other cashflow vehicles.
    
    Construct a premium, highly-diversified passive income portfolio customized for the following specifications:
    - Allocated Capital: ${capital}
    - Risk Profile: ${riskProfile}
    
    Please balance yields to prevent yield traps (overly high risk percentages) and maximize robust, dependable passive income to relieve the user's financial anxiety.
    Include concrete tickers or realistic index symbols (like SCHD, O, JPIE, BND, VGSH, etc.) with payout schedules and percentage allocations sum up to exactly 100%.

    Return the results in strict JSON matching the schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskProfile: { type: Type.STRING },
          allocatedCapital: { type: Type.NUMBER },
          expectedAnnualYield: { type: Type.NUMBER },
          expectedMonthlyIncome: { type: Type.NUMBER },
          assets: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                symbol: { type: Type.STRING },
                name: { type: Type.STRING },
                type: { type: Type.STRING, enum: ["Stock", "Bond", "REIT", "Crypto", "ETF", "Other"] },
                yield: { type: Type.NUMBER },
                allocation: { type: Type.NUMBER },
                description: { type: Type.STRING },
                payoutFrequency: { type: Type.STRING, enum: ["Monthly", "Quarterly", "Annually"] },
                riskRating: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
              },
              required: ["symbol", "name", "type", "yield", "allocation", "description", "payoutFrequency", "riskRating"]
            }
          },
          riskAssessment: { type: Type.STRING },
          rebalancingStrategy: { type: Type.STRING }
        },
        required: ["riskProfile", "allocatedCapital", "expectedAnnualYield", "expectedMonthlyIncome", "assets", "riskAssessment", "rebalancingStrategy"]
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as AIInvestmentPortfolio;
  }
  throw new Error("Failed to generate portfolio");
};

export const generateContentCampaign = async (
  topic: string,
  keywords: string,
  targetAudience: string
): Promise<MonetizationCampaign> => {
  const prompt = `
    You are an expert AI-driven content monetization editor, SEO scientist, and ad-strategy engineer.
    The goal is to automatically design a content monetization campaign that generates passive affiliate and ad clicks.
    
    Analyze the topic: "${topic}"
    Target Keywords: "${keywords}"
    Target Audience: "${targetAudience}"
    
    Create:
    1. A premium SEO Headline/Meta-Title and Google SEO Description
    2. Dynamic SEO tag keywords
    3. A fully drafted high-quality article (350-500 words, structured in elegant Markdown, rich text, reader-engaging and informative)
    4. Suggested strategic AdSense placements to maximize click-through rate without sacrificing readability
    5. Highly targeted Amazon Associates products or affiliate search terms that directly solve a reader problem
    6. Expected monthly passive yield estimation from ad clicks and conversion commissions
    7. Suggested structured variations optimized for alternative channels (Blog, YouTube video outline, voice scripts, Twitter posts, and LinkedIn posts).
    
    Return the response as a strict JSON matching the schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          topic: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          targetAudience: { type: Type.STRING },
          headline: { type: Type.STRING },
          seoMetaTitle: { type: Type.STRING },
          seoDescription: { type: Type.STRING },
          suggestedTags: { type: Type.ARRAY, items: { type: Type.STRING } },
          generatedArticle: { type: Type.STRING },
          platformDistribution: {
            type: Type.OBJECT,
            properties: {
              blog: {
                type: Type.OBJECT,
                properties: {
                  suggestedHeadline: { type: Type.STRING },
                  summary: { type: Type.STRING },
                  excerpt: { type: Type.STRING },
                  status: { type: Type.STRING }
                },
                required: ["suggestedHeadline", "summary", "excerpt", "status"]
              },
              youtube: {
                type: Type.OBJECT,
                properties: {
                  videoIdeaOutline: { type: Type.STRING },
                  recommendedTitle: { type: Type.STRING },
                  voiceScriptExcerpt: { type: Type.STRING },
                  descriptionMeta: { type: Type.STRING }
                },
                required: ["videoIdeaOutline", "recommendedTitle", "voiceScriptExcerpt", "descriptionMeta"]
              },
              social: {
                type: Type.OBJECT,
                properties: {
                  tweetText: { type: Type.STRING },
                  linkedinPost: { type: Type.STRING },
                  instagramBioTextHtml: { type: Type.STRING }
                },
                required: ["tweetText", "linkedinPost", "instagramBioTextHtml"]
              }
            },
            required: ["blog", "youtube", "social"]
          },
          monetizationSetup: {
            type: Type.OBJECT,
            properties: {
              adsensePlacements: { type: Type.ARRAY, items: { type: Type.STRING } },
              amazonAffiliatesKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              expectedAdRevenueEstimate: { type: Type.STRING }
            },
            required: ["adsensePlacements", "amazonAffiliatesKeywords", "expectedAdRevenueEstimate"]
          }
        },
        required: [
          "id", "topic", "keywords", "targetAudience", "headline", "seoMetaTitle", "seoDescription",
          "suggestedTags", "generatedArticle", "platformDistribution", "monetizationSetup"
        ]
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as MonetizationCampaign;
  }
  throw new Error("Failed to generate content campaign");
};

export const generateFinancialFreedomPlan = async (
  monthlyIncome: number,
  essentialExpenses: number,
  discretionaryExpenses: number,
  totalDebt: number,
  avgInterest: number,
  riskTolerance: string
): Promise<FreedomPlan> => {
  const prompt = `
    You are an elite, compassionate Certified Financial Planner (CFP) and financial relief strategist.
    Build an exhaustive Personal Financial Freedom Plan for a user with the following profile:
    - Monthly Income (Net): $${monthlyIncome}
    - Essential Expenses (Rent, Utilities, Insurance): $${essentialExpenses}
    - Discretionary/Other Spending: $${discretionaryExpenses}
    - Total Non-Mortgage Debt: $${totalDebt} (Average Interest Rate: ${avgInterest}%)
    - Investment Tolerance Profiling: ${riskTolerance}

    The master objective of this plan is to alleviate financial strain, anxiety, and stress over the next 1-3 years by delivering clear, actionable, and Immediate Implementation guidelines.
    Deliver precise budgeting allocations, highly practical snowball vs. avalanche payoff dynamics, zero-hurdle index/ETF or stable beginner investment starters, and a clear phased timeline (Months 1-3, Months 4-12, Years 2-3).
    Return results as a single JSON object matching the requested schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          monthlyIncome: { type: Type.NUMBER },
          essentialExpenses: { type: Type.NUMBER },
          discretionaryExpenses: { type: Type.NUMBER },
          totalDebt: { type: Type.NUMBER },
          budgetAllocation: {
            type: Type.OBJECT,
            properties: {
              essentials: {
                type: Type.OBJECT,
                properties: {
                  percentage: { type: Type.NUMBER },
                  amount: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                },
                required: ["percentage", "amount", "description"]
              },
              discretionary: {
                type: Type.OBJECT,
                properties: {
                  percentage: { type: Type.NUMBER },
                  amount: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                },
                required: ["percentage", "amount", "description"]
              },
              debtSaving: {
                type: Type.OBJECT,
                properties: {
                  percentage: { type: Type.NUMBER },
                  amount: { type: Type.NUMBER },
                  description: { type: Type.STRING }
                },
                required: ["percentage", "amount", "description"]
              }
            },
            required: ["essentials", "discretionary", "debtSaving"]
          },
          debtRepaymentPlan: {
            type: Type.OBJECT,
            properties: {
              snowballStrategy: { type: Type.STRING },
              avalancheStrategy: { type: Type.STRING },
              calculatedMonthsToFree: { type: Type.NUMBER },
              immediateActionSteps: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["snowballStrategy", "avalancheStrategy", "calculatedMonthsToFree", "immediateActionSteps"]
          },
          beginnerInvestments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                type: { type: Type.STRING },
                description: { type: Type.STRING },
                expectedYieldValue: { type: Type.STRING },
                actionToTake: { type: Type.STRING }
              },
              required: ["title", "type", "description", "expectedYieldValue", "actionToTake"]
            }
          },
          roadmap: {
            type: Type.OBJECT,
            properties: {
              p1Immediate: { type: Type.ARRAY, items: { type: Type.STRING } },
              p2Consolidation: { type: Type.ARRAY, items: { type: Type.STRING } },
              p3Growth: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["p1Immediate", "p2Consolidation", "p3Growth"]
          },
          actionChecklist: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                text: { type: Type.STRING },
                completedByTime: { type: Type.STRING }
              },
              required: ["id", "text", "completedByTime"]
            }
          }
        },
        required: [
          "monthlyIncome", "essentialExpenses", "discretionaryExpenses", "totalDebt",
          "budgetAllocation", "debtRepaymentPlan", "beginnerInvestments", "roadmap", "actionChecklist"
        ]
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as FreedomPlan;
  }
  throw new Error("Failed to generate financial freedom plan");
};

export const generatePassiveIncomeStreamsFast = async (
  capital: string,
  skills: string
): Promise<FastStream[]> => {
  const prompt = `
    You are an expert side-hustle designer and cashflow advisor.
    Synthesize exactly 5 diverse passive income streams custom-tailored for a user starting with:
    - Launch capital limit: ${capital}
    - Stated skill set: ${skills}

    Constraint Rules:
    - Must be startable with minimal/zero upfront investment.
    - Potential to begin yielding initial income within the FIRST MONTH.
    - Must be diverse (e.g. digital products, rental of idle assets, service-to-product arbitrage, micro-licensing, simple affiliate routing).
    - Provide a completely transparent breakdown highlighting overviews, core how-it-works phases, precise time investments to first dollar, and serious active risks.
    Return results as a strict JSON array of objects matching the requested schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            overview: { type: Type.STRING },
            howItWorks: { type: Type.ARRAY, items: { type: Type.STRING } },
            timeToReturns: { type: Type.STRING },
            risksAndDownsides: { type: Type.ARRAY, items: { type: Type.STRING } },
            immediateSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            earningPotential: { type: Type.STRING }
          },
          required: ["id", "title", "overview", "howItWorks", "timeToReturns", "risksAndDownsides", "immediateSteps", "earningPotential"]
        },
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as FastStream[];
  }
  throw new Error("Failed to generate diverse passive streams");
};

export const generateNicheSitePlan = async (
  topic: string,
  audience: string,
  category: string
): Promise<NicheSitePlan> => {
  const prompt = `
    You are an expert niche website builder, SEO advisor, and digital monetization strategist.
    Generate a detailed plan for creating a niche content website on the topic: "${topic}".
    Category: "${category}"
    Audience focus: "${audience}"

    In corporate:
    - Detailed niche viability analysis
    - SEO difficulty mapping
    - Clean content roadmap: 5 high-impact evergreen articles
    - Strategic Ad setup & custom affiliate networks best-suited for ${category}
    - Custom private digital product hook idea

    Return the results in strict JSON matching the specified schema. Keep IDs clean.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          nicheTopic: { type: Type.STRING },
          viabilityScore: { type: Type.NUMBER },
          seoDifficulty: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          audienceDemographics: { type: Type.STRING },
          nicheSelectionAnalysis: { type: Type.STRING },
          articles: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
                intent: { type: Type.STRING, enum: ["Informational", "Transactional", "Commercial"] },
                recommendedWordCount: { type: Type.NUMBER },
                brief: { type: Type.STRING }
              },
              required: ["title", "keywords", "intent", "recommendedWordCount", "brief"]
            }
          },
          websiteSetup: {
            type: Type.OBJECT,
            properties: {
              domainAesthetic: { type: Type.ARRAY, items: { type: Type.STRING } },
              webSetupPlatform: { type: Type.STRING },
              pluginsNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
              estimatedMonthlyUpkeep: { type: Type.STRING }
            },
            required: ["domainAesthetic", "webSetupPlatform", "pluginsNeeded", "estimatedMonthlyUpkeep"]
          },
          monetizationModel: {
            type: Type.OBJECT,
            properties: {
              recommendedAffiliatePrograms: { type: Type.ARRAY, items: { type: Type.STRING } },
              adsStrategyDescription: { type: Type.STRING },
              privateDigitalProductIdea: { type: Type.STRING }
            },
            required: ["recommendedAffiliatePrograms", "adsStrategyDescription", "privateDigitalProductIdea"]
          }
        },
        required: [
          "id", "nicheTopic", "viabilityScore", "seoDifficulty", "audienceDemographics",
          "nicheSelectionAnalysis", "articles", "websiteSetup", "monetizationModel"
        ]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as NicheSitePlan;
  }
  throw new Error("Failed to generate Niche Site Plan");
};

export const generateSkillProductizationPlan = async (
  skills: string,
  format: 'E-Book' | 'Masterclass / Mini-Course' | 'Template Pack' | 'Automated Service'
): Promise<SkillProductizationPlan> => {
  const prompt = `
    You are an elite product strategist and course creator.
    Brainstorm ways to productize these professional skills: "${skills}".
    Preferred digital product format: "${format}".

    Create a complete digital product blueprint:
    - Highly appealing title and core value prop
    - Detailed module structure or template layout
    - Production toolkit, tools and checklist
    - Fees & platforms analysis
    - Lead magnet, freebie & automated email launch outline.

    Return the results in strict JSON matching the schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          coreSkills: { type: Type.STRING },
          formatPreference: { type: Type.STRING, enum: ["E-Book", "Masterclass / Mini-Course", "Template Pack", "Automated Service"] },
          productTitle: { type: Type.STRING },
          valueProposition: { type: Type.STRING },
          curriculumOrStructure: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                sectionTitle: { type: Type.STRING },
                contents: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["sectionTitle", "contents"]
            }
          },
          productionChecklist: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                toolName: { type: Type.STRING },
                purpose: { type: Type.STRING },
                estimatedTimeHours: { type: Type.NUMBER }
              },
              required: ["toolName", "purpose", "estimatedTimeHours"]
            }
          },
          feeMatrixAndPlatforms: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                platformName: { type: Type.STRING },
                typicalFees: { type: Type.STRING },
                audienceMatch: { type: Type.STRING }
              },
              required: ["platformName", "typicalFees", "audienceMatch"]
            }
          },
          leadMagnetAndEmailSeq: {
            type: Type.OBJECT,
            properties: {
              magnetIdea: { type: Type.STRING },
              subjectLine: { type: Type.STRING },
              emailOutline: { type: Type.STRING }
            },
            required: ["magnetIdea", "subjectLine", "emailOutline"]
          }
        },
        required: [
          "id", "coreSkills", "formatPreference", "productTitle", "valueProposition",
          "curriculumOrStructure", "productionChecklist", "feeMatrixAndPlatforms", "leadMagnetAndEmailSeq"
        ]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as SkillProductizationPlan;
  }
  throw new Error("Failed to generate Skill Productization Plan");
};

export const generateMicroSaaSPlan = async (
  problem: string,
  developerProfile: 'No-Code' | 'NextJS / Firebase' | 'Full-Stack Node / Postgres'
): Promise<MicroSaaSArchitectPlan> => {
  const prompt = `
    You are an expert SaaS builder, engineer, and product incubator.
    Identify and outline the process of creating a viable Micro-SaaS based on resolving the problem: "${problem}".
    User's comfortable development capabilities: "${developerProfile}".

    Return a comprehensive architectural & GTM plan:
    - Compelling micro-SaaS name
    - Problem validation and description
    - Step-by-step MVP feature list (limit to 4 features with build time estimates)
    - Full Tech Stack customized for their profile
    - Pricing/Monetization tiers
    - Highly actionable Customer Acquisition tactics.

    Return the results in strict JSON matching the schema.
  `;

  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          coreProblem: { type: Type.STRING },
          developerStack: { type: Type.STRING, enum: ["No-Code", "NextJS / Firebase", "Full-Stack Node / Postgres"] },
          sassTitle: { type: Type.STRING },
          problemDiscoveryDescription: { type: Type.STRING },
          mvpFeatures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                featureName: { type: Type.STRING },
                importance: { type: Type.STRING },
                timeToBuildWeeks: { type: Type.NUMBER }
              },
              required: ["featureName", "importance", "timeToBuildWeeks"]
            }
          },
          fullTechStack: {
            type: Type.OBJECT,
            properties: {
              frontend: { type: Type.STRING },
              backend: { type: Type.STRING },
              database: { type: Type.STRING },
              paymentProcessor: { type: Type.STRING },
              hosting: { type: Type.STRING }
            },
            required: ["frontend", "backend", "database", "paymentProcessor", "hosting"]
          },
          customerAcquisition: { type: Type.ARRAY, items: { type: Type.STRING } },
          pricingTiers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                tierName: { type: Type.STRING },
                monthlyPrice: { type: Type.STRING },
                featuresIncluded: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["tierName", "monthlyPrice", "featuresIncluded"]
            }
          }
        },
        required: [
          "id", "coreProblem", "developerStack", "sassTitle", "problemDiscoveryDescription",
          "mvpFeatures", "fullTechStack", "customerAcquisition", "pricingTiers"
        ]
      }
    }
  });

  if (response.text) {
    return JSON.parse(response.text) as MicroSaaSArchitectPlan;
  }
  throw new Error("Failed to generate Micro-SaaS Architectural Plan");
};


