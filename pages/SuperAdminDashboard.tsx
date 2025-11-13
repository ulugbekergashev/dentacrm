

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Button, Badge, Modal, Input } from '../components/Shared';
import { useData } from '../contexts';
import { Plus, Building, LoaderCircle } from 'lucide-react';
import { Clinic, SubscriptionStatus, SubscriptionPlan, planDetails } from '../types';

const AddClinicModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const { addClinic } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', plan: 'bepul' as SubscriptionPlan });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await addClinic({ name: formData.name, plan: formData.plan });
            console.log("Yangi klinika va uning xodimlari yaratildi");
            onClose();
        } catch (error) {
            console.error("Xatolik yuz berdi", error);
        } finally {
            setFormData({ name: '', plan: 'bepul' });
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi klinika qo'shish">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Klinika nomi"
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({...prev, name: e.target.value }))}
                    required
                    autoFocus
                />
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tarif rejasi</label>
                    <select
                        name="plan"
                        value={formData.plan}
                        onChange={(e) => setFormData(prev => ({ ...prev, plan: e.target.value as SubscriptionPlan }))}
                        className="w-full p-2 border border-gray-300 rounded-md"
                    >
                        {Object.entries(planDetails).map(([key, value]) => (
                            <option key={key} value={key}>{value.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle className="animate-spin mr-2" size={18}/>}
                        Qo'shish
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

const statusMap: Record<SubscriptionStatus, { text: string; color: 'green' | 'yellow' | 'red' | 'blue' }> = {
    active: { text: 'Faol', color: 'green' },
    trial: { text: 'Sinov', color: 'blue' },
    overdue: { text: "Muddati o'tgan", color: 'yellow' },
    suspended: { text: "To'xtatilgan", color: 'red' },
};

const SuperAdminDashboard: React.FC = () => {
    const { clinics, doctors, patients } = useData();
    const [isModalOpen, setModalOpen] = useState(false);

    const getClinicStats = (clinicId: string) => {
        return {
            patients: patients.filter(p => p.clinicId === clinicId).length,
            doctors: doctors.filter(d => d.clinicId === clinicId).length,
        };
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <Building /> Platforma Boshqaruvi
                </h1>
                <Button onClick={() => setModalOpen(true)}>
                    <Plus size={20} className="mr-2" /> Yangi klinika
                </Button>
            </div>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-6 py-3">Klinika Nomi</th>
                                <th className="px-6 py-3">To'lov Holati</th>
                                <th className="px-6 py-3">Tarif Rejasi</th>
                                <th className="px-6 py-3">Keyingi to'lov</th>
                                <th className="px-6 py-3">Bemorlar</th>
                                <th className="px-6 py-3">Shifokorlar</th>
                                <th className="px-6 py-3">Boshqaruv</th>
                            </tr>
                        </thead>
                        <tbody>
                            {clinics.map(clinic => {
                                const stats = getClinicStats(clinic.id);
                                const subStatus = statusMap[clinic.subscription.status];
                                return (
                                <tr key={clinic.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">{clinic.name}</td>
                                    <td className="px-6 py-4">
                                        <Badge color={subStatus.color}>
                                            {subStatus.text}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 font-medium">{planDetails[clinic.subscription.plan].name}</td>
                                    <td className="px-6 py-4">{new Date(clinic.subscription.nextPaymentDate).toLocaleDateString('uz-UZ')}</td>
                                    <td className="px-6 py-4">{stats.patients}</td>
                                    <td className="px-6 py-4">{stats.doctors}</td>
                                    <td className="px-6 py-4">
                                        <Link 
                                            to={`/superadmin/clinic/${clinic.id}`}
                                            className="font-semibold text-primary hover:underline"
                                        >
                                            Boshqarish
                                        </Link>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </Card>

            <AddClinicModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
        </div>
    );
};

export default SuperAdminDashboard;