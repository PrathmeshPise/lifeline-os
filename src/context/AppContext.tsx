import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_AMBULANCES,
  DEMO_DONORS,
  DEMO_HOSPITALS,
  DEMO_REQUESTS,
  DEMO_VOLUNTEERS,
} from '../data/mockData';
import { fetchDrivingRoute, fetchNearbyLiveHospitals } from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  ActiveRoute,
  Ambulance,
  BloodDonor,
  EmergencyRequest,
  Hospital,
  LiveHospital,
  RequestStatus,
  TimelineEntry,
  ToastMessage,
  Volunteer,
  VolunteerTaskStatus,
} from '../types';

interface AppContextValue {
  requests: EmergencyRequest[];
  donors: BloodDonor[];
  hospitals: Hospital[];
  ambulances: Ambulance[];
  volunteers: Volunteer[];
  toasts: ToastMessage[];
  storageMode: 'supabase' | 'local-storage';
  userLocation: { lat: number; lng: number } | null;
  liveHospitals: LiveHospital[];
  liveLoading: boolean;
  liveError: string | null;
  liveRadiusKm: number;
  activeRoute: ActiveRoute | null;
  routeLoading: boolean;
  mapFocus: { lat: number; lng: number; zoom?: number } | null;
  setMapFocus: (focus: { lat: number; lng: number; zoom?: number } | null) => void;
  detectNearbyHospitals: (radiusKm?: number) => void;
  showDirectionsToHospital: (dest: {
    id: string;
    name: string;
    address: string;
    phone?: string;
    lat: number;
    lng: number;
  }) => Promise<void>;
  clearActiveRoute: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  addRequest: (
    req: Omit<EmergencyRequest, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'timeline'>
  ) => EmergencyRequest;
  updateRequestStatus: (
    id: string,
    status: RequestStatus,
    note?: string,
    assignedResources?: {
      hospital?: string;
      ambulance?: string;
      volunteer?: string;
    }
  ) => void;
  addDonor: (donor: Omit<BloodDonor, 'id' | 'bloodBankVerificationNote'>) => void;
  toggleDonorAvailability: (id: string) => void;
  updateHospitalBeds: (id: string, availableBeds: number, icuAvailable: number) => void;
  addVolunteer: (volunteer: Omit<Volunteer, 'id' | 'taskStatus'>) => void;
  assignVolunteerToRequest: (volunteerId: string, requestId: string) => void;
  updateVolunteerTaskStatus: (volunteerId: string, taskStatus: VolunteerTaskStatus) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const LS_KEYS = {
  requests: 'lifeline_os_requests_v1',
  donors: 'lifeline_os_donors_v1',
  hospitals: 'lifeline_os_hospitals_v1',
  volunteers: 'lifeline_os_volunteers_v1',
};

function readLocal<T>(key: string, fallback: T): T {
  if (isSupabaseConfigured) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T) {
  if (isSupabaseConfigured) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors (e.g., large base64 attachments)
  }
}

function formatClockTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

