import React, { createContext, useContext, useState } from 'react';
import {
  DEMO_AMBULANCES,
  DEMO_DONORS,
  DEMO_HOSPITALS,
  DEMO_REQUESTS,
  DEMO_VOLUNTEERS,
} from '../data/mockData';
import {
  Ambulance,
  BloodDonor,
  EmergencyRequest,
  Hospital,
  RequestStatus,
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

function formatClockTime(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [requests, setRequests] = useState<EmergencyRequest[]>(DEMO_REQUESTS);
  const [donors, setDonors] = useState<BloodDonor[]>(DEMO_DONORS);
  const [hospitals, setHospitals] = useState<Hospital[]>(DEMO_HOSPITALS);
  const [ambulances] = useState<Ambulance[]>(DEMO_AMBULANCES);
  const [volunteers, setVolunteers] = useState<Volunteer[]>(DEMO_VOLUNTEERS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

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
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== id) return req;
        const entryNote =
          note?.trim() || `Request moved to "${status}" by operations coordinator.`;
        return {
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
      })
    );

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
    addToast({
      type: 'success',
      title: 'Donor Registered',
      message: `${donorInput.name} (${donorInput.bloodGroup}) added to demo registry.`,
    });
  };

  const toggleDonorAvailability = (id: string) => {
    setDonors((prev) =>
      prev.map((d) => (d.id === id ? { ...d, available: !d.available } : d))
    );
  };

  const updateHospitalBeds = (id: string, availableBeds: number, icuAvailable: number) => {
    setHospitals((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const clampedBeds = Math.max(0, Math.min(h.totalBeds, availableBeds));
        const clampedIcu = Math.max(0, Math.min(h.icuTotal, icuAvailable));
        const status: Hospital['availabilityStatus'] =
          clampedBeds === 0 ? 'Full' : clampedBeds <= 10 ? 'Limited' : 'Available';
        return {
          ...h,
          availableBeds: clampedBeds,
          icuAvailable: clampedIcu,
          availabilityStatus: status,
          lastUpdated: 'Just now',
        };
      })
    );
    addToast({
      type: 'success',
      title: 'Hospital Capacity Updated',
      message: 'Bed & ICU counts updated in real time.',
    });
  };

  const addVolunteer: AppContextValue['addVolunteer'] = (volInput) => {
    const newVolunteer: Volunteer = {
      ...volInput,
      id: `vol-${Date.now()}`,
      taskStatus: 'Standby',
    };
    setVolunteers((prev) => [newVolunteer, ...prev]);
    addToast({
      type: 'success',
      title: 'Volunteer Registered',
      message: `${volInput.name} is now listed in the coordination roster.`,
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

    updateRequestStatus(
      requestId,
      'Assigned',
      `Volunteer ${targetVolunteer.name} assigned to coordinate on-ground support.`,
      { volunteer: targetVolunteer.name }
    );
  };

  const updateVolunteerTaskStatus = (volunteerId: string, taskStatus: VolunteerTaskStatus) => {
    setVolunteers((prev) =>
      prev.map((v) =>
        v.id === volunteerId
          ? {
              ...v,
              taskStatus,
              available: taskStatus === 'Standby' || taskStatus === 'Completed',
            }
          : v
      )
    );
    addToast({
      type: 'info',
      title: 'Volunteer Status Updated',
      message: `Task status set to ${taskStatus}.`,
    });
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
