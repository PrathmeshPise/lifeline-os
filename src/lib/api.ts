import { EmergencyCategory, EmergencyPriority } from '../types';

export interface AIClassificationResponse {
  category: EmergencyCategory;
  suggestedPriority: EmergencyPriority;
  responderSummary: string;
  confidenceNote: string;
  source: 'gemini-ai' | 'rule-based-fallback';
  humanReviewRequired: true;
}

/**
 * Calls our Express proxy (/api/classify) so the Gemini API key is never exposed in frontend code.
 * Gracefully falls back to local triage estimation if the proxy cannot be reached.
 */
export async function classifyEmergencyRequest(payload: {
  description: string;
  location?: string;
  bloodGroup?: string;
}): Promise<AIClassificationResponse> {
  try {
    const res = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`API returned status ${res.status}`);
    }

    return (await res.json()) as AIClassificationResponse;
  } catch {
    const text = payload.description.toLowerCase();
    let category: EmergencyCategory = 'Medical Emergency';
    if (/blood|donor|platelet|o-|a\+|b\+|ab/.test(text)) category = 'Blood Request';
    else if (/accident|crash|collision|highway/.test(text)) category = 'Road Accident';
    else if (/fire|smoke|burn|gas/.test(text)) category = 'Fire & Rescue';
    else if (/flood|earthquake|storm|collapse/.test(text)) category = 'Disaster & Evacuation';
    else if (/ambulance|transport/.test(text)) category = 'Ambulance Dispatch';

    let suggestedPriority: EmergencyPriority = 'Medium';
    if (/unconscious|bleeding|cardiac|stroke|critical|trapped/.test(text)) {
      suggestedPriority = 'Critical';
    } else if (/urgent|accident|fracture|chest|breathing|blood/.test(text)) {
      suggestedPriority = 'High';
    }

    return {
      category,
      suggestedPriority,
      responderSummary:
        payload.description.trim().slice(0, 140) || 'Emergency triage summary pending.',
      confidenceNote:
        'Local browser fallback used (API server offline). Human dispatcher review required.',
      source: 'rule-based-fallback',
      humanReviewRequired: true,
    };
  }
}
