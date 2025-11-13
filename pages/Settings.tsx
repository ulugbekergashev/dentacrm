import React, { useState, useEffect } from 'react';
import { useAuth, useData } from '../contexts';
import { Card, Button, Input, Badge, Modal } from '../components/Shared';
import { getInitials } from '../utils';
import { Plus, LoaderCircle } from 'lucide-react';
import { ClinicInfo, Doctor, ClinicService, User } from '../types';

const ProfileSettings: React.FC = () => {
    const { user } = useAuth();
    if (!user) return null;
    return (
        <Card title="Profil sozlamalari">
            <div className="flex items-center gap-6">
                <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-4xl font-bold">
                    {getInitials(user.fullName)}
                </div>
                <div className="space-y-4 flex-1">
                    <Input label="To'liq ism" defaultValue={user.fullName} />
                    <Input label="Telefon" defaultValue={user.phone} />
                    <Button className="mt-2" onClick={() => console.log('Bu funksiya hozircha mavjud emas')}>Parolni o'zgartirish</Button>
                </div>
            </div>
        </Card>
    );
};

const ClinicSettings: React.FC = () => {
    const { clinicInfo, updateClinicInfo } = useData();
    const [formData, setFormData] = useState<ClinicInfo | null>(clinicInfo);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setFormData(clinicInfo);
    }, [clinicInfo]);

    if (!formData) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        if (name === 'start' || name === 'end') {
            setFormData(prev => prev ? ({ ...prev, workHours: { ...prev.workHours, [name]: value } }) : null);
        } else {
            setFormData(prev => prev ? ({ ...prev, [name]: value }) : null);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData) return;
        setIsSubmitting(true);
        try {
            await updateClinicInfo(formData);
            console.log("Klinika ma'lumotlari saqlandi");
        } catch {
            console.error("Xatolik yuz berdi");
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <Card title="Klinika sozlamalari">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Klinika nomi" name="name" value={formData.name} onChange={handleChange} />
                <Input label="Manzil" name="address" value={formData.address} onChange={handleChange} />
                <Input label="Telefon" name="phone" value={formData.phone} onChange={handleChange} />
                <div className="grid grid-cols-2 gap-4">
                    <Input label="Ish vaqti (boshlanish)" name="start" type="time" value={formData.workHours.start} onChange={handleChange} />
                    <Input label="Ish vaqti (tugash)" name="end" type="time" value={formData.workHours.end} onChange={handleChange} />
                </div>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2" />}
                    Saqlash
                </Button>
            </form>
        </Card>
    );
};

const ServiceFormModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    const { addService } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', price: 0, duration: 30 });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await addService({
                ...formData,
                price: Number(formData.price),
                duration: Number(formData.duration),
            });
            console.log("Yangi xizmat qo'shildi");
            onClose();
        } catch {
            console.error("Xatolik yuz berdi");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi xizmat qo'shish">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Xizmat nomi" name="name" value={formData.name} onChange={handleChange} required />
                <Input label="Narx (so'm)" name="price" type="number" value={formData.price} onChange={handleChange} required />
                <Input label="Davomiylik (daqiqa)" name="duration" type="number" value={formData.duration} onChange={handleChange} required />
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2"/>} Qo'shish</Button>
                </div>
            </form>
        </Modal>
    );
};


const ServicesSettings: React.FC = () => {
    const { services } = useData();
    const [isModalOpen, setModalOpen] = useState(false);
    return (
        <>
            <Card title="Xizmatlar va Narxlar" actions={<Button size="sm" onClick={() => setModalOpen(true)}><Plus size={16} className="mr-1"/> Xizmat qo'shish</Button>}>
                <table className="w-full text-sm text-left text-gray-500">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                        <tr>
                            <th className="px-6 py-3">Nomi</th>
                            <th className="px-6 py-3">Narx</th>
                            <th className="px-6 py-3">Davomiylik (daqiqa)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {services.map(service => (
                            <tr key={service.id} className="bg-white border-b hover:bg-gray-50">
                                <td className="px-6 py-4">{service.name}</td>
                                <td className="px-6 py-4">{service.price}</td>
                                <td className="px-6 py-4">{service.duration}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </Card>
            <ServiceFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} />
        </>
    );
};


const Settings: React.FC = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const tabs = [
        { id: 'profile', label: 'Profil' },
        { id: 'clinic', label: 'Klinika' },
        { id: 'services', label: 'Xizmatlar' },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Sozlamalar</h1>
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            <div>
                {activeTab === 'profile' && <ProfileSettings />}
                {activeTab === 'clinic' && <ClinicSettings />}
                {activeTab === 'services' && <ServicesSettings />}
            </div>
        </div>
    );
};

export default Settings;