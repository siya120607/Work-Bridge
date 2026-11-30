import { GoogleGenAI, Type } from '@google/genai';
import type { SupportedLanguage } from '../db.ts';

export type JobCategory =
  | 'agriculture'
  | 'construction'
  | 'shop_helper'
  | 'loading_transport'
  | 'cleaning_maintenance'
  | 'general_labour';

export interface ExtractedJobFields {
  title: string;
  category: JobCategory;
  description: string;
  workerCount: number | null;
  location: string | null;
  workDate: string | null;
  wage: number | null;
  startTime: string;
  endTime: string;
  missingFields: string[];
  extractionSource: 'gemini' | 'rule_based';
}

export interface ExtractedSearchFilters {
  location: string;
  category: JobCategory | '';
  keywords: string[];
  availability: 'today' | 'tomorrow' | 'this_week' | 'any';
  minWage: number | null;
  extractionSource: 'gemini' | 'rule_based';
}

const VALID_CATEGORIES: JobCategory[] = [
  'agriculture',
  'construction',
  'shop_helper',
  'loading_transport',
  'cleaning_maintenance',
  'general_labour',
];

function formatLocalDate(offsetDays = 0): string {
  const now = new Date();
  now.setDate(now.getDate() + offsetDays);
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Multilingual Indian cities dictionary (English, Hindi Devanagari, Kannada script + inflected forms)
const CITY_ALIASES: Array<{ canonical: string; patterns: string[] }> = [
  { canonical: 'Mysuru', patterns: ['mysuru', 'mysore', 'मैसूर', 'मैसूरु', 'ಮೈಸೂರು', 'ಮೈಸೂರಿನಲ್ಲಿ', 'ಮೈಸೂರಿಗೆ', 'ಮೈಸೂರುನಲ್ಲಿ'] },
  { canonical: 'Bengaluru', patterns: ['bengaluru', 'bangalore', 'बेंगलुरु', 'बैंगलोर', 'ಬೆಂಗಳೂರು', 'ಬೆಂಗಳೂರಿನಲ್ಲಿ', 'ಬೆಂಗಳೂರಿಗೆ'] },
  { canonical: 'Mandya', patterns: ['mandya', 'मांड्या', 'ಮಂಡ್ಯ', 'ಮಂಡ್ಯದಲ್ಲಿ', 'ಮಂಡ್ಯಕ್ಕೆ'] },
  { canonical: 'Tumakuru', patterns: ['tumakuru', 'tumkur', 'तुमकुरु', 'ತುಮಕೂರು', 'ತುಮಕೂರಿನಲ್ಲಿ'] },
  { canonical: 'Hubballi', patterns: ['hubballi', 'hubli', 'हुबली', 'ಹುಬ್ಬಳ್ಳಿ', 'ಹುಬ್ಬಳ್ಳಿಯಲ್ಲಿ'] },
  { canonical: 'Hassan', patterns: ['hassan', 'हासन', 'ಹಾಸನ', 'ಹಾಸನದಲ್ಲಿ'] },
  { canonical: 'Mangaluru', patterns: ['mangaluru', 'mangalore', 'मंगलुरु', 'ಮಂಗಳೂರು', 'ಮಂಗಳೂರಿನಲ್ಲಿ'] },
  { canonical: 'Belagavi', patterns: ['belagavi', 'belgaum', 'बेलगाम', 'ಬೆಳಗಾವಿ', 'ಬೆಳಗಾವಿಯಲ್ಲಿ'] },
  { canonical: 'Shivamogga', patterns: ['shivamogga', 'shimoga', 'शिवमोग्गा', 'ಶಿವಮೊಗ್ಗ', 'ಶಿವಮೊಗ್ಗದಲ್ಲಿ'] },
  { canonical: 'Davanagere', patterns: ['davanagere', 'दावणगेरे', 'ದಾವಣಗೆರೆ', 'ದಾವಣಗೆರೆಯಲ್ಲಿ'] },
  { canonical: 'Kolar', patterns: ['kolar', 'कोलार', 'ಕೋಲಾರ', 'ಕೋಲಾರದಲ್ಲಿ'] },
  { canonical: 'Ramanagara', patterns: ['ramanagara', 'रामनगर', 'ರಾಮನಗರ', 'ರಾಮನಗರದಲ್ಲಿ'] },
  { canonical: 'Pune', patterns: ['pune', 'पुणे', 'ಪುಣೆ'] },
  { canonical: 'Mumbai', patterns: ['mumbai', 'मुंबई', 'ಮುಂಬೈ'] },
  { canonical: 'Delhi', patterns: ['delhi', 'new delhi', 'दिल्ली', 'नई दिल्ली', 'ದೆಹಲಿ'] },
  { canonical: 'Jaipur', patterns: ['jaipur', 'जयपुर', 'ಜೈಪುರ'] },
  { canonical: 'Hyderabad', patterns: ['hyderabad', 'हैदराबाद', 'ಹೈದರಾಬಾದ್'] },
  { canonical: 'Chennai', patterns: ['chennai', 'चेन्नई', 'ಚೆನ್ನೈ'] },
  { canonical: 'Lucknow', patterns: ['lucknow', 'लखनऊ', 'ಲಕ್ನೋ'] },
  { canonical: 'Patna', patterns: ['patna', 'पटना', 'ಪಾಟ್ನಾ'] },
  { canonical: 'Nashik', patterns: ['nashik', 'नासिक', 'ನಾಸಿಕ್'] },
  { canonical: 'Nagpur', patterns: ['nagpur', 'नागपुर', 'ನಾಗ್ಪುರ'] },
  { canonical: 'Indore', patterns: ['indore', 'इंदौर', 'ಇಂದೋರ್'] },
  { canonical: 'Bhopal', patterns: ['bhopal', 'भोपाल', 'ಭೋಪಾಲ್'] },
];

const CATEGORY_KEYWORDS: Array<{ category: JobCategory; titleEn: string; terms: string[] }> = [
  {
    category: 'agriculture',
    titleEn: 'Farm & Harvesting Work',
    terms: [
      'farm', 'farming', 'harvest', 'harvesting', 'crop', 'crops', 'agriculture', 'agricultural', 'field', 'planting', 'weeding', 'paddy', 'sugarcane', 'irrigation', 'sowing',
      'खेती', 'फसल', 'कटाई', 'काटने', 'खेत', 'कृषि', 'बुवाई', 'निराई', 'धान', 'गन्ना',
      'ಕೃಷಿ', 'ಕೊಯ್ಲು', 'ಹೊಲ', 'ಬೆಳೆ', 'ನಾಟಿ', 'ಕಳೆ', 'ಭತ್ತ', 'ಕಬ್ಬು', 'ತೋಟ',
    ],
  },
  {
    category: 'construction',
    titleEn: 'Construction & Masonry Work',
    terms: [
      'construction', 'mason', 'masonry', 'brick', 'cement', 'concrete', 'building', 'painting', 'painter', 'plumber', 'carpenter', 'site', 'digging', 'road',
      'निर्माण', 'राजमिस्त्री', 'मिस्त्री', 'मकान', 'ईंट', 'सीमेंट', 'पुताई', 'पेंटर', 'खुदाई', 'सड़क',
      'ಕಟ್ಟಡ', 'ಗಾರೆ', 'ಮೇಸ್ತ್ರಿ', 'ಇಟ್ಟಿಗೆ', 'ಸಿಮೆಂಟ್', 'ಬಣ್ಣ', 'ಪೇಂಟಿಂಗ್', 'ನಿರ್ಮಾಣ',
    ],
  },
  {
    category: 'shop_helper',
    titleEn: 'Shop & Store Helper',
    terms: [
      'shop', 'store', 'market', 'packing', 'packaging', 'inventory', 'sales', 'grocery', 'mandi', 'assistant', 'helper',
      'दुकान', 'स्टोर', 'बाजार', 'पैकिंग', 'मंडी', 'सहायक', 'गोदाम',
      'ಅಂಗಡಿ', 'ಮಳಿಗೆ', 'ಮಾರುಕಟ್ಟೆ', 'ಪ್ಯಾಕಿಂಗ್', 'ಸಹಾಯಕ',
    ],
  },
  {
    category: 'loading_transport',
    titleEn: 'Loading & Warehouse Labour',
    terms: [
      'loading', 'unloading', 'truck', 'lorry', 'tempo', 'warehouse', 'godown', 'shifting', 'delivery', 'porter', 'lifting',
      'लोडिंग', 'अनलोडिंग', 'ट्रक', 'सामान', 'उठाने', 'ढुलाई', 'टेम्पो',
      'ಲೋಡಿಂಗ್', 'ಅನ್ಲೋಡಿಂಗ್', 'ಲಾರಿ', 'ಟ್ರಕ್', 'ಸಾಮಾನು', 'ಗೋದಾಮು',
    ],
  },
  {
    category: 'cleaning_maintenance',
    titleEn: 'Cleaning & Maintenance Work',
    terms: [
      'clean', 'cleaning', 'sweeping', 'garden', 'gardening', 'housekeeping', 'sanitation', 'maintenance', 'wash',
      'सफाई', 'साफ', 'झाड़ू', 'बगीचा', 'रखरखाव',
      'ಸ್ವಚ್ಛತೆ', 'ಶುಚಿಗೊಳಿಸುವ', 'ತೋಟಗಾರಿಕೆ', 'ನಿರ್ವಹಣೆ',
    ],
  },
];

function extractCityFromText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const entry of CITY_ALIASES) {
    for (const pattern of entry.patterns) {
      if (lower.includes(pattern.toLowerCase())) {
        return entry.canonical;
      }
    }
  }

  // English fallback: "in <City>" or "at <City>"
  const engMatch = text.match(/\b(?:in|at|near)\s+([A-Z][a-zA-Z]{2,24})(?:\b|[.,])/);
  if (engMatch?.[1]) {
    const candidate = engMatch[1].trim();
    if (!['The', 'This', 'That', 'Morning', 'Evening', 'Tomorrow', 'Today'].includes(candidate)) {
      return candidate;
    }
  }

  // Hindi fallback: "<City> में"
  const hiMatch = text.match(/([\u0900-\u097F]{2,20})\s+में/);
  if (hiMatch?.[1] && !['खेत', 'फसल', 'दुकान', 'काम', 'सुबह', 'शाम'].includes(hiMatch[1])) {
    return hiMatch[1].trim();
  }

  // Kannada fallback: "<City>ನಲ್ಲಿ" or "<City>ಲ್ಲಿ"
  const knMatch = text.match(/([\u0C80-\u0CFF]{3,20}?)(?:ನಲ್ಲಿ|ಲ್ಲಿ|ಗೆ)/);
  if (knMatch?.[1] && !['ಕೃಷಿ', 'ಕೆಲಸ', 'ಕೊಯ್ಲು', 'ದಿನ', 'ಹೊಲ'].includes(knMatch[1])) {
    return knMatch[1].trim();
  }

  return null;
}

