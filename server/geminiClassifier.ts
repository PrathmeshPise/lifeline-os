import { GoogleGenAI } from '@google/genai';

export type EmergencyCategory =
  | 'Medical Emergency'
  | 'Blood Request'
  | 'Road Accident'
  | 'Fire & Rescue'
  | 'Disaster & Evacuation'
  | 'Ambulance Dispatch';

export type EmergencyPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface ClassificationResult {
  category: EmergencyCategory;
  suggestedPriority: EmergencyPriority;
  responderSummary: string;
  confidenceNote: string;
  source: 'gemini-ai' | 'rule-based-fallback';
  humanReviewRequired: true;
}

const VALID_CATEGORIES: EmergencyCategory[] = [
  'Medical Emergency',
  'Blood Request',
  'Road Accident',
  'Fire & Rescue',
  'Disaster & Evacuation',
  'Ambulance Dispatch',
];

const VALID_PRIORITIES: EmergencyPriority[] = ['Critical', 'High', 'Medium', 'Low'];

/**
 * Deterministic fallback classifier used when GEMINI_API_KEY is not configured
 * or the Gemini API is temporarily unavailable, ensuring request submission is never blocked.
 */
export function fallbackClassify(
  description: string,
  hintCategory?: string
): ClassificationResult {
  const text = `${description} ${hintCategory || ''}`.toLowerCase();

  let category: EmergencyCategory = 'Medical Emergency';
  if (/blood|donor|platelet|plasma|o-|o\+|a-|a\+|b-|b\+|ab-|ab\+|transfusion/.test(text)) {
    category = 'Blood Request';
  } else if (/accident|crash|collision|highway|vehicle|motorcycle|hit/.test(text)) {
    category = 'Road Accident';
  } else if (/fire|smoke|burn|flame|gas leak|explosion/.test(text)) {
    category = 'Fire & Rescue';
  } else if (/flood|earthquake|collapse|storm|trapped|evacuat/.test(text)) {
    category = 'Disaster & Evacuation';
  } else if (/ambulance|paramedic|transport|stretcher/.test(text)) {
    category = 'Ambulance Dispatch';
  }

  let suggestedPriority: EmergencyPriority = 'Medium';
  if (
    /unconscious|not breathing|cardiac|heart attack|stroke|heavy bleeding|severe bleed|critical|trapped|icu|anaphylaxis|burn/.test(
      text
    )
  ) {
    suggestedPriority = 'Critical';
  } else if (
    /urgent|accident|fracture|chest pain|blood|breathing|fever|ambulance|pregnant|labor/.test(text)
  ) {
    suggestedPriority = 'High';
  } else if (/minor|checkup|follow up|non-urgent|supply/.test(text)) {
    suggestedPriority = 'Low';
  }

  const trimmed = description.trim().replace(/\s+/g, ' ');
  const responderSummary =
    trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed || 'Emergency assistance requested.';

  return {
    category,
    suggestedPriority,
    responderSummary: `[Suggested Triage] ${responderSummary}`,
    confidenceNote:
      'Generated via offline rule-based fallback. Human dispatcher verification is required.',
    source: 'rule-based-fallback',
    humanReviewRequired: true,
  };
}

export async function classifyEmergencyWithGemini(
  description: string,
  location?: string,
  bloodGroup?: string
): Promise<ClassificationResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return fallbackClassify(description);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      'You are an emergency triage assistant for a prototype emergency coordination tool called LifeLine OS.',
      'Analyze the emergency request and return ONLY valid JSON with these exact keys:',
      '- "category": one of ["Medical Emergency", "Blood Request", "Road Accident", "Fire & Rescue", "Disaster & Evacuation", "Ambulance Dispatch"]',
      '- "suggestedPriority": one of ["Critical", "High", "Medium", "Low"]',
      '- "responderSummary": concise 1-2 sentence operational summary (max 180 chars) for human dispatchers',
      '- "confidenceNote": short note reminding that a human coordinator must review and confirm',
      '',
      'Safety rules: Never give clinical diagnosis or medical treatment instructions. Only classify and summarize for human review.',
      '',
      `Description: ${description}`,
      location ? `Location: ${location}` : '',
      bloodGroup && bloodGroup !== 'Not Applicable' ? `Blood Group Mentioned: ${bloodGroup}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-flash-latest',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = (response.text || '').trim();
    const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(cleaned) as Partial<ClassificationResult>;

    const category = VALID_CATEGORIES.includes(parsed.category as EmergencyCategory)
      ? (parsed.category as EmergencyCategory)
      : fallbackClassify(description).category;

    const suggestedPriority = VALID_PRIORITIES.includes(
      parsed.suggestedPriority as EmergencyPriority
    )
      ? (parsed.suggestedPriority as EmergencyPriority)
      : fallbackClassify(description).suggestedPriority;

    const responderSummary =
      typeof parsed.responderSummary === 'string' && parsed.responderSummary.trim().length > 0
        ? parsed.responderSummary.trim().slice(0, 220)
        : fallbackClassify(description).responderSummary;

    return {
      category,
      suggestedPriority,
      responderSummary,
      confidenceNote:
        typeof parsed.confidenceNote === 'string' && parsed.confidenceNote.trim()
          ? parsed.confidenceNote.trim()
          : 'AI suggestion for human coordinator review only.',
      source: 'gemini-ai',
      humanReviewRequired: true,
    };
  } catch (error) {
    console.error('Gemini classification failed, falling back to rule-based triage:', error);
    return fallbackClassify(description);
  }
}
