export type UserRole = 'admin' | 'doctor' | 'superadmin';

export interface User {
  id: string;
  username: string; // Login for user
  fullName: string;
  role: UserRole;
  phone: string;
  avatar: string;
  clinicId?: string; // For non-superadmin users
  password?: string; // Added for management purposes
}

export type ToothStatus = 'healthy' | 'caries' | 'filling' | 'crown' | 'missing' | 'treating';

export interface ToothData {
    status: ToothStatus;
    note?: string;
}

export interface Patient {
  id: string;
  clinicId: string;
  fullName: string;
  birthDate: string;
  phone: string;
  secondaryPhone?: string;
  address: string;
  allergies?: string;
  diseases?: string;
  medications?: string;

  notes?: string;
  dentalChart: { [key: string]: ToothData };
  createdAt: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type AppointmentType = 'Ko\'rik' | 'Davolash' | 'Tozalash' | 'Protez' | 'Jarrohlik' | 'Boshqa';

export interface Appointment {
  id: string;
  clinicId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  duration: number; // in minutes
  type: AppointmentType;
  status: AppointmentStatus;
  notes?: string;
  confirmedByAdmin?: boolean;
}

export type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface Treatment {
  id: string;
  clinicId: string;
  patientId: string;
  appointmentId: string;
  doctorId: string;
  date: string;
  description: string;
  teeth: string[];
  amount: number;
  paid: number;
  paymentMethod: PaymentMethod;
}

export interface Doctor {
  id: string;
  userId: string; // Link to User account
  clinicId: string;
  fullName: string;
  specialty: string;
  phone: string;
  workDays: string[];
  workHours: string;
  status: 'active' | 'inactive';
}

export interface ClinicService {
    id: string;
    name: string;
    price: number;
    duration: number; // in minutes
}

export interface ClinicInfo {
    name: string;
    address: string;
    phone: string;
    workHours: {
        start: string;
        end: string;
    };
    logo: string;
}

export type SubscriptionStatus = 'active' | 'overdue' | 'suspended' | 'trial';
export type SubscriptionPlan = 'bepul' | 'standart' | 'premium' | 'korporativ';

export const planDetails: Record<SubscriptionPlan, { name: string; maxDoctors: number; trialDays?: number; price: number; }> = {
    bepul: { name: 'Bepul (Sinov)', maxDoctors: 3, trialDays: 14, price: 0 },
    standart: { name: 'Standart', maxDoctors: 3, price: 300000 },
    premium: { name: 'Premium', maxDoctors: 10, price: 800000 },
    korporativ: { name: 'Korporativ', maxDoctors: 1000, price: 2000000 },
};

export interface Clinic {
    id: string;
    name: string;
    status: 'active' | 'suspended'; // Legacy status, might deprecate
    createdAt: string;
    subscription: {
        status: SubscriptionStatus;
        plan: SubscriptionPlan;
        nextPaymentDate: string;
    };
}

export interface ClinicPayment {
    id: string;
    clinicId: string;
    clinicName: string;
    amount: number;
    paymentDate: string;
    plan: SubscriptionPlan;
    status: 'paid';
}

export interface SubscriptionEvent {
  id: string;
  clinicId: string;
  date: string;
  description: string;
}

export interface MessageTemplate {
  id: string;
  title: string;
  category: 'Eslatma' | 'To\'lov' | 'Tabrik' | 'Aksiya';
  content: string;
}