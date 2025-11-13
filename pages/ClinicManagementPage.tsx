

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts';
import { Card, Button, Modal, Input, Badge } from '../components/Shared';
import { ArrowLeft, Plus, Users, LoaderCircle, Building, Edit, KeyRound, AlertTriangle, Save, Clock } from 'lucide-react';
import { User, UserRole, SubscriptionStatus, planDetails, SubscriptionPlan } from '../types';

const UserFormModal: React.FC<{
    isOpen: boolean,
    onClose: () => void,
    clinicId: string,
    userToEdit?: User | null
}> = ({ isOpen, onClose, clinicId, userToEdit }) => {
    const { addUser, updateUser } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const getInitialState = () => ({
        fullName: userToEdit?.fullName || '',
        username: userToEdit?.username || '',
        password: '', // Always empty for new password entry
        role: userToEdit?.role || 'doctor' as UserRole,
        phone: userToEdit?.phone || '+998',
    });
    
    const [formData, setFormData] = useState(getInitialState());

    useEffect(() => {
        if(isOpen) {
            setFormData(getInitialState());
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, userToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (userToEdit && formData.password && formData.password.length > 0 && formData.password.length < 6) {
             console.warn("Yangi parol kamida 6 belgidan iborat bo'lishi kerak");
             return;
        }
        if (!userToEdit && formData.password.length < 6) {
             console.warn("Parol kamida 6 belgidan iborat bo'lishi kerak");
             return;
        }

        setIsSubmitting(true);
        try {
            if (userToEdit) {
                const dataToUpdate: Partial<User> & { password?: string } = { ...formData };
                if (!dataToUpdate.password || dataToUpdate.password.length === 0) {
                    delete dataToUpdate.password;
                }
                await updateUser({ ...userToEdit, ...dataToUpdate });
                console.log("Foydalanuvchi ma'lumotlari yangilandi");
            } else {
                if (!formData.password) {
                    console.warn("Yangi foydalanuvchi uchun parol kiritilishi shart");
                    setIsSubmitting(false);
                    return;
                }
                await addUser({ ...formData, clinicId });
                console.log("Yangi foydalanuvchi qo'shildi");
            }
            onClose();
        } catch (error) {
            console.error(error instanceof Error ? error.message : "Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
        <Modal isOpen={isOpen} onClose={onClose} title={userToEdit ? "Foydalanuvchini tahrirlash" : "Yangi foydalanuvchi qo'shish"} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="To'liq ism" name="fullName" value={formData.fullName} onChange={handleChange} required />
                    <Input label="Login (username)" name="username" value={formData.username} onChange={handleChange} required disabled={!!userToEdit} />
                </div>
                <Input 
                    label={userToEdit ? "Yangi parol" : "Parol"} 
                    name="password" 
                    type="password"
                    value={formData.password} 
                    onChange={handleChange} 
                    required={!userToEdit}
                    placeholder={userToEdit ? "Bo'sh qoldirsangiz o'zgarmaydi" : "Kamida 6 belgi"}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Telefon" name="phone" value={formData.phone} onChange={handleChange} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Rol</label>
                        <select name="role" value={formData.role} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md">
                            <option value="doctor">Shifokor</option>
                            <option value="admin">Administrator</option>
                        </select>
                    </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2"/>} Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
        </>
    );
};

const statusMap: Record<SubscriptionStatus, { text: string; color: 'green' | 'yellow' | 'red' | 'blue' }> = {
    active: { text: 'Faol', color: 'green' },
    trial: { text: 'Sinov', color: 'blue' },
    overdue: { text: "Muddati o'tgan", color: 'yellow' },
    suspended: { text: "To'xtatilgan", color: 'red' },
};

const ClinicManagementPage: React.FC = () => {
    const { id: clinicId } = useParams<{ id: string }>();
    const { clinics, currentClinicUsers, getUsersByClinicId, isLoading, updateClinicSubscription, subscriptionHistory } = useData();
    const [isUserModalOpen, setUserModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [confirmModal, setConfirmModal] = useState<{isOpen: boolean; status: SubscriptionStatus | null}>({isOpen: false, status: null});
    const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

    const clinic = useMemo(() => clinics.find(c => c.id === clinicId), [clinics, clinicId]);
    
    const clinicHistory = useMemo(() => 
        subscriptionHistory
            .filter(h => h.clinicId === clinicId)
            .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [subscriptionHistory, clinicId]
    );

    useEffect(() => {
        if (clinicId) {
            getUsersByClinicId(clinicId);
        }
        if (clinic) {
            setSelectedPlan(clinic.subscription.plan);
        }
    }, [clinicId, getUsersByClinicId, clinic]);

    const clinicDoctors = useMemo(() => currentClinicUsers.filter(u => u.role === 'doctor'), [currentClinicUsers]);

    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setUserModalOpen(true);
    };

    const handleAddUser = () => {
        setEditingUser(null);
        setUserModalOpen(true);
    };

    const handleChangeStatus = (status: SubscriptionStatus) => {
        if (!clinic) return;
        setConfirmModal({ isOpen: true, status: status });
    };

    const handleConfirmStatusChange = async () => {
        if (!clinic || !confirmModal.status) return;
        try {
            await updateClinicSubscription(clinic.id, { status: confirmModal.status });
            console.log("Klinika holati yangilandi");
        } catch {
            console.error("Xatolik yuz berdi");
        } finally {
            setConfirmModal({ isOpen: false, status: null });
        }
    };
    
    const handlePlanChange = async () => {
        if (!clinic || !selectedPlan || selectedPlan === clinic.subscription.plan) return;
        try {
            await updateClinicSubscription(clinic.id, { plan: selectedPlan });
            console.log("Klinika tarif rejasi yangilandi");
        } catch {
             console.error("Xatolik yuz berdi");
        }
    };

    if (isLoading && !clinic) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <LoaderCircle className="animate-spin text-primary" size={48} />
                    <p className="text-lg text-gray-600">Klinika ma'lumotlari yuklanmoqda...</p>
                </div>
            </div>
        );
    }
    
    if (!clinic || !selectedPlan) {
        return (
            <div className="text-center p-10">
                <h2 className="text-2xl font-bold text-danger">Klinika topilmadi</h2>
                <Link to="/superadmin/dashboard" className="text-primary hover:underline mt-4 inline-block">Boshqaruv paneliga qaytish</Link>
            </div>
        );
    }
    
    const roleNames: Record<UserRole, string> = {
        admin: "Administrator",
        doctor: "Shifokor",
        superadmin: "Super Admin",
    };
    
    const currentPlanDetails = planDetails[clinic.subscription.plan];

    return (
        <div className="space-y-6">
            <Link to="/superadmin/dashboard" className="flex items-center gap-2 text-primary font-semibold hover:underline">
                <ArrowLeft size={18} /> Orqaga
            </Link>

            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                    <Building /> {clinic.name}
                </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Obunani Boshqarish</h2>
                                <p className="text-sm text-gray-500">Klinikaning abonent to'lovi holati va tarif rejasini boshqaring.</p>
                            </div>
                            <div className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 border w-full md:w-auto">
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Joriy holat</p>
                                    <Badge color={statusMap[clinic.subscription.status].color}>
                                        {statusMap[clinic.subscription.status].text}
                                    </Badge>
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm text-gray-500">Joriy tarif</p>
                                    <p className="font-semibold">{currentPlanDetails.name} ({clinicDoctors.length} / {currentPlanDetails.maxDoctors})</p>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 mt-4 border-t">
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Holatni o'zgartirish:</p>
                                <div className="flex flex-wrap gap-2">
                                    <Button size="sm" variant="primary" disabled={clinic.subscription.status === 'active'} onClick={() => handleChangeStatus('active')}>
                                        Faollashtirish
                                    </Button>
                                    <Button size="sm" variant="secondary" disabled={clinic.subscription.status === 'overdue'} onClick={() => handleChangeStatus('overdue')}>
                                        Muddati o'tgan
                                    </Button>
                                    <Button size="sm" variant="danger" disabled={clinic.subscription.status === 'suspended'} onClick={() => handleChangeStatus('suspended')}>
                                        Vaqtincha to'xtatish
                                    </Button>
                                </div>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-2">Tarifni o'zgartirish:</p>
                                <div className="flex items-center gap-2">
                                    <select
                                        value={selectedPlan}
                                        onChange={(e) => setSelectedPlan(e.target.value as SubscriptionPlan)}
                                        className="p-2 border border-gray-300 rounded-md"
                                    >
                                        {Object.entries(planDetails).map(([key, value]) => (
                                            <option key={key} value={key}>{value.name}</option>
                                        ))}
                                    </select>
                                    <Button size="sm" onClick={handlePlanChange} disabled={selectedPlan === clinic.subscription.plan}>
                                        <Save size={16} className="mr-1"/> Saqlash
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </Card>
                    
                    <Card title="Klinika Xodimlari" actions={
                        <Button onClick={handleAddUser} size="sm">
                            <Plus size={16} className="mr-2" /> Yangi xodim
                        </Button>
                    }>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3">To'liq ism / Login</th>
                                        <th className="px-6 py-3">Parol</th>
                                        <th className="px-6 py-3">Rol</th>
                                        <th className="px-6 py-3">Telefon</th>
                                        <th className="px-6 py-3">Amallar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentClinicUsers.map(user => (
                                        <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {user.fullName}
                                                <p className="font-normal text-gray-500">{user.username}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <KeyRound size={14} />
                                                    <span>••••••••</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <Badge color={user.role === 'admin' ? 'blue' : 'green'}>
                                                    {roleNames[user.role] || user.role}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4">{user.phone}</td>
                                            <td className="px-6 py-4">
                                                <Button size="sm" variant="ghost" onClick={() => handleEditUser(user)}>
                                                    <Edit size={16} /> Tahrirlash
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                    {currentClinicUsers.length === 0 && !isLoading && (
                                        <tr>
                                            <td colSpan={5} className="text-center py-10 text-gray-500">Bu klinikada hali xodimlar mavjud emas.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card title="Obuna Tarixi">
                        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                            {clinicHistory.length > 0 ? clinicHistory.map(event => (
                                <div key={event.id} className="flex items-start gap-3 relative pb-4 last:pb-0">
                                    <div className="absolute left-3.5 top-5 h-full w-px bg-gray-200"></div>
                                    <div className="mt-1 bg-gray-200 p-2 rounded-full z-10">
                                        <Clock size={16} className="text-gray-600"/>
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800 text-sm">{event.description}</p>
                                        <p className="text-xs text-gray-500">{new Date(event.date).toLocaleString('uz-UZ', {dateStyle: 'medium', timeStyle: 'short'})}</p>
                                    </div>
                                </div>
                            )) : <p className="text-sm text-gray-500 text-center py-4">Tarix mavjud emas.</p>}
                        </div>
                    </Card>
                </div>
            </div>
            
            {clinicId && <UserFormModal isOpen={isUserModalOpen} onClose={() => setUserModalOpen(false)} clinicId={clinicId} userToEdit={editingUser} />}
            
            <Modal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal({ isOpen: false, status: null })}
                title="Holatni o'zgartirishni tasdiqlang"
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setConfirmModal({ isOpen: false, status: null })}>
                            Bekor qilish
                        </Button>
                        <Button variant="danger" onClick={handleConfirmStatusChange}>
                            Ha, o'zgartirish
                        </Button>
                    </>
                }
            >
                {clinic && confirmModal.status && (
                    <p>
                        Haqiqatan ham <strong>"{clinic.name}"</strong> klinikasining holatini{' '}
                        <strong>"{statusMap[confirmModal.status].text}"</strong> ga o'zgartirmoqchimisiz?{' '}
                        <br/>
                        <span className="mt-2 block">Bu amal klinika xodimlarining tizimga kirish huquqiga ta'sir qiladi.</span>
                    </p>
                )}
            </Modal>
        </div>
    );
};

export default ClinicManagementPage;