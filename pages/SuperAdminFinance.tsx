

import React, { useMemo } from 'react';
import { Card, Button, Badge } from '../components/Shared';
import { useData } from '../contexts';
import { formatCurrency } from '../utils';
import { DollarSign, Building, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { Clinic, SubscriptionStatus, planDetails } from '../types';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <Card>
        <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 text-primary rounded-lg">
                {icon}
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-800">{value}</p>
                <p className="text-sm text-gray-500">{title}</p>
            </div>
        </div>
    </Card>
);

const SuperAdminFinance: React.FC = () => {
    const { clinics, clinicPayments, markClinicAsPaid } = useData();

    const stats = useMemo(() => {
        const activeClinics = clinics.filter(c => c.subscription.status === 'active' && c.subscription.plan !== 'bepul');
        const mrr = activeClinics.reduce((sum, clinic) => sum + planDetails[clinic.subscription.plan].price, 0);
        const overdueClinics = clinics.filter(c => c.subscription.status === 'overdue');
        const trialClinics = clinics.filter(c => c.subscription.status === 'trial');
        
        return {
            mrr,
            activeClinics: activeClinics.length,
            overdueClinics,
            trialClinics: trialClinics.length
        };
    }, [clinics]);

    const handleMarkAsPaid = async (clinic: Clinic) => {
        try {
            await markClinicAsPaid(clinic.id);
            console.log(`${clinic.name} uchun to'lov qabul qilindi`);
        } catch (error) {
            console.error(error instanceof Error ? error.message : "Xatolik yuz berdi", error);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                <DollarSign /> Platforma Moliyasi
            </h1>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Oylik Daromad (MRR)" value={formatCurrency(stats.mrr)} icon={<DollarSign size={24}/>} />
                <StatCard title="Faol Klinikalar" value={stats.activeClinics} icon={<Building size={24}/>} />
                <StatCard title="To'lov muddati o'tgan" value={stats.overdueClinics.length} icon={<AlertTriangle size={24}/>} />
                <StatCard title="Sinovdagi klinikalar" value={stats.trialClinics} icon={<Clock size={24}/>} />
            </div>

            {stats.overdueClinics.length > 0 && (
                <Card title="To'lov muddati o'tgan klinikalar">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">Klinika Nomi</th>
                                    <th className="px-6 py-3">Tarif</th>
                                    <th className="px-6 py-3">To'lov sanasi</th>
                                    <th className="px-6 py-3">To'lov summasi</th>
                                    <th className="px-6 py-3">Amal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.overdueClinics.map(clinic => {
                                    const plan = planDetails[clinic.subscription.plan];
                                    return (
                                        <tr key={clinic.id} className="bg-yellow-50 border-b hover:bg-yellow-100">
                                            <td className="px-6 py-4 font-medium text-gray-900">{clinic.name}</td>
                                            <td className="px-6 py-4">{plan.name}</td>
                                            <td className="px-6 py-4">{new Date(clinic.subscription.nextPaymentDate).toLocaleDateString('uz-UZ')}</td>
                                            <td className="px-6 py-4 font-semibold text-red-600">{formatCurrency(plan.price)}</td>
                                            <td className="px-6 py-4">
                                                <Button size="sm" onClick={() => handleMarkAsPaid(clinic)}>
                                                    <CheckCircle size={16} className="mr-2"/>
                                                    To'landi
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}

             <Card title="Oxirgi to'lovlar">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-6 py-3">Klinika Nomi</th>
                                <th className="px-6 py-3">Sana</th>
                                <th className="px-6 py-3">Summa</th>
                                <th className="px-6 py-3">Tarif</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clinicPayments.slice(0, 10).map(payment => (
                                <tr key={payment.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{payment.clinicName}</td>
                                    <td className="px-6 py-4">{new Date(payment.paymentDate).toLocaleDateString('uz-UZ')}</td>
                                    <td className="px-6 py-4 font-semibold text-green-600">{formatCurrency(payment.amount)}</td>
                                    <td className="px-6 py-4">{planDetails[payment.plan].name}</td>
                                </tr>
                            ))}
                             {clinicPayments.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-gray-500">Hali to'lovlar mavjud emas.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

        </div>
    );
};

export default SuperAdminFinance;