import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Patient, Appointment, Doctor, Treatment, ClinicInfo, ClinicService, UserRole, Clinic, SubscriptionPlan, planDetails, ClinicPayment, SubscriptionEvent, MessageTemplate } from './types';
import { api } from './api';

// --- Auth Context ---
interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => Promise<User>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
  authError: string | null;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for a user session in our mock API (which checks localStorage)
    const checkUserSession = async () => {
        setIsLoading(true);
        try {
            const sessionUser = api.restoreSession();
            setUser(sessionUser);
        } catch (error) {
            console.error("Foydalanuvchi sessiyasini tiklashda xatolik:", error);
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    checkUserSession();
  }, []);

  const login = async (username: string, pass: string) => {
    setAuthError(null);
    setIsLoading(true);
    try {
      const { user: loggedInUser } = await api.login(username, pass);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Noma'lum xatolik";
      setAuthError(message);
      throw error;
    } finally {
        setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    await api.logout();
    setUser(null);
    setIsLoading(false);
  };

  const value = {
      user,
      login,
      logout,
      isAuthenticated: !!user,
      authError,
      isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

// --- Data Context ---
interface DataContextType {
    // Data states
    patients: Patient[];
    appointments: Appointment[];
    doctors: Doctor[];
    treatments: Treatment[];
    clinicInfo: ClinicInfo | null;
    services: ClinicService[];
    messageTemplates: MessageTemplate[];
    
    // SuperAdmin states
    clinics: Clinic[];
    users: User[];
    clinicPayments: ClinicPayment[];
    subscriptionHistory: SubscriptionEvent[];

    // Derived states
    currentClinic: Clinic | null;
    currentClinicUsers: User[]; // Users in a specific clinic (for SuperAdmin view)

    // Data fetching and manipulation
    getPatientById: (id: string) => Patient | undefined;
    getPatientDebt: (patientId: string) => number;
    addPatient: (patient: Omit<Patient, 'id' | 'createdAt' | 'dentalChart' | 'clinicId'>) => Promise<void>;
    updatePatient: (patient: Patient) => Promise<void>;
    updatePatientDentalChart: (patientId: string, dentalChart: Patient['dentalChart']) => Promise<void>;
    addAppointment: (appointmentData: Omit<Appointment, 'id' | 'clinicId'>) => Promise<void>;
    updateAppointment: (appointment: Appointment) => Promise<void>;
    addTreatment: (treatmentData: Omit<Treatment, 'id' | 'clinicId'>) => Promise<void>;
    updateClinicInfo: (clinicInfo: ClinicInfo) => Promise<void>;
    addService: (serviceData: Omit<ClinicService, 'id'>) => Promise<void>;
    addMessageTemplate: (templateData: Omit<MessageTemplate, 'id'>) => Promise<void>;
    updateMessageTemplate: (templateData: MessageTemplate) => Promise<void>;
    addUser: (userData: any) => Promise<void>; // Simplified for now
    updateUser: (userData: any) => Promise<void>; // Simplified for now
    addClinic: (clinicData: { name: string, plan: SubscriptionPlan }) => Promise<void>;
    updateClinicSubscription: (clinicId: string, data: { status?: string, plan?: string }) => Promise<void>;
    markClinicAsPaid: (clinicId: string) => Promise<void>;
    getUsersByClinicId: (clinicId: string) => Promise<void>;

    // Control states
    isLoading: boolean;
    error: string | null;
    reloadData: () => void;
}


const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user } = useAuth();
    
    const [patients, setPatients] = useState<Patient[]>([]);
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [treatments, setTreatments] = useState<Treatment[]>([]);
    const [clinicInfo, setClinicInfo] = useState<ClinicInfo | null>(null);
    const [services, setServices] = useState<ClinicService[]>([]);
    const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>([]);
    
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [clinicPayments, setClinicPayments] = useState<ClinicPayment[]>([]);
    const [subscriptionHistory, setSubscriptionHistory] = useState<SubscriptionEvent[]>([]);
    
    const [currentClinic, setCurrentClinic] = useState<Clinic | null>(null);
    const [currentClinicUsers, setCurrentClinicUsers] = useState<User[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        if (!user) {
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        try {
            const data = await api.getData();
            if (user.role === 'superadmin') {
                setClinics(data.clinics || []);
                setPatients(data.patients || []);
                setDoctors(data.doctors || []);
                setUsers(data.users || []);
                setClinicPayments(data.clinicPayments || []);
                setSubscriptionHistory(data.subscriptionHistory || []);
            } else {
                setPatients(data.patients || []);
                setAppointments(data.appointments || []);
                setDoctors(data.doctors || []);
                setTreatments(data.treatments || []);
                setClinicInfo(data.clinicInfo || null);
                setServices(data.services || []);
                setMessageTemplates(data.messageTemplates || []);
                setUsers(data.users || []); // Users in the same clinic
                setCurrentClinic(data.clinic);
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Ma'lumotlarni yuklashda xatolik");
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (user) {
            loadData();
        } else {
            setPatients([]); setAppointments([]); setDoctors([]); setTreatments([]);
            setClinicInfo(null); setServices([]); setMessageTemplates([]);
            setClinics([]); setCurrentClinicUsers([]); setUsers([]); setCurrentClinic(null);
            setClinicPayments([]); setSubscriptionHistory([]);
            setIsLoading(false);
        }
    }, [user, loadData]);

    // --- Data Manipulation Functions ---

    const getPatientById = useCallback((id: string) => patients.find(p => p.id === id), [patients]);
    
    const getPatientDebt = useCallback((patientId: string) => {
        const patientTreatments = treatments.filter(t => t.patientId === patientId);
        const totalAmount = patientTreatments.reduce((sum, t) => sum + t.amount, 0);
        const totalPaid = patientTreatments.reduce((sum, t) => sum + t.paid, 0);
        return totalAmount - totalPaid;
    }, [treatments]);
    
    const addPatient = async (patientData: Omit<Patient, 'id' | 'createdAt' | 'dentalChart'| 'clinicId'>) => {
        await api.addPatient(patientData);
        await loadData();
    };

    const updatePatient = async (patientData: Patient) => {
        await api.updatePatient(patientData);
        await loadData();
    };
    
    const updatePatientDentalChart = async (patientId: string, dentalChart: Patient['dentalChart']) => {
        await api.updatePatientDentalChart(patientId, dentalChart);
        await loadData();
    };

    const addAppointment = async (appointmentData: Omit<Appointment, 'id' | 'clinicId'>) => {
        await api.addAppointment(appointmentData);
        await loadData();
    };
    
    const updateAppointment = async (appointmentData: Appointment) => {
        await api.updateAppointment(appointmentData);
        await loadData();
    };
    
    const addTreatment = async (treatmentData: Omit<Treatment, 'id' | 'clinicId'>) => {
        await api.addTreatment(treatmentData);
        await loadData(); 
    };

    const updateClinicInfo = async (clinicInfoData: ClinicInfo) => {
        await api.updateClinicInfo(clinicInfoData);
        await loadData();
    };

    const addService = async (serviceData: Omit<ClinicService, 'id'>) => {
        await api.addService(serviceData);
        await loadData();
    };
    
    const addMessageTemplate = async (templateData: Omit<MessageTemplate, 'id'>) => {
        await api.addMessageTemplate(templateData);
        await loadData();
    };
    
    const updateMessageTemplate = async (templateData: MessageTemplate) => {
        await api.updateMessageTemplate(templateData);
        await loadData();
    };

    const addUser = async (userData: any) => {
        await api.addUser(userData);
        await loadData();
    };
    
    const updateUser = async (userData: any) => {
        await api.updateUser(userData);
        await loadData();
    };

    const addClinic = async (clinicData: { name: string, plan: SubscriptionPlan }) => {
        await api.addClinic(clinicData);
        await loadData(); 
    };
    
    const updateClinicSubscription = async (clinicId: string, data: { status?: string, plan?: string }) => {
        await api.updateClinicSubscription(clinicId, data);
        await loadData();
    };
    
    const markClinicAsPaid = async (clinicId: string) => {
        await api.markClinicAsPaid(clinicId);
        await loadData();
    };

    const getUsersByClinicId = async (clinicId: string) => {
        const clinicUsers = await api.getUsersByClinicId(clinicId);
        setCurrentClinicUsers(clinicUsers);
    };

    return (
        <DataContext.Provider value={{ 
            patients, appointments, doctors, treatments, clinicInfo, services, clinics, users, currentClinicUsers, currentClinic, clinicPayments, subscriptionHistory, messageTemplates,
            getPatientById, getPatientDebt, addPatient, updatePatient, updatePatientDentalChart, addAppointment, updateAppointment, addTreatment, updateClinicInfo, addService,
            addUser, updateUser, addClinic, updateClinicSubscription, markClinicAsPaid, getUsersByClinicId, addMessageTemplate, updateMessageTemplate,
            isLoading, error, reloadData: loadData
        }}>
            {children}
        </DataContext.Provider>
    );
};

export const useData = () => {
    const context = useContext(DataContext);
    if (context === undefined) throw new Error('useData must be used within a DataProvider');
    return context;
};