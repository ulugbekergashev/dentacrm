import { ToothStatus, AppointmentStatus } from './types';

// Helper Functions
export const calculateAge = (birthDate: string): number => {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', minimumFractionDigits: 0 }).format(amount);
};

export const getInitials = (name: string = ''): string => {
    return name
        .split(' ')
        .map(n => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export const toothStatusInfo: { [key in ToothStatus]: { color: string, label: string, symbol?: string, iconColor?: string } } = {
  healthy: { color: 'bg-gray-200', label: 'Sog\'lom', iconColor: 'text-white' },
  caries: { color: 'bg-red-400', label: 'Karies', iconColor: 'text-red-100' },
  filling: { color: 'bg-blue-400', label: 'Plomba', iconColor: 'text-blue-100' },
  crown: { color: 'bg-yellow-400', label: 'Toj', iconColor: 'text-yellow-100' },
  missing: { color: 'bg-slate-600 text-white', label: 'Yo\'q', symbol: 'X' },
  treating: { color: 'bg-purple-400', label: 'Davolashda', iconColor: 'text-purple-100' },
};

export const appointmentStatusColors: { [key in AppointmentStatus]: { bg: string, text: string, name: string, badgeColor: 'yellow' | 'blue' | 'green' | 'red' } } = {
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', name: 'Kutilmoqda', badgeColor: 'yellow' },
    confirmed: { bg: 'bg-blue-100', text: 'text-blue-800', name: 'Tasdiqlandi', badgeColor: 'blue' },
    completed: { bg: 'bg-green-100', text: 'text-green-800', name: 'Tashrif qildi', badgeColor: 'green' },
    cancelled: { bg: 'bg-red-100', text: 'text-red-800', name: 'Kelmadi', badgeColor: 'red' },
};