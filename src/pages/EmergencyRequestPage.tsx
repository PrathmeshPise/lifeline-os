import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, ShieldAlert, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { AIClassificationResponse, classifyEmergencyRequest } from '../lib/api';
import { BloodGroup, EmergencyCategory, EmergencyPriority } from '../types';
import { PriorityBadge } from '../components/common/PriorityBadge';
import { ImageUpload } from '../components/common/ImageUpload';

const CATEGORIES: EmergencyCategory[] = [
  'Medical Emergency',
  'Blood Request',
  'Road Accident',
  'Fire & Rescue',
  'Disaster & Evacuation',
  'Ambulance Dispatch',
];

const PRIORITIES: EmergencyPriority[] = ['Critical', 'High', 'Medium', 'Low'];

const BLOOD_GROUPS: (BloodGroup | 'Not Applicable')[] = [
  'Not Applicable',
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
];

export const EmergencyRequestPage: React.FC = () => {
  const { addRequest, addToast } = useAppContext();
  const navigate = useNavigate();

  const [requesterName, setRequesterName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState<EmergencyCategory>('Medical Emergency');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | 'Not Applicable'>('Not Applicable');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<EmergencyPriority>('High');
  const [imagePreview, setImagePreview] = useState<string | undefined>();
  const [imageName, setImageName] = useState<string | undefined>();

  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AIClassificationResponse | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleAnalyzeWithAI = async () => {
    if (description.trim().length < 5) {
      setFormError('Please enter at least 5 characters in the description before running AI triage.');
      return;
    }
    setFormError(null);
    setAiLoading(true);

    const result = await classifyEmergencyRequest({
      description,
      location,
      bloodGroup,
    });

    setAiResult(result);
    setCategory(result.category);
    setPriority(result.suggestedPriority);
    setAiLoading(false);

    addToast({
      type: result.source === 'gemini-ai' ? 'success' : 'warning',
      title:
        result.source === 'gemini-ai'
          ? 'Gemini AI Suggestion Ready'
          : 'Offline Triage Fallback Used',
      message: `Suggested ${result.category} (${result.suggestedPriority}) — review before submitting.`,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!requesterName.trim() || !contact.trim() || !location.trim() || description.trim().length < 5) {
      setFormError('Please fill in requester name, contact number, location, and emergency description.');
      return;
    }

    const created = addRequest({
      requesterName: requesterName.trim(),
      contact: contact.trim(),
      category,
      bloodGroup,
      location: location.trim(),
      lat: 19.076 + (Math.random() - 0.5) * 0.04,
      lng: 72.8777 + (Math.random() - 0.5) * 0.04,
      description: description.trim(),
      priority,
      aiSuggestedCategory: aiResult?.category,
      aiSuggestedPriority: aiResult?.suggestedPriority,
      aiSummary: aiResult?.responderSummary,
      aiSource: aiResult?.source,
      attachmentPreview: imagePreview,
      attachmentName: imageName,
    });

    setSubmittedId(created.id);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">Emergency Request Module</h1>
          <p className="text-sm text-slate-400 mt-1">
            Submit an assistance request and optionally use Gemini AI to suggest classification and
            responder summary for human review.
          </p>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Important Clinical & Dispatch Safeguard:</strong> AI classification only provides
          preliminary suggestions for human coordinators. It never makes independent medical
          decisions and never blocks you from submitting a request or calling emergency services.
        </p>
      </div>

      {submittedId && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-white">
                Request Submitted — Tracking ID:{' '}
                <span className="font-mono text-emerald-300">{submittedId}</span>
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Your emergency ticket is now visible in the Command Center and Request Tracker.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/tracking?id=${submittedId}`)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shrink-0"
          >
            Track This Request →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Requester Name *
              </label>
              <input
                type="text"
                value={requesterName}
                onChange={(e) => setRequesterName(e.target.value)}
                placeholder="e.g., Arjun Deshmukh"
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Contact Number *
              </label>
              <input
                type="tel"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="e.g., +91-98XXX-XXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Emergency Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as EmergencyCategory)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white focus:outline-none focus:border-sky-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Blood Group (if relevant)
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup | 'Not Applicable')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white focus:outline-none focus:border-sky-500"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Location *</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., Downtown Sector 4, Main Gate"
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Priority Level (Human Confirmed)
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as EmergencyPriority)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white focus:outline-none focus:border-sky-500"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Emergency Description *
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the situation, injuries, urgency, or resource required..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-800 border border-navy-600 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
            />
          </div>

          <ImageUpload
            label="Incident Scene / Prescription Photo (Optional)"
            previewUrl={imagePreview}
            fileName={imageName}
            onChange={(url, name) => {
              setImagePreview(url);
              setImageName(name);
            }}
          />

          {formError && (
            <div className="p-3 rounded-xl bg-emergency-600/15 border border-emergency-500/40 text-xs text-emergency-300">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleAnalyzeWithAI}
              disabled={aiLoading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 border border-sky-500/40 text-sky-300 text-xs font-semibold transition-colors disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {aiLoading ? 'Analyzing with Gemini...' : 'Run Gemini AI Classification'}
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emergency-600 hover:bg-emergency-500 text-white text-xs font-semibold shadow-lg shadow-red-600/25 transition-all"
            >
              <ShieldAlert className="w-4 h-4" />
              Submit Emergency Request
            </button>
          </div>
        </form>

        {/* AI Triage Preview Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-navy-900 border border-navy-700/80 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-sky-400" />
                <h2 className="text-base font-semibold text-white">AI Triage Assistant</h2>
              </div>
              {aiResult && (
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-navy-800 border border-navy-600 text-slate-300">
                  {aiResult.source === 'gemini-ai' ? 'Gemini API' : 'Offline Fallback'}
                </span>
              )}
            </div>

            {!aiResult ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                Enter an emergency description and click{' '}
                <strong className="text-slate-200">Run Gemini AI Classification</strong> to get an
                instant suggested category, priority level, and concise responder summary. You can
                override any suggestion before submitting.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between bg-navy-800/80 rounded-xl p-3">
                  <span className="text-slate-400">Suggested Category</span>
                  <span className="font-semibold text-white">{aiResult.category}</span>
                </div>
                <div className="flex items-center justify-between bg-navy-800/80 rounded-xl p-3">
                  <span className="text-slate-400">Suggested Priority</span>
                  <PriorityBadge priority={aiResult.suggestedPriority} />
                </div>
                <div className="bg-navy-800/80 rounded-xl p-3 space-y-1">
                  <p className="text-slate-400 font-medium">Responder Summary</p>
                  <p className="text-slate-200 leading-relaxed">{aiResult.responderSummary}</p>
                </div>
                <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-xl p-2.5">
                  {aiResult.confidenceNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