function detectCategory(text: string): { category: JobCategory; titleEn: string } {
  const lower = text.toLowerCase();
  for (const item of CATEGORY_KEYWORDS) {
    for (const term of item.terms) {
      if (lower.includes(term.toLowerCase())) {
        return { category: item.category, titleEn: item.titleEn };
      }
    }
  }
  return { category: 'general_labour', titleEn: 'Daily Wage Labour' };
}

function extractDateFromText(text: string): { date: string | null; availability: 'today' | 'tomorrow' | 'this_week' | 'any' } {
  const lower = text.toLowerCase();
  if (/\b(today|tonight)\b/.test(lower) || text.includes('आज') || text.includes('ಇಂದು') || text.includes('ಇವತ್ತು')) {
    return { date: formatLocalDate(0), availability: 'today' };
  }
  if (/\b(tomorrow)\b/.test(lower) || text.includes('कल') || text.includes('ನಾಳೆ')) {
    return { date: formatLocalDate(1), availability: 'tomorrow' };
  }
  if (/\b(day after tomorrow)\b/.test(lower) || text.includes('परसों') || text.includes('ನಾಡಿದ್ದು')) {
    return { date: formatLocalDate(2), availability: 'this_week' };
  }
  if (/\b(this week|next week|week)\b/.test(lower) || text.includes('हफ्ते') || text.includes('ವಾರ')) {
    return { date: formatLocalDate(1), availability: 'this_week' };
  }
  const isoMatch = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  if (isoMatch?.[1]) {
    return { date: isoMatch[1], availability: 'any' };
  }
  return { date: null, availability: 'any' };
}

