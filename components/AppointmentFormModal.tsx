import React, { useState, useEffect } from 'react';
import { Button, Modal } from './Shared';
import { LoaderCircle } from 'lucide-react';
import { useData } from '../contexts';
import { AppointmentType, Patient } from '../types';

export const AppointmentFormModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    initialDate?: Date;
    patient?: Patient;
}> = ({ isOpen, onClose, initialDate, patient }) => {
    const { patients, doctors, services, addAppointment } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const formatDate = (date: Date) => {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const getInitialFormState = () => ({
        patientId: patient ? patient.id : '',
        doctorId: '',
        date: initialDate ? formatDate(initialDate) : new Date().toISOString().split('T')[0],
        time: '',
        serviceId: '',
        duration: 0,
        type: 'Ko\'rik' as AppointmentType,
        notes: '',
    });

    const [formData, setFormData] = useState(getInitialFormState());

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialFormState());
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, initialDate, patient]);

    useEffect(() => {
        if (formData.serviceId) {
            const selectedService = services.find(s => s.id === formData.serviceId);
            if (selectedService) {
                setFormData(prev => ({ ...prev, duration: selectedService.duration, type: selectedService.name as AppointmentType }));
            }
        } else {
            setFormData(prev => ({ ...prev, duration: 0 }));
        }
    }, [formData.serviceId, services]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.patientId || !formData.doctorId || !formData.time || !formData.serviceId) {
            console.warn("Barcha kerakli maydonlarni to'ldiring");
            return;
        }

        const selectedPatient = patients.find(p => p.id === formData.patientId);
        const selectedDoctor = doctors.find(d => d.id === formData.doctorId);

        if (!selectedPatient || !selectedDoctor) {
             console.error("Bemor yoki shifokor topilmadi");
            return;
        }

        setIsSubmitting(true);
        try {
            await addAppointment({
                patientId: formData.patientId,
                patientName: selectedPatient.fullName,
                doctorId: formData.doctorId,
                doctorName: selectedDoctor.fullName,
                date: formData.date,
                time: formData.time,
                duration: formData.duration,
                type: formData.type,
                status: 'pending',
                notes: formData.notes,
            });
            console.log("Uchrashuv muvaffaqiyatli qo'shildi");
            onClose();
        } catch (error) {
            console.error(error instanceof Error ? error.message : "Xatolik yuz berdi");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi uchrashuv" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Bemor*</label>
                        <select name="patientId" value={formData.patientId} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md disabled:bg-gray-100" required disabled={!!patient}>
                            {!patient && <option value="">Tanlang...</option>}
                            {patients.map(p => <option key={p.id} value={p.id}>{p.fullName}</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Shifokor*</label>
                        <select name="doctorId" value={formData.doctorId} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md" required>
                             <option value="">Tanlang...</option>
                             {doctors.map(d => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                        </select>
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Sana*</label>
                        <input type="date" name="date" value={formData.date} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md" required/>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Vaqt*</label>
                        <input type="time" name="time" value={formData.time} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md" required/>
                    </div>
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Xizmat turi*</label>
                        <select name="serviceId" value={formData.serviceId} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md" required>
                             <option value="">Tanlang...</option>
                             {services.map(s => <option key={s.id} value={s.id}>{s.name} ({s.price} UZS)</option>)}
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Davomiyligi (daqiqa)</label>
                        <input type="number" name="duration" value={formData.duration} readOnly className="w-full p-2 border border-gray-300 rounded-md bg-gray-100"/>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Izoh</label>
                    <textarea name="notes" value={formData.notes} onChange={handleChange} rows={3} className="w-full p-2 border border-gray-300 rounded-md"></textarea>
                </div>
                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle className="animate-spin mr-2" size={18}/>}
                        Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
    );
};