import React, { useState, useMemo } from 'react';
import { Button, Card } from '../components/Shared';
import { Plus, ChevronLeft, ChevronRight, CheckCircle } from 'lucide-react';
import { useData } from '../contexts';
import { Appointment, Patient } from '../types';
import { AppointmentFormModal } from '../components/AppointmentFormModal';

const AppointmentEvent: React.FC<{ appointment: Appointment }> = ({ appointment }) => {
    const { patients, doctors, updateAppointment } = useData();

    const patient = useMemo(() => patients.find(p => p.id === appointment.patientId), [patients, appointment.patientId]);
    const doctor = useMemo(() => doctors.find(d => d.id === appointment.doctorId), [doctors, appointment.doctorId]);

    const handleConfirmClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        const updatedAppointment = { ...appointment, status: 'confirmed' as const, confirmedByAdmin: true };
        updateAppointment(updatedAppointment);
        console.log(`${appointment.patientName} uchun uchrashuv tasdiqlandi`);
    };

    const doctorColors = ['bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];
    const colorIndex = doctor ? parseInt(doctor.id.replace('DOC-', ''), 10) % doctorColors.length : 0;
    const bgColor = doctorColors[colorIndex] || 'bg-primary';
    const isConfirmed = appointment.status === 'confirmed' || appointment.confirmedByAdmin;

    return (
        <div
            className={`relative group p-2 rounded-lg text-white text-sm cursor-pointer mb-1 overflow-hidden transition-all hover:shadow-lg ${bgColor} ${isConfirmed ? 'border-2 border-green-400' : ''}`}
            title={`${appointment.time} - ${appointment.patientName}\n(${appointment.type})`}
        >
            <p className="font-bold truncate">{appointment.patientName}</p>
            <p className="truncate opacity-80">{appointment.time} - {appointment.type}</p>
            
            {isConfirmed && (
                <div className="absolute top-1 right-1 bg-white/90 rounded-full flex items-center justify-center p-px" title="Tasdiqlangan">
                    <CheckCircle size={14} className="text-green-600" />
                </div>
            )}
            
            {!isConfirmed && (
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onClick={handleConfirmClick} className="flex items-center gap-1 text-white bg-white/20 hover:bg-white/30 p-1.5 rounded-full text-xs" title="Tasdiqlash">
                        <CheckCircle size={16} />
                    </button>
                </div>
            )}
        </div>
    );
};


const CalendarPage: React.FC = () => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const { appointments } = useData();

    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    
    // Start from Monday
    const startDate = new Date(startOfMonth);
    const dayOfWeek = startDate.getDay();
    startDate.setDate(startDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));

    const endDate = new Date(endOfMonth);
    if (endDate.getDay() !== 0) {
        endDate.setDate(endDate.getDate() + (7 - endDate.getDay()));
    }

    const days = [];
    let day = startDate;
    while (day <= endDate) {
        days.push(new Date(day));
        day.setDate(day.getDate() + 1);
    }
    
    const changeMonth = (amount: number) => {
        setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + amount, 1));
    };
    
    const handleAddAppointment = (date: Date) => {
        setSelectedDate(date);
        setModalOpen(true);
    };

    const today = new Date();

    return (
        <div className="flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-4">
                     <h1 className="text-3xl font-bold text-gray-800">
                        {currentDate.toLocaleString('uz-UZ', { month: 'long', year: 'numeric' })}
                    </h1>
                     <div className="flex items-center gap-2">
                        <Button variant="secondary" size="sm" onClick={() => changeMonth(-1)}><ChevronLeft size={20}/></Button>
                        <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>Bugun</Button>
                        <Button variant="secondary" size="sm" onClick={() => changeMonth(1)}><ChevronRight size={20}/></Button>
                    </div>
                </div>
                <Button onClick={() => handleAddAppointment(new Date())}>
                    <Plus size={20} className="mr-2" /> Uchrashuv qo'shish
                </Button>
            </div>
            <Card className="flex-1 flex flex-col p-0">
                <div className="grid grid-cols-7 border-b border-gray-200">
                    {['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map(day => (
                        <div key={day} className="text-center font-semibold text-sm text-gray-500 py-3">{day}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 flex-1">
                    {days.map((d, i) => {
                        const isCurrentMonth = d.getMonth() === currentDate.getMonth();
                        const isToday = d.toDateString() === today.toDateString();
                        const dayAppointments = appointments
                            .filter(app => new Date(app.date).toDateString() === d.toDateString())
                            .sort((a,b) => a.time.localeCompare(b.time));
                        
                        return (
                            <div key={i} className={`relative border-r border-b border-gray-200 p-2 min-h-[120px] flex flex-col ${isCurrentMonth ? 'bg-white' : 'bg-gray-50'}`}>
                                <time dateTime={d.toISOString()} className={`font-semibold text-sm ${isToday ? 'bg-primary text-white rounded-full w-7 h-7 flex items-center justify-center' : 'text-gray-600'}`}>
                                    {d.getDate()}
                                </time>
                                <div className="mt-1 flex-1 overflow-y-auto">
                                   {dayAppointments.map(app => <AppointmentEvent key={app.id} appointment={app} />)}
                                </div>
                                <button
                                    onClick={() => handleAddAppointment(d)}
                                    className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-gray-200 text-gray-500 hover:bg-primary hover:text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                                    aria-label="Uchrashuv qo'shish"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </Card>
            {isModalOpen && <AppointmentFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} initialDate={selectedDate}/>}
        </div>
    );
};

export default CalendarPage;