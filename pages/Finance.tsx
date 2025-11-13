import React, { useState, useEffect, useMemo } from 'react';
import { Card, Button, Modal, Input } from '../components/Shared';
import { useData } from '../contexts';
import { formatCurrency } from '../utils';
import { DollarSign, LoaderCircle, AlertTriangle, CalendarPlus } from 'lucide-react';
import type { Patient, PaymentMethod, AppointmentType, Appointment } from '../types';
import { AppointmentFormModal } from '../components/AppointmentFormModal';

const FinanceStatCard: React.FC<{title: string, amount: string, change: string, changeType: 'increase' | 'decrease'}> = ({title, amount, change, changeType}) => (
    <Card>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800 my-2">{amount}</p>
        <p className={`text-sm font-semibold ${changeType === 'increase' ? 'text-success' : 'text-danger'}`}>{change}</p>
    </Card>
);

const AddPaymentModal: React.FC<{ isOpen: boolean; onClose: () => void; patient: Patient | null; }> = ({ isOpen, onClose, patient }) => {
    const { addTreatment, getPatientDebt } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const patientDebt = patient ? getPatientDebt(patient.id) : 0;
    
    const initialFormState = {
        paid: patientDebt > 0 ? patientDebt : 0,
        paymentMethod: 'cash' as PaymentMethod,
        date: new Date().toISOString().split('T')[0],
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if(isOpen && patient) {
            const debt = getPatientDebt(patient.id);
            setFormData({
                paid: debt > 0 ? debt : 0,
                paymentMethod: 'cash' as PaymentMethod,
                date: new Date().toISOString().split('T')[0],
            });
        }
    }, [isOpen, patient, getPatientDebt]);

    if (!patient) return null;
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.paid <= 0) {
            console.warn("To'lov summasi 0 dan katta bo'lishi kerak");
            return;
        }
         if (!patient.clinicId) {
            console.error("Bemorning klinika ma'lumotlari topilmadi");
            return;
        }
        setIsSubmitting(true);
        try {
            await addTreatment({
                patientId: patient.id,
                appointmentId: 'DEBT-PAY-' + Date.now(),
                doctorId: 'N/A', // No specific doctor for debt payment
                date: formData.date,
                description: "Qarz uchun to'lov",
                teeth: [],
                amount: 0, // It's a payment, not a new service cost
                paid: Number(formData.paid),
                paymentMethod: formData.paymentMethod,
            });
            console.log(`${patient.fullName} uchun to'lov qo'shildi`);
            onClose();
        } catch (error) {
            console.error("Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`${patient.fullName} - To'lov qo'shish`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg text-center">
                    <p className="text-sm text-blue-700">Joriy qarz</p>
                    <p className="text-2xl font-bold text-blue-900">{formatCurrency(patientDebt)}</p>
                </div>
                <Input label="To'langan summa (so'm)" type="number" name="paid" value={String(formData.paid)} onChange={e => setFormData({...formData, paid: Number(e.target.value)})} required />
                <Input label="Sana" type="date" name="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required />
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">To'lov usuli</label>
                    <select value={formData.paymentMethod} onChange={e => setFormData({...formData, paymentMethod: e.target.value as PaymentMethod})} className="w-full p-2 border border-gray-300 rounded-md">
                        <option value="cash">Naqd</option>
                        <option value="card">Karta</option>
                        <option value="transfer">O'tkazma</option>
                    </select>
                </div>
                 <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>{isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2"/>} To'lovni saqlash</Button>
                </div>
            </form>
        </Modal>
    );
};

const MissedAppointmentsReport: React.FC = () => {
    const { appointments, services, patients } = useData();
    const [dateFilter, setDateFilter] = useState({ start: '', end: '' });

    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [isRescheduleModalOpen, setRescheduleModalOpen] = useState(false);

    const selectedPatient = useMemo(() => {
        if (!selectedAppointment) return null;
        return patients.find(p => p.id === selectedAppointment.patientId) || null;
    }, [selectedAppointment, patients]);

    const handleReschedule = (appointment: Appointment) => {
        setSelectedAppointment(appointment);
        setRescheduleModalOpen(true);
    };

    const getPriceForAppointment = (type: AppointmentType): number => {
        let service;
        if (type === "Ko'rik") {
            service = services.find(s => s.name.toLowerCase() === 'konsultatsiya');
        } else {
            service = services.find(s => s.name.toLowerCase().includes(type.toLowerCase()));
        }
        return service ? service.price : 0;
    };

    const missedAppointments = useMemo(() => {
        return appointments
            .filter(a => a.status === 'cancelled')
            .map(a => ({
                ...a,
                lostRevenue: getPriceForAppointment(a.type),
            }))
            .filter(a => {
                if (!dateFilter.start && !dateFilter.end) return true;
                const appDate = new Date(a.date);
                appDate.setHours(0,0,0,0);
                const startDate = dateFilter.start ? new Date(dateFilter.start) : new Date('1970-01-01');
                const endDate = dateFilter.end ? new Date(dateFilter.end) : new Date('2999-12-31');
                startDate.setHours(0,0,0,0);
                endDate.setHours(0,0,0,0);
                return appDate >= startDate && appDate <= endDate;
            })
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [appointments, services, dateFilter]);

    const totalLostRevenue = useMemo(() => {
        return missedAppointments.reduce((sum, a) => sum + a.lostRevenue, 0);
    }, [missedAppointments]);
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDateFilter(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="space-y-6">
            <Card>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4">
                        <Input
                            label="Boshlanish sanasi"
                            type="date"
                            name="start"
                            value={dateFilter.start}
                            onChange={handleDateChange}
                        />
                        <Input
                            label="Tugash sanasi"
                            type="date"
                            name="end"
                            value={dateFilter.end}
                            onChange={handleDateChange}
                        />
                    </div>
                     <div className="text-center md:text-right">
                        <p className="text-sm text-gray-500">Jami yo'qotilgan daromad</p>
                        <p className="text-2xl font-bold text-danger">{formatCurrency(totalLostRevenue)}</p>
                    </div>
                </div>
            </Card>

            <Card>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                            <tr>
                                <th className="px-6 py-3">Sana / Vaqt</th>
                                <th className="px-6 py-3">Bemor</th>
                                <th className="px-6 py-3">Shifokor</th>
                                <th className="px-6 py-3">Xizmat</th>
                                <th className="px-6 py-3">Yo'qotilgan daromad</th>
                                <th className="px-6 py-3">Amallar</th>
                            </tr>
                        </thead>
                        <tbody>
                            {missedAppointments.map(app => (
                                <tr key={app.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4">{new Date(app.date).toLocaleDateString('uz-UZ')} <br/> {app.time}</td>
                                    <td className="px-6 py-4">{app.patientName}</td>
                                    <td className="px-6 py-4">{app.doctorName}</td>
                                    <td className="px-6 py-4">{app.type}</td>
                                    <td className="px-6 py-4 font-semibold text-red-600">{formatCurrency(app.lostRevenue)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="secondary" onClick={() => handleReschedule(app)}>
                                                <CalendarPlus size={16} className="mr-1"/>
                                                Qayta belgilash
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {missedAppointments.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="text-center py-10 text-gray-500">
                                        <div className="flex flex-col items-center gap-2">
                                            <AlertTriangle size={32} className="text-gray-400"/>
                                            <span>Belgilangan davr uchun kelmagan bemorlar topilmadi.</span>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
            {isRescheduleModalOpen && selectedPatient && (
                <AppointmentFormModal 
                    isOpen={isRescheduleModalOpen}
                    onClose={() => setRescheduleModalOpen(false)}
                    patient={selectedPatient}
                />
            )}
        </div>
    );
};


const Finance: React.FC = () => {
    const { treatments, patients, getPatientDebt } = useData();
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [activeTab, setActiveTab] = useState('debtors');

    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = treatments.filter(t => t.date.startsWith(today)).reduce((sum, t) => sum + t.paid, 0);
    const totalRevenue = treatments.reduce((sum, t) => sum + t.paid, 0);
    const totalDebt = patients.reduce((sum, p) => sum + getPatientDebt(p.id), 0);
    const debtors = patients.filter(p => getPatientDebt(p.id) > 0).sort((a,b) => getPatientDebt(b.id) - getPatientDebt(a.id));


    const handleAddPayment = (patient: Patient) => {
        setSelectedPatient(patient);
        setPaymentModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Moliya</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <FinanceStatCard title="Kunlik tushum" amount={formatCurrency(todayRevenue)} change="+15%" changeType="increase" />
                <FinanceStatCard title="Umumiy tushum" amount={formatCurrency(totalRevenue)} change="+8%" changeType="increase" />
                <FinanceStatCard title="Umumiy qarzdorlik" amount={formatCurrency(totalDebt)} change="-2%" changeType="decrease" />
            </div>

            <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-6">
                    <button
                        onClick={() => setActiveTab('debtors')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'debtors' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Qarzdorlar va To'lovlar
                    </button>
                    <button
                        onClick={() => setActiveTab('noshows')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'noshows' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Kelmaganlar Hisoboti
                    </button>
                </nav>
            </div>

            {activeTab === 'debtors' && (
                <div className="space-y-6">
                    <Card title="Barcha to'lovlar">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3">Sana</th>
                                        <th className="px-6 py-3">Bemor</th>
                                        <th className="px-6 py-3">Xizmat</th>
                                        <th className="px-6 py-3">To'langan</th>
                                        <th className="px-6 py-3">To'lov usuli</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {treatments.slice(0, 10).map(t => (
                                        <tr key={t.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4">{new Date(t.date).toLocaleDateString('uz-UZ')}</td>
                                            <td className="px-6 py-4">{patients.find(p => p.id === t.patientId)?.fullName}</td>
                                            <td className="px-6 py-4">{t.description}</td>
                                            <td className="px-6 py-4 font-semibold text-green-600">{formatCurrency(t.paid)}</td>
                                            <td className="px-6 py-4 capitalize">{t.paymentMethod}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <Card title="Qarzdorlar ro'yxati">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3">Bemor</th>
                                        <th className="px-6 py-3">Umumiy hisob</th>
                                        <th className="px-6 py-3">To'langan</th>
                                        <th className="px-6 py-3">Qarz</th>
                                        <th className="px-6 py-3">Amallar</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {debtors.map(p => {
                                        const patientTreatments = treatments.filter(t => t.patientId === p.id);
                                        const totalAmount = patientTreatments.reduce((sum, t) => sum + t.amount, 0);
                                        const totalPaid = patientTreatments.reduce((sum, t) => sum + t.paid, 0);
                                        const debt = totalAmount - totalPaid;
                                        
                                        return (
                                        <tr key={p.id} className="bg-white border-b hover:bg-gray-50">
                                            <td className="px-6 py-4 font-medium text-gray-900">{p.fullName} <br/><span className="font-normal text-gray-500">{p.phone}</span></td>
                                            <td className="px-6 py-4">{formatCurrency(totalAmount)}</td>
                                            <td className="px-6 py-4 text-green-600">{formatCurrency(totalPaid)}</td>
                                            <td className="px-6 py-4 font-bold text-danger">{formatCurrency(debt)}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <Button variant="primary" size="sm" onClick={() => handleAddPayment(p)}>
                                                        <DollarSign size={16} className="mr-1"/> To'lov
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    )})}
                                    {debtors.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="text-center py-10 text-gray-500">
                                                Hozirda qarzdor bemorlar mavjud emas.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                </div>
            )}
            
            {activeTab === 'noshows' && <MissedAppointmentsReport />}

            <AddPaymentModal 
                isOpen={paymentModalOpen} 
                onClose={() => setPaymentModalOpen(false)} 
                patient={selectedPatient} 
            />
        </div>
    );
};

export default Finance;