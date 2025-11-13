import React, { useState, useMemo } from 'react';
import { Card, Badge } from '../components/Shared';
import { Calendar, UserPlus, DollarSign, AlertCircle } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Tooltip, Legend, XAxis, YAxis, CartesianGrid } from 'recharts';
import { useData, useAuth } from '../contexts';
import { formatCurrency, appointmentStatusColors } from '../utils';
import { AppointmentStatus } from '../types';

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode; color: string; }> = ({ title, value, icon, color }) => (
    <div className={`rounded-xl p-6 text-white ${color} shadow-lg`}>
        <div className="flex justify-between items-start">
            <div>
                <p className="text-4xl font-bold">{value}</p>
                <p className="text-sm opacity-80 mt-1">{title}</p>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
                {icon}
            </div>
        </div>
    </div>
);

const IntervalPicker: React.FC<{
  interval: 'week' | 'month' | 'year';
  setInterval: (interval: 'week' | 'month' | 'year') => void;
}> = ({ interval, setInterval }) => {
  const intervals = [
    { key: 'week', label: 'Hafta' },
    { key: 'month', label: 'Oy' },
    { key: 'year', label: 'Yil' },
  ] as const;

  return (
    <div className="flex bg-gray-200 rounded-lg p-1">
      {intervals.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => setInterval(key)}
          className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors duration-200 ${
            interval === key
              ? 'bg-white text-primary shadow'
              : 'text-gray-600 hover:bg-white/50'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
};

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const { appointments, patients, treatments, getPatientDebt, doctors } = useData();
    const [interval, setInterval] = useState<'week' | 'month' | 'year'>('month');
    
    const currentDoctor = useMemo(() => {
        if (user?.role === 'doctor') {
            return doctors.find(d => d.userId === user.id);
        }
        return null;
    }, [user, doctors]);

    const filteredAppointments = useMemo(() => 
        currentDoctor 
            ? appointments.filter(a => a.doctorId === currentDoctor.id) 
            : appointments,
        [appointments, currentDoctor]
    );

    const filteredTreatments = useMemo(() => 
        currentDoctor 
            ? treatments.filter(t => t.doctorId === currentDoctor.id)
            : treatments,
        [treatments, currentDoctor]
    );
    
    const doctorPatientIds = useMemo(() => {
        if (!currentDoctor) return null;
        return new Set(filteredAppointments.map(a => a.patientId));
    }, [currentDoctor, filteredAppointments]);

    const filteredPatients = useMemo(() => 
        doctorPatientIds ? patients.filter(p => doctorPatientIds.has(p.id)) : patients,
        [patients, doctorPatientIds]
    );

    // Filter data based on interval
    const filteredData = useMemo(() => {
        const now = new Date();
        const getStartDate = () => {
            const startDate = new Date();
            startDate.setHours(0, 0, 0, 0);
            if (interval === 'week') startDate.setDate(now.getDate() - 6);
            if (interval === 'month') startDate.setDate(now.getDate() - 29);
            if (interval === 'year') startDate.setFullYear(now.getFullYear() - 1);
            return startDate;
        };
        const startDate = getStartDate();
        
        return {
            appointments: filteredAppointments.filter(a => new Date(a.date) >= startDate),
            patients: filteredPatients.filter(p => new Date(p.createdAt) >= startDate),
            treatments: filteredTreatments.filter(t => new Date(t.date) >= startDate),
        };
    }, [interval, filteredAppointments, filteredPatients, filteredTreatments]);

    // Dashboard Stats
    const today = new Date().toISOString().split('T')[0];
    const todaysAppointments = filteredAppointments.filter(a => a.date === today);
    const totalDebt = filteredPatients.reduce((sum, p) => sum + getPatientDebt(p.id), 0);
    const todaysRevenue = filteredTreatments
        .filter(t => t.date === today)
        .reduce((sum, t) => sum + t.paid, 0);

    const stats = {
      todaysAppointments: todaysAppointments.length,
      newPatients: filteredData.patients.length,
      todaysRevenue: formatCurrency(todaysRevenue),
      totalDebt: formatCurrency(totalDebt),
    };

    // Chart Data
    const appointmentStatusData = Object.entries(
        filteredData.appointments.reduce((acc, app) => {
            acc[app.status] = (acc[app.status] || 0) + 1;
            return acc;
        }, {} as Record<AppointmentStatus, number>)
    ).map(([name, value]) => ({ name: appointmentStatusColors[name as AppointmentStatus]?.name || name, value }));

    const COLORS = ['#FBBF24', '#60A5FA', '#34D399', '#F87171']; // Pending, Confirmed, Completed, Cancelled
    
    const revenueData = useMemo(() => {
        const data: { [key: string]: number } = {};
        const sortedTreatments = [...filteredData.treatments].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
        sortedTreatments.forEach(t => {
            const dateKey = new Date(t.date).toISOString().split('T')[0];
            data[dateKey] = (data[dateKey] || 0) + t.paid;
        });
    
        return Object.entries(data).map(([dateKey, revenue]) => {
             const date = new Date(dateKey);
             return { name: date.toLocaleDateString('uz-UZ', { day: '2-digit', month: 'short' }), revenue };
        });
    }, [filteredData.treatments]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Assalomu alaykum, {user?.fullName}!</h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Bugungi uchrashuvlar" value={String(stats.todaysAppointments)} icon={<Calendar size={24}/>} color="bg-blue-500" />
                <StatCard title="Yangi bemorlar (oylik)" value={String(filteredData.patients.length)} icon={<UserPlus size={24}/>} color="bg-green-500" />
                <StatCard title="Bugungi tushum" value={stats.todaysRevenue} icon={<DollarSign size={24}/>} color="bg-indigo-500" />
                <StatCard title="Umumiy qarzdorlik" value={stats.totalDebt} icon={<AlertCircle size={24}/>} color="bg-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <Card>
                    <div className="flex justify-between items-center mb-4">
                       <h3 className="text-lg font-semibold text-gray-900">Tushumlar dinamikasi</h3>
                       <IntervalPicker interval={interval} setInterval={setInterval} />
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <AreaChart data={revenueData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis tickFormatter={(value) => new Intl.NumberFormat('uz-UZ').format(value as number)} />
                            <Tooltip formatter={(value) => formatCurrency(value as number)} />
                            <Area type="monotone" dataKey="revenue" stroke="#2563EB" fill="#BFDBFE" />
                        </AreaChart>
                    </ResponsiveContainer>
                </Card>

                <Card>
                    <div className="flex justify-between items-center mb-4">
                       <h3 className="text-lg font-semibold text-gray-900">Uchrashuvlar holati</h3>
                       <IntervalPicker interval={interval} setInterval={setInterval} />
                    </div>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie data={appointmentStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                                {appointmentStatusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Card>
            </div>

            <div className="grid grid-cols-1">
                 <Card title="Bugungi uchrashuvlar">
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {todaysAppointments.length > 0 ? (
                            todaysAppointments.map(appointment => (
                                <div key={appointment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-semibold text-gray-800">{appointment.patientName}</p>
                                        <p className="text-sm text-gray-500">{appointment.time} - {appointment.type}</p>
                                    </div>
                                    <Badge color={appointmentStatusColors[appointment.status]?.badgeColor}>
                                        {appointmentStatusColors[appointment.status]?.name}
                                    </Badge>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 text-center py-10">Bugunga uchrashuvlar mavjud emas.</p>
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;