function normalizeDigits(text: string): string {
  // Convert Devanagari (०-९) and Kannada (೦-೯) digits to ASCII
  return text
    .replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    .replace(/[\u0CE6-\u0CEF]/g, (d) => String(d.charCodeAt(0) - 0x0CE6));
}

function extractWorkerCount(text: string): number | null {
  const norm = normalizeDigits(text);
  const patterns = [
    /(\d+)\s*(?:workers?|people|persons?|labourers?|laborers?|men|women|helpers?|hands|staff)/i,
    /(?:need|require|want|hire)\s*(\d+)/i,
    /(\d+)\s*(?:मजदूर|लोग|आदमी|कामगार|वर्कर)/,
    /(\d+)\s*(?:ಜನ|ಕಾರ್ಮಿಕರು|ಕೆಲಸಗಾರರು|ಮಂದಿ)/,
  ];
  for (const regex of patterns) {
    const m = norm.match(regex);
    if (m?.[1]) {
      const val = Number.parseInt(m[1], 10);
      if (val > 0 && val <= 500) return val;
    }
  }
  return null;
}

function extractWage(text: string): number | null {
  const norm = normalizeDigits(text);
  const patterns = [
    /(?:rs\.?|inr|₹)\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:rupees?|rs\.?|inr|\/-)/i,
    /(?:pay|wage|salary|rate|give)\s*(?:rs\.?|₹)?\s*(\d{2,5})/i,
    /(\d{2,5})\s*(?:रुपये|रुपए|रु)/,
    /(\d{2,5})\s*(?:ರೂಪಾಯಿ|ರೂ)/,
  ];
  for (const regex of patterns) {
    const m = norm.match(regex);
    if (m?.[1]) {
      const val = Number.parseInt(m[1], 10);
      if (val >= 100 && val <= 50000) return val;
    }
  }
  return null;
}