/* ---------- Supabase Row Mappers ---------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapHospitalFromDb(row: any): Hospital {
  return {
    id: row.id,
    name: row.name,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    availableBeds: row.available_beds,
    totalBeds: row.total_beds,
    icuAvailable: row.icu_available,
    icuTotal: row.icu_total,
    facilities: row.facilities || [],
    availabilityStatus: row.availability_status,
    phone: row.phone,
    lastUpdated: row.last_updated || 'Just now',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapDonorFromDb(row: any): BloodDonor {
  return {
    id: row.id,
    name: row.name,
    bloodGroup: row.blood_group,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    available: row.available,
    contactPhone: row.contact_phone,
    lastDonated: row.last_donated || 'Newly Registered',
    bloodBankVerificationNote:
      row.blood_bank_verification_note ||
      'Requires hospital blood bank cross-match verification before transfusion.',
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapAmbulanceFromDb(row: any): Ambulance {
  return {
    id: row.id,
    unitCode: row.unit_code,
    type: row.type,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    status: row.status,
    etaMinutes: row.eta_minutes ?? undefined,
    crewLead: row.crew_lead,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapVolunteerFromDb(row: any): Volunteer {
  return {
    id: row.id,
    name: row.name,
    skills: row.skills || [],
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    available: row.available,
    phone: row.phone,
    assignedRequestId: row.assigned_request_id ?? undefined,
    taskStatus: row.task_status,
    avatarPreview: row.avatar_preview ?? undefined,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRequestFromDb(row: any): EmergencyRequest {
  return {
    id: row.id,
    requesterName: row.requester_name,
    contact: row.contact,
    category: row.category,
    bloodGroup: row.blood_group,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    description: row.description,
    priority: row.priority,
    aiSuggestedCategory: row.ai_suggested_category ?? undefined,
    aiSuggestedPriority: row.ai_suggested_priority ?? undefined,
    aiSummary: row.ai_summary ?? undefined,
    aiSource: row.ai_source ?? undefined,
    status: row.status,
    assignedHospital: row.assigned_hospital ?? undefined,
    assignedAmbulance: row.assigned_ambulance ?? undefined,
    assignedVolunteer: row.assigned_volunteer ?? undefined,
    attachmentPreview: row.attachment_preview ?? undefined,
    attachmentName: row.attachment_name ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    timeline: (row.timeline as TimelineEntry[]) || [],
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<EmergencyRequest[]>(() =>
    readLocal(LS_KEYS.requests, DEMO_REQUESTS)
  );
  const [donors, setDonors] = useState<BloodDonor[]>(() =>
    readLocal(LS_KEYS.donors, DEMO_DONORS)
  );
  const [hospitals, setHospitals] = useState<Hospital[]>(() =>
    readLocal(LS_KEYS.hospitals, DEMO_HOSPITALS)
  );
  const [ambulances, setAmbulances] = useState<Ambulance[]>(DEMO_AMBULANCES);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(() =>
    readLocal(LS_KEYS.volunteers, DEMO_VOLUNTEERS)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [liveHospitals, setLiveHospitals] = useState<LiveHospital[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveRadiusKm, setLiveRadiusKm] = useState(10);
  const [activeRoute, setActiveRoute] = useState<ActiveRoute | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [mapFocus, setMapFocus] = useState<{ lat: number; lng: number; zoom?: number } | null>(null);

  const storageMode: 'supabase' | 'local-storage' = isSupabaseConfigured
    ? 'supabase'
    : 'local-storage';

  // Sync to browser localStorage when running without Supabase
  useEffect(() => writeLocal(LS_KEYS.requests, requests), [requests]);
  useEffect(() => writeLocal(LS_KEYS.donors, donors), [donors]);
  useEffect(() => writeLocal(LS_KEYS.hospitals, hospitals), [hospitals]);
  useEffect(() => writeLocal(LS_KEYS.volunteers, volunteers), [volunteers]);

  // Initial fetch from Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    const client = supabase;

    async function loadFromSupabase() {
      try {
        const [hospRes, donRes, ambRes, volRes, reqRes] = await Promise.all([
          client.from('hospitals').select('*'),
          client.from('blood_donors').select('*').order('created_at', { ascending: false }),
          client.from('ambulances').select('*'),
          client.from('volunteers').select('*').order('created_at', { ascending: false }),
          client.from('emergency_requests').select('*').order('created_at', { ascending: false }),
        ]);

        if (hospRes.data && hospRes.data.length > 0) {
          setHospitals(hospRes.data.map(mapHospitalFromDb));
        }
        if (donRes.data && donRes.data.length > 0) {
          setDonors(donRes.data.map(mapDonorFromDb));
        }
        if (ambRes.data && ambRes.data.length > 0) {
          setAmbulances(ambRes.data.map(mapAmbulanceFromDb));
        }
        if (volRes.data && volRes.data.length > 0) {
          setVolunteers(volRes.data.map(mapVolunteerFromDb));
        }
        if (reqRes.data && reqRes.data.length > 0) {
          setRequests(reqRes.data.map(mapRequestFromDb));
        }
      } catch (err) {
        console.error('Supabase initial load failed:', err);
      }
    }

    loadFromSupabase();
  }, []);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const notifyDbError = (action: string, error: { message: string } | null) => {
    if (!error) return;
    console.error(`Supabase ${action} error:`, error);
    addToast({
      type: 'warning',
      title: 'Cloud Sync Warning',
      message: `Saved locally, but Supabase ${action} returned: ${error.message}`,
    });
  };

  const addRequest: AppContextValue['addRequest'] = (input) => {
    const nowIso = new Date().toISOString();
    const id = `REQ-2026-${Math.floor(1005 + Math.random() * 8994)}`;
    const newRequest: EmergencyRequest = {
      ...input,
      id,
      status: 'Submitted',
      createdAt: nowIso,
      updatedAt: nowIso,
      timeline: [
        {
          status: 'Submitted',
          timestamp: formatClockTime(),
          note: 'Emergency request submitted and queued for coordinator review.',
        },
      ],
    };

    setRequests((prev) => [newRequest, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('emergency_requests')
        .insert({
          id: newRequest.id,
          requester_name: newRequest.requesterName,
          contact: newRequest.contact,
          category: newRequest.category,
          blood_group: newRequest.bloodGroup,
          location: newRequest.location,
          lat: newRequest.lat,
          lng: newRequest.lng,
          description: newRequest.description,
          priority: newRequest.priority,
          ai_suggested_category: newRequest.aiSuggestedCategory ?? null,
          ai_suggested_priority: newRequest.aiSuggestedPriority ?? null,
          ai_summary: newRequest.aiSummary ?? null,
          ai_source: newRequest.aiSource ?? null,
          status: newRequest.status,
          attachment_preview: newRequest.attachmentPreview ?? null,
          attachment_name: newRequest.attachmentName ?? null,
          timeline: newRequest.timeline,
          created_at: newRequest.createdAt,
          updated_at: newRequest.updatedAt,
        })
        .then(({ error }) => notifyDbError('insert request', error));
    }

    addToast({
      type: 'success',
      title: `Request ${id} Logged`,
      message: 'Tracking ID generated. Coordinator review required before dispatch.',
    });
    return newRequest;
  };

  const updateRequestStatus: AppContextValue['updateRequestStatus'] = (
    id,
    status,
    note,
    assignedResources
  ) => {
    let updatedPayload: EmergencyRequest | undefined;

    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== id) return req;
        const entryNote =
          note?.trim() || `Request moved to "${status}" by operations coordinator.`;
        updatedPayload = {
          ...req,
          status,
          assignedHospital: assignedResources?.hospital ?? req.assignedHospital,
          assignedAmbulance: assignedResources?.ambulance ?? req.assignedAmbulance,
          assignedVolunteer: assignedResources?.volunteer ?? req.assignedVolunteer,
          updatedAt: new Date().toISOString(),
          timeline: [
            ...req.timeline,
            {
              status,
              timestamp: formatClockTime(),
              note: entryNote,
            },
          ],
        };
        return updatedPayload;
      })
    );

    if (isSupabaseConfigured && supabase && updatedPayload) {
      supabase
        .from('emergency_requests')
        .update({
          status: updatedPayload.status,
          assigned_hospital: updatedPayload.assignedHospital ?? null,
          assigned_ambulance: updatedPayload.assignedAmbulance ?? null,
          assigned_volunteer: updatedPayload.assignedVolunteer ?? null,
          timeline: updatedPayload.timeline,
          updated_at: updatedPayload.updatedAt,
        })
        .eq('id', id)
        .then(({ error }) => notifyDbError('update request', error));
    }

    addToast({
      type: 'info',
      title: `Updated ${id}`,
      message: `Status changed to ${status}.`,
    });
  };

  const addDonor: AppContextValue['addDonor'] = (donorInput) => {
    const newDonor: BloodDonor = {
      ...donorInput,
      id: `don-${Date.now()}`,
      bloodBankVerificationNote:
        'Requires hospital blood bank cross-match verification before transfusion.',
    };
    setDonors((prev) => [newDonor, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('blood_donors')
        .insert({
          id: newDonor.id,
          name: newDonor.name,
          blood_group: newDonor.bloodGroup,
          location: newDonor.location,
          lat: newDonor.lat,
          lng: newDonor.lng,
          available: newDonor.available,
          contact_phone: newDonor.contactPhone,
          last_donated: newDonor.lastDonated,
          blood_bank_verification_note: newDonor.bloodBankVerificationNote,
        })
        .then(({ error }) => notifyDbError('insert donor', error));
    }

    addToast({
      type: 'success',
      title: 'Donor Registered',
      message: `${donorInput.name} (${donorInput.bloodGroup}) saved to registry.`,
    });
  };

  const toggleDonorAvailability = (id: string) => {
    let nextAvailable: boolean | undefined;
    setDonors((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        nextAvailable = !d.available;
        return { ...d, available: nextAvailable };
      })
    );

    if (isSupabaseConfigured && supabase && nextAvailable !== undefined) {
      supabase
        .from('blood_donors')
        .update({ available: nextAvailable })
        .eq('id', id)
        .then(({ error }) => notifyDbError('update donor', error));
    }
  };

  const updateHospitalBeds = (id: string, availableBeds: number, icuAvailable: number) => {
    let updated: Hospital | undefined;

    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const clampedBeds = Math.max(0, Math.min(h.totalBeds, availableBeds));
        const clampedIcu = Math.max(0, Math.min(h.icuTotal, icuAvailable));
        const status: Hospital['availabilityStatus'] =
          clampedBeds === 0 ? 'Full' : clampedBeds <= 10 ? 'Limited' : 'Available';
        updated = {
          ...h,
          availableBeds: clampedBeds,
          icuAvailable: clampedIcu,
          availabilityStatus: status,
          lastUpdated: 'Just now',
        };
        return updated;
      })
    );

    if (isSupabaseConfigured && supabase && updated) {
      supabase
        .from('hospitals')
        .update({
          available_beds: updated.availableBeds,
          icu_available: updated.icuAvailable,
          availability_status: updated.availabilityStatus,
          last_updated: updated.lastUpdated,
        })
        .eq('id', id)
        .then(({ error }) => notifyDbError('update hospital', error));
    }

    addToast({
      type: 'success',
      title: 'Hospital Capacity Updated',
      message: 'Bed & ICU counts saved.',
    });
  };

  const addVolunteer: AppContextValue['addVolunteer'] = (volInput) => {
    const newVolunteer: Volunteer = {
      ...volInput,
      id: `vol-${Date.now()}`,
      taskStatus: 'Standby',
    };
    setVolunteers((prev) => [newVolunteer, ...prev]);

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('volunteers')
        .insert({
          id: newVolunteer.id,
          name: newVolunteer.name,
          skills: newVolunteer.skills,
          location: newVolunteer.location,
          lat: newVolunteer.lat,
          lng: newVolunteer.lng,
          available: newVolunteer.available,
          phone: newVolunteer.phone,
          task_status: newVolunteer.taskStatus,
          avatar_preview: newVolunteer.avatarPreview ?? null,
        })
        .then(({ error }) => notifyDbError('insert volunteer', error));
    }

    addToast({
      type: 'success',
      title: 'Volunteer Registered',
      message: `${volInput.name} saved to coordination roster.`,
    });
  };

  const assignVolunteerToRequest = (volunteerId: string, requestId: string) => {
    const targetVolunteer = volunteers.find((v) => v.id === volunteerId);
    if (!targetVolunteer) return;

    setVolunteers((prev) =>
      prev.map((v) =>
        v.id === volunteerId
          ? { ...v, assignedRequestId: requestId, taskStatus: 'Assigned', available: false }
          : v
      )
    );

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('volunteers')
        .update({
          assigned_request_id: requestId,
          task_status: 'Assigned',
          available: false,
        })
        .eq('id', volunteerId)
        .then(({ error }) => notifyDbError('assign volunteer', error));
    }

    updateRequestStatus(
      requestId,
      'Assigned',
      `Volunteer ${targetVolunteer.name} assigned to coordinate on-ground support.`,
      { volunteer: targetVolunteer.name }
    );
  };

  const updateVolunteerTaskStatus = (volunteerId: string, taskStatus: VolunteerTaskStatus) => {
    const available = taskStatus === 'Standby' || taskStatus === 'Completed';
    setVolunteers((prev) =>
      prev.map((v) => (v.id === volunteerId ? { ...v, taskStatus, available } : v))
    );

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('volunteers')
        .update({ task_status: taskStatus, available })
        .eq('id', volunteerId)
        .then(({ error }) => notifyDbError('update volunteer status', error));
    }

    addToast({
      type: 'info',
      title: 'Volunteer Status Updated',
      message: `Task status set to ${taskStatus}.`,
    });
  };

  const detectNearbyHospitals = (radiusKm = liveRadiusKm) => {
    setLiveRadiusKm(radiusKm);
    setLiveError(null);

    if (!navigator.geolocation) {
      const msg = 'Geolocation is not supported by your browser.';
      setLiveError(msg);
      addToast({ type: 'error', title: 'Location Unavailable', message: msg });
      return;
    }

    setLiveLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({ lat, lng });
        setMapFocus({ lat, lng, zoom: 13 });

        try {
          const data = await fetchNearbyLiveHospitals(lat, lng, radiusKm);
          setLiveHospitals(data.hospitals);
          addToast({
            type: 'success',
            title: `Found ${data.count} Nearby Hospitals`,
            message: `Showing hospitals within ${radiusKm} km of your live location.`,
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Unable to fetch nearby hospitals.';
          setLiveError(msg);
          addToast({ type: 'error', title: 'Hospital Lookup Failed', message: msg });
        } finally {
          setLiveLoading(false);
        }
      },
      (geoErr) => {
        setLiveLoading(false);
        const msg =
          geoErr.code === geoErr.PERMISSION_DENIED
            ? 'Location permission denied. Please allow location access in your browser.'
            : 'Unable to determine your live GPS position. Please try again.';
        setLiveError(msg);
        addToast({ type: 'warning', title: 'Location Access Needed', message: msg });
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  const showDirectionsToHospital = async (dest: {
    id: string;
    name: string;
    address: string;
    phone?: string;
    lat: number;
    lng: number;
  }) => {
    setRouteLoading(true);

    const resolveOrigin = (): Promise<{ lat: number; lng: number }> =>
      new Promise((resolve) => {
        if (userLocation) {
          resolve(userLocation);
          return;
        }
        if (!navigator.geolocation) {
          resolve({ lat: dest.lat - 0.02, lng: dest.lng - 0.02 });
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setUserLocation(loc);
            resolve(loc);
          },
          () => resolve({ lat: dest.lat - 0.02, lng: dest.lng - 0.02 }),
          { enableHighAccuracy: true, timeout: 6000, maximumAge: 60000 }
        );
      });

    try {
      const origin = await resolveOrigin();
      const route = await fetchDrivingRoute(origin.lat, origin.lng, dest);
      setActiveRoute(route);
      setMapFocus({
        lat: (origin.lat + dest.lat) / 2,
        lng: (origin.lng + dest.lng) / 2,
        zoom: 13,
      });
      addToast({
        type: 'info',
        title: `Route Ready (${route.distanceKm} km)`,
        message: `Estimated ${route.durationMinutes} mins drive to ${dest.name}.`,
      });
    } finally {
      setRouteLoading(false);
    }
  };

  const clearActiveRoute = () => {
    setActiveRoute(null);
  };

  return (
    <AppContext.Provider
      value={{
        requests,
        donors,
        hospitals,
        ambulances,
        volunteers,
        toasts,
        storageMode,
        userLocation,
        liveHospitals,
        liveLoading,
        liveError,
        liveRadiusKm,
        activeRoute,
        routeLoading,
        mapFocus,
        setMapFocus,
        detectNearbyHospitals,
        showDirectionsToHospital,
        clearActiveRoute,
        addToast,
        dismissToast,
        addRequest,
        updateRequestStatus,
        addDonor,
        toggleDonorAvailability,
        updateHospitalBeds,
        addVolunteer,
        assignVolunteerToRequest,
        updateVolunteerTaskStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
