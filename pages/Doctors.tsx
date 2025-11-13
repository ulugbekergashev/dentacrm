import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Modal, Input, Badge } from '../components/Shared';
import { useData, useAuth } from '../contexts';
import { Plus, Edit, LoaderCircle, Stethoscope, KeyRound, AlertTriangle } from 'lucide-react';
import { User, UserRole, planDetails } from '../types';

const UserFormModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    userToEdit?: User | null;
}> = ({ isOpen, onClose, userToEdit }) => {
    const { addUser, updateUser } = useData();
    const { user: adminUser } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const getInitialState = () => ({
        fullName: userToEdit?.fullName || '',
        username: userToEdit?.username || '',
        password: '',
        phone: userToEdit?.phone || '+998',
    });

    const [formData, setFormData] = useState(getInitialState());

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialState());
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, userToEdit]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!adminUser?.clinicId) {
            console.error("Klinika topilmadi");
            return;
        }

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
                console.log("Shifokor ma'lumotlari yangilandi");
            } else {
                 if (!formData.password) {
                    console.warn("Yangi shifokor uchun parol kiritilishi shart");
                    setIsSubmitting(false);
                    return;
                }
                await addUser({ ...formData, role: 'doctor', clinicId: adminUser.clinicId });
                console.log("Yangi shifokor qo'shildi");
            }
            onClose();
        } catch (error) {
            console.error(error instanceof Error ? error.message : "Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={userToEdit ? "Shifokorni tahrirlash" : "Yangi shifokor qo'shish"} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="To'liq ism" name="fullName" value={formData.fullName} onChange={handleChange} required />
                <Input label="Login (username)" name="username" value={formData.username} onChange={handleChange} required disabled={!!userToEdit} />
                <Input
                    label={userToEdit ? "Yangi parol" : "Parol*"}
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    required={!userToEdit}
                    placeholder={userToEdit ? "O'zgartirish uchun kiriting" : "Kamida 6 belgi"}
                />
                 <Input label="Telefon" name="phone" value={formData.phone} onChange={handleChange} />

                 <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2"/>} Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
    );
};


const DoctorsPage: React.FC = () => {
    const { users, isLoading, currentClinic } = useData();
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const doctorsInClinic = useMemo(() => users.filter(u => u.role === 'doctor'), [users]);
    const plan = currentClinic ? planDetails[currentClinic.subscription.plan] : null;
    const isLimitReached = plan ? doctorsInClinic.length >= plan.maxDoctors : false;


    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setModalOpen(true);
    };

    const handleAddUser = () => {
        if (isLimitReached) {
            alert("Tarif rejasi bo'yicha shifokorlar soni chegarasiga yetdingiz. Rejani yangilash uchun platforma ma'muriyatiga murojaat qiling.");
            return;
        }
        setEditingUser(null);
        setModalOpen(true);
    };
    
    const roleNames: Record<UserRole, string> = {
        admin: "Administrator",
        doctor: "Shifokor",
        superadmin: "Super Admin",
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <Stethoscope /> Shifokorlar
                    </h1>
                    {plan && (
                        <Badge color={isLimitReached ? 'red' : 'blue'}>
                            {doctorsInClinic.length} / {plan.maxDoctors}
                        </Badge>
                    )}
                </div>
                <Button onClick={handleAddUser} disabled={isLimitReached} title={isLimitReached ? "Limitga yetdingiz" : ""}>
                    <Plus size={20} className="mr-2" /> Yangi shifokor
                </Button>
            </div>

            {isLimitReached && plan && (
                <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-yellow-800 font-semibold">
                                Shifokorlar soni chegaraga yetdi
                            </p>
                            <p className="mt-1 text-sm text-yellow-700">
                                Sizning "{plan.name}" tarif rejangiz bo'yicha {plan.maxDoctors} ta shifokor qo'shish mumkin. Yangi shifokor qo'shish uchun tarif rejangizni yangilang yoki platforma administratoriga murojaat qiling.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <Card>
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
                            {doctorsInClinic.map(user => (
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
                                        <Badge color={'green'}>
                                            {roleNames[user.role] || user.role}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4">{user.phone}</td>
                                    <td className="px-6 py-4">
                                        <Button size="sm" variant="ghost" onClick={() => handleEditUser(user)}>
                                            <Edit size={16} className="mr-1"/> Tahrirlash
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {doctorsInClinic.length === 0 && !isLoading && (
                                <tr>
                                    <td colSpan={5} className="text-center py-10 text-gray-500">
                                        Hali shifokorlar qo'shilmagan.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <UserFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} userToEdit={editingUser} />
        </div>
    );
};

export default DoctorsPage;