function parseClockMatch(hourStr: string, minStr: string | undefined, period: string | undefined): string {
  let hour = Number.parseInt(hourStr, 10);
  const min = minStr ? Number.parseInt(minStr, 10) : 0;
  const p = period?.toLowerCase() ?? '';
  if ((p === 'pm' || p === 'evening' || p === 'शाम' || p === 'ಸಂಜೆ') && hour < 12) {
    hour += 12;
  } else if ((p === 'am' || p === 'morning' || p === 'सुबह' || p === 'ಬೆಳಿಗ್ಗೆ') && hour === 12) {
    hour = 0;
  }
  return `${String(Math.min(23, Math.max(0, hour))).padStart(2, '0')}:${String(Math.min(59, Math.max(0, min))).padStart(2, '0')}`;
}

function extractTimes(text: string): { startTime: string; endTime: string } {
  const norm = normalizeDigits(text);
  const rangeMatch = norm.match(
    /(?:from\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|-|–|till|until)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i
  );
  if (rangeMatch) {
    const start = parseClockMatch(rangeMatch[1], rangeMatch[2], rangeMatch[3] || 'am');
    const end = parseClockMatch(rangeMatch[4], rangeMatch[5], rangeMatch[6] || 'pm');
    return { startTime: start, endTime: end };
  }
  return { startTime: '08:00', endTime: '17:00' };
}

