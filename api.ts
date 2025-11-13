import {
    User, Patient, Appointment, Treatment, ClinicInfo, ClinicService, Clinic, SubscriptionPlan,
    MessageTemplate, ClinicPayment, SubscriptionEvent
} from './types';

const API_BASE_URL = 'http://localhost:3001/api';

let token: string | null = localStorage.getItem('dentacrm_token');

const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || 'Serverda xatolik yuz berdi');
    }
    
    if (response.status === 204) { // No Content
        return null;
    }

    return response.json();
};


export const api = {
    // --- AUTH ---
    login: async (username: string, pass: string): Promise<{ user: User }> => {
        const response = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password: pass }),
        });
        if (response.token) {
            token = response.token;
            localStorage.setItem('dentacrm_token', token!);
        }
        return { user: response.user };
    },

    logout: async (): Promise<void> => {
        token = null;
        localStorage.removeItem('dentacrm_token');
        // No need to call server, just clear client-side token
        return Promise.resolve();
    },

    restoreSession: (): User | null => {
        // This is now handled by the initial data fetch and token presence.
        // The AuthProvider will check if a token exists and then try to fetch data.
        // If the token is invalid, the fetch will fail and the user will be logged out.
        // We just need to load the token from storage.
        const storedToken = localStorage.getItem('dentacrm_token');
        if (storedToken) {
            token = storedToken;
        } else {
            token = null;
        }
        // The user object will be fetched by getData if the token is valid.
        // We can't synchronously return the user object anymore.
        // For now, we return null, and AuthProvider logic will handle fetching data.
        return null;
    },
    
    // --- DATA FETCHING ---
    getData: async (): Promise<any> => {
        // This single endpoint will return data based on the user's role (determined by the token)
        return apiFetch('/data');
    },

    getUsersByClinicId: async (clinicId: string): Promise<User[]> => {
        return apiFetch(`/data/clinic-users/${clinicId}`);
    },

    // --- DATA MUTATIONS ---
    addPatient: async (patientData: Omit<Patient, 'id' | 'createdAt' | 'dentalChart' | 'clinicId'>): Promise<void> => {
        return apiFetch('/patients', { method: 'POST', body: JSON.stringify(patientData) });
    },

    updatePatient: async (patient: Patient): Promise<void> => {
        return apiFetch(`/patients/${patient.id}`, { method: 'PUT', body: JSON.stringify(patient) });
    },

    updatePatientDentalChart: async (patientId: string, dentalChart: Patient['dentalChart']): Promise<void> => {
        return apiFetch(`/patients/${patientId}/dental-chart`, { method: 'PUT', body: JSON.stringify({ dentalChart }) });
    },

    addAppointment: async (appointmentData: Omit<Appointment, 'id' | 'clinicId'>): Promise<void> => {
        return apiFetch('/appointments', { method: 'POST', body: JSON.stringify(appointmentData) });
    },

    updateAppointment: async (appointment: Appointment): Promise<void> => {
        return apiFetch(`/appointments/${appointment.id}`, { method: 'PUT', body: JSON.stringify(appointment) });
    },

    addTreatment: async (treatmentData: Omit<Treatment, 'id' | 'clinicId'>): Promise<void> => {
        return apiFetch('/treatments', { method: 'POST', body: JSON.stringify(treatmentData) });
    },

    updateClinicInfo: async (clinicInfoData: ClinicInfo): Promise<void> => {
        // FIX: Changed PUT to 'PUT' to be a string literal.
        return apiFetch('/clinic-info', { method: 'PUT', body: JSON.stringify(clinicInfoData) });
    },

    addService: async (serviceData: Omit<ClinicService, 'id'>): Promise<void> => {
        return apiFetch('/services', { method: 'POST', body: JSON.stringify(serviceData) });
    },
    
    addMessageTemplate: async (templateData: Omit<MessageTemplate, 'id'>): Promise<void> => {
        return apiFetch('/message-templates', { method: 'POST', body: JSON.stringify(templateData) });
    },

    updateMessageTemplate: async (template: MessageTemplate): Promise<void> => {
        return apiFetch(`/message-templates/${template.id}`, { method: 'PUT', body: JSON.stringify(template) });
    },

    // --- SUPERADMIN ---
    addUser: async (userData: any): Promise<void> => {
        return apiFetch('/users', { method: 'POST', body: JSON.stringify(userData) });
    },
    
    updateUser: async (userData: any): Promise<void> => {
        return apiFetch(`/users/${userData.id}`, { method: 'PUT', body: JSON.stringify(userData) });
    },

    addClinic: async (clinicData: { name: string, plan: SubscriptionPlan }): Promise<void> => {
        return apiFetch('/clinics', { method: 'POST', body: JSON.stringify(clinicData) });
    },
    
    updateClinicSubscription: async (clinicId: string, subData: { status?: string, plan?: string }): Promise<void> => {
        return apiFetch(`/clinics/${clinicId}/subscription`, { method: 'PUT', body: JSON.stringify(subData) });
    },
    
    markClinicAsPaid: async (clinicId: string): Promise<void> => {
        return apiFetch(`/clinics/${clinicId}/mark-paid`, { method: 'POST' });
    },
};