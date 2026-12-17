export type EmergencyCategory =
  | 'Medical Emergency'
  | 'Blood Request'
  | 'Road Accident'
  | 'Fire & Rescue'
  | 'Disaster & Evacuation'
  | 'Ambulance Dispatch';

export type EmergencyPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type RequestStatus =
  | 'Submitted'
  | 'Reviewed'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved';

export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export interface TimelineEntry {
  status: RequestStatus;
  timestamp: string;
  note: string;
}

export interface EmergencyRequest {
  id: string;
  requesterName: string;
  contact: string;
  category: EmergencyCategory;
  bloodGroup: BloodGroup | 'Not Applicable';
  location: string;
  lat: number;
  lng: number;
  description: string;
  priority: EmergencyPriority;
  aiSuggestedCategory?: EmergencyCategory;
  aiSuggestedPriority?: EmergencyPriority;
  aiSummary?: string;
  aiSource?: 'gemini-ai' | 'rule-based-fallback';
  status: RequestStatus;
  assignedHospital?: string;
  assignedAmbulance?: string;
  assignedVolunteer?: string;
  attachmentPreview?: string;
  attachmentName?: string;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEntry[];
}

export interface BloodDonor {
  id: string;
  name: string;
  bloodGroup: BloodGroup;
  location: string;
  lat: number;
  lng: number;
  available: boolean;
  contactPhone: string;
  lastDonated: string;
  bloodBankVerificationNote: string;
}

export interface Hospital {
  id: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  availableBeds: number;
  totalBeds: number;
  icuAvailable: number;
  icuTotal: number;
  facilities: string[];
  availabilityStatus: 'Available' | 'Limited' | 'Full';
  phone: string;
  lastUpdated: string;
}

export interface LiveHospital {
  id: string;
  name: string;
  address: string;
  city?: string;
  state?: string;
  lat: number;
  lng: number;
  distanceKm: number;
  phone?: string;
  emergencyCapable?: string;
  facilities?: string[];
  website?: string;
  source: 'OpenStreetMap Live' | 'Regional Hospital Directory';
}

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface ActiveRoute {
  destinationId: string;
  destinationName: string;
  destinationAddress: string;
  destinationPhone?: string;
  destinationLat: number;
  destinationLng: number;
  distanceKm: number;
  durationMinutes: number;
  coordinates: [number, number][];
  steps: RouteStep[];
  isFallbackLine?: boolean;
}

export interface Ambulance {
  id: string;
  unitCode: string;
  type: 'ALS (Advanced Life Support)' | 'BLS (Basic Life Support)' | 'Trauma Rescue';
  location: string;
  lat: number;
  lng: number;
  status: 'Available' | 'Dispatched' | 'Maintenance';
  etaMinutes?: number;
  crewLead: string;
}

export type VolunteerTaskStatus =
  | 'Standby'
  | 'Assigned'
  | 'En Route'
  | 'On Site'
  | 'Completed';

export interface Volunteer {
  id: string;
  name: string;
  skills: string[];
  location: string;
  lat: number;
  lng: number;
  available: boolean;
  phone: string;
  assignedRequestId?: string;
  taskStatus: VolunteerTaskStatus;
  avatarPreview?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message: string;
}