function ruleBasedExtractJob(transcript: string): ExtractedJobFields {
  const clean = transcript.trim();
  const { category, titleEn } = detectCategory(clean);
  const location = extractCityFromText(clean);
  const workerCount = extractWorkerCount(clean);
  const wage = extractWage(clean);
  const { date: workDate } = extractDateFromText(clean);
  const { startTime, endTime } = extractTimes(clean);

  // Refine title for specific agricultural tasks
  let title = titleEn;
  const lower = clean.toLowerCase();
  if (lower.includes('harvest') || clean.includes('कटाई') || clean.includes('काटने') || clean.includes('ಕೊಯ್ಲು')) {
    title = 'Crop Harvesting Workers';
  } else if (lower.includes('mason') || clean.includes('राजमिस्त्री') || clean.includes('ಗಾರೆ')) {
    title = 'Masonry & Construction Helpers';
  } else if (lower.includes('paint') || clean.includes('पुताई') || clean.includes('ಬಣ್ಣ')) {
    title = 'Painting & Finishing Workers';
  } else if (lower.includes('loading') || clean.includes('लोडिंग') || clean.includes('ಲೋಡಿಂಗ್')) {
    title = 'Loading & Unloading Crew';
  }

  const missingFields: string[] = [];
  if (!workerCount) missingFields.push('workerCount');
  if (!location) missingFields.push('location');
  if (!wage) missingFields.push('wage');
  if (!workDate) missingFields.push('workDate');

  return {
    title,
    category,
    description: clean,
    workerCount,
    location,
    workDate: workDate || formatLocalDate(1),
    wage,
    startTime,
    endTime,
    missingFields,
    extractionSource: 'rule_based',
  };
}

function ruleBasedExtractSearch(transcript: string): ExtractedSearchFilters {
  const clean = transcript.trim();
  const location = extractCityFromText(clean) || '';
  const detected = detectCategory(clean);
  const hasCategoryMatch = CATEGORY_KEYWORDS.some((item) =>
    item.terms.some((t) => clean.toLowerCase().includes(t.toLowerCase()))
  );
  const category = hasCategoryMatch ? detected.category : '';
  const { availability } = extractDateFromText(clean);
  const minWage = extractWage(clean);

  const keywords: string[] = [];
  if (location) keywords.push(location);
  if (category) keywords.push(category.replace('_', ' '));

  return {
    location,
    category,
    keywords,
    availability,
    minWage,
    extractionSource: 'rule_based',
  };
}

export async function extractJobFromTranscript(
  transcript: string,
  language: SupportedLanguage
): Promise<ExtractedJobFields> {
  const fallback = ruleBasedExtractJob(transcript);
  const ai = getGeminiClient();
  if (!ai) {
    return fallback;
  }

  const today = formatLocalDate(0);
  const tomorrow = formatLocalDate(1);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Extract structured daily-wage job posting details from this spoken employer request (${language}).
Today's date is ${today}. Tomorrow's date is ${tomorrow}.
If a field is NOT clearly mentioned in the text, return null (or 0 for numbers) for that field instead of inventing values, except default work hours if unmentioned ("08:00" to "17:00").
Transcript: """${transcript}"""`,
      config: {
        systemInstruction:
          'You extract structured Indian daily-wage job requirements from English, Hindi, or Kannada speech transcripts. Normalize Indian city names to standard English spelling (e.g., Mysuru, Bengaluru, Mandya, Pune, Delhi). Output concise English job title and description while preserving exact task meaning.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'Short 2-5 word job title in English' },
            category: {
              type: Type.STRING,
              description:
                'One of: agriculture, construction, shop_helper, loading_transport, cleaning_maintenance, general_labour',
            },
            description: { type: Type.STRING, description: 'Clear 1-2 sentence job description' },
            workerCount: { type: Type.INTEGER, description: 'Number of workers needed, or 0 if not mentioned' },
            location: { type: Type.STRING, description: 'City or town name, or empty string if not mentioned' },
            workDate: { type: Type.STRING, description: 'YYYY-MM-DD date, or empty string if not mentioned' },
            wage: { type: Type.INTEGER, description: 'Daily wage in INR per worker, or 0 if not mentioned' },
            startTime: { type: Type.STRING, description: 'HH:MM 24-hour format, default 08:00' },
            endTime: { type: Type.STRING, description: 'HH:MM 24-hour format, default 17:00' },
          },
          required: ['title', 'category', 'description', 'workerCount', 'location', 'workDate', 'wage', 'startTime', 'endTime'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) return fallback;
    const parsed = JSON.parse(rawText) as {
      title?: string;
      category?: string;
      description?: string;
      workerCount?: number;
      location?: string;
      workDate?: string;
      wage?: number;
      startTime?: string;
      endTime?: string;
    };

    const category = VALID_CATEGORIES.includes(parsed.category as JobCategory)
      ? (parsed.category as JobCategory)
      : fallback.category;
    const workerCount = parsed.workerCount && parsed.workerCount > 0 ? parsed.workerCount : fallback.workerCount;
    const location = parsed.location?.trim() || fallback.location;
    const wage = parsed.wage && parsed.wage > 0 ? parsed.wage : fallback.wage;
    const workDate = parsed.workDate?.trim() || fallback.workDate;

    const missingFields: string[] = [];
    if (!workerCount) missingFields.push('workerCount');
    if (!location) missingFields.push('location');
    if (!wage) missingFields.push('wage');
    if (!workDate) missingFields.push('workDate');

    return {
      title: parsed.title?.trim() || fallback.title,
      category,
      description: parsed.description?.trim() || fallback.description,
      workerCount,
      location,
      workDate,
      wage,
      startTime: /^\d{2}:\d{2}$/.test(parsed.startTime || '') ? parsed.startTime! : fallback.startTime,
      endTime: /^\d{2}:\d{2}$/.test(parsed.endTime || '') ? parsed.endTime! : fallback.endTime,
      missingFields,
      extractionSource: 'gemini',
    };
  } catch (err) {
    console.warn('[WorkBridge] Gemini extraction unavailable, using multilingual rule-based fallback:', err);
    return fallback;
  }
}

export async function extractSearchFromTranscript(
  transcript: string,
  language: SupportedLanguage
): Promise<ExtractedSearchFilters> {
  const fallback = ruleBasedExtractSearch(transcript);
  const ai = getGeminiClient();
  if (!ai) {
    return fallback;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Extract job search preferences from this worker speech (${language}).
Transcript: """${transcript}"""`,
      config: {
        systemInstruction:
          'You extract job search filters from Indian workers speaking English, Hindi, or Kannada. Normalize city names to English (e.g., Mysuru, Bengaluru). Return empty string if a field is not mentioned.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            location: { type: Type.STRING, description: 'City or area mentioned, or empty string' },
            category: {
              type: Type.STRING,
              description:
                'One of agriculture, construction, shop_helper, loading_transport, cleaning_maintenance, general_labour, or empty string',
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Relevant English search keywords',
            },
            availability: {
              type: Type.STRING,
              description: 'One of: today, tomorrow, this_week, any',
            },
            minWage: { type: Type.INTEGER, description: 'Minimum daily wage in INR, or 0 if not stated' },
          },
          required: ['location', 'category', 'keywords', 'availability', 'minWage'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) return fallback;
    const parsed = JSON.parse(rawText) as {
      location?: string;
      category?: string;
      keywords?: string[];
      availability?: string;
      minWage?: number;
    };

    const category = VALID_CATEGORIES.includes(parsed.category as JobCategory)
      ? (parsed.category as JobCategory)
      : fallback.category;
    const availability =
      parsed.availability === 'today' || parsed.availability === 'tomorrow' || parsed.availability === 'this_week'
        ? parsed.availability
        : fallback.availability;

    return {
      location: parsed.location?.trim() || fallback.location,
      category,
      keywords: Array.isArray(parsed.keywords) && parsed.keywords.length > 0 ? parsed.keywords : fallback.keywords,
      availability,
      minWage: parsed.minWage && parsed.minWage > 0 ? parsed.minWage : fallback.minWage,
      extractionSource: 'gemini',
    };
  } catch (err) {
    console.warn('[WorkBridge] Gemini search extraction unavailable, using rule-based fallback:', err);
    return fallback;
  }
}
