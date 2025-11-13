import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts';
import { Card, Button, Badge, Modal, Input } from '../components/Shared';
import { ArrowLeft, User, Phone, Cake, Edit, Plus, AlertTriangle, Pill, Stethoscope, FileText, LoaderCircle } from 'lucide-react';
import { calculateAge, getInitials, toothStatusInfo, formatCurrency } from '../utils';
import { Patient, ToothStatus, Treatment, ToothData, PaymentMethod } from '../types';
import { PatientFormModal } from './Patients';

// =======================================================================================
// DENTAL CHART COMPONENTS
// =======================================================================================

const Tooth: React.FC<{ toothNum: number; data: ToothData; onClick: () => void; }> = ({ toothNum, data, onClick }) => {
    const status = data?.status || 'healthy';
    const { color, label, symbol, iconColor } = toothStatusInfo[status];
    const hasNote = data?.note && data.note.length > 0;

    return (
        <div className="flex flex-col items-center gap-1 group relative">
            <button
                onClick={onClick}
                aria-label={`${label}: ${toothNum}`}
                className={`w-12 h-14 rounded-lg shadow-sm flex items-center justify-center relative transition-all duration-200 hover:scale-105 hover:shadow-md ${color}`}
            >
                {status === 'missing' ? (
                    <span className="font-bold text-3xl text-white select-none">{symbol}</span>
                ) : (
                    <svg viewBox="0 0 50 60" xmlns="http://www.w3.org/2000/svg" className={`w-8 h-10 fill-current ${iconColor || 'text-white'}`}>
                        <path d="M5,20 C5,10 15,5 25,5 S45,10 45,20 C45,25 40,28 40,30 L42,55 C42,60 38,60 35,55 L30,45 L20,45 L15,55 C12,60 8,60 8,55 L10,30 C10,28 5,25 5,20 Z" />
                    </svg>
                )}
                {hasNote && (
                    <div className="absolute top-1.5 right-1.5 bg-white/80 rounded-full p-0.5 shadow">
                        <FileText size={10} className="text-slate-700" />
                    </div>
                )}
            </button>
            <span className="text-xs font-medium text-gray-600">{toothNum}</span>

            {hasNote && (
                <div className="absolute w-48 p-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 bottom-full mb-2 left-1/2 -translate-x-1/2">
                    <p className="font-bold mb-1">Izoh:</p>
                    {data.note}
                </div>
            )}
        </div>
    );
};


const DentalChart: React.FC<{ chartData: { [key: string]: ToothData }; patientId: string }> = ({ chartData, patientId }) => {
    const { updatePatientDentalChart } = useData();

    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedTooth, setSelectedTooth] = useState<{ toothId: string; data: ToothData } | null>(null);
    const [currentNote, setCurrentNote] = useState('');


    const openModal = (toothId: string) => {
        const toothData = chartData[toothId] || { status: 'healthy', note: '' };
        setSelectedTooth({ toothId, data: toothData });
        setCurrentNote(toothData.note || '');
        setModalOpen(true);
    };

    const handleStatusChange = (newStatus: ToothStatus) => {
        if (!selectedTooth) return;
        setSelectedTooth(prev => prev ? { ...prev, data: { ...prev.data, status: newStatus } } : null);
    };
    
    const handleSave = async () => {
        if (!selectedTooth) return;
        
        const newToothData: ToothData = {
            status: selectedTooth.data.status,
            note: currentNote,
        };
        const updatedChart = {
            ...chartData,
            [selectedTooth.toothId]: newToothData,
        };
        
        try {
            await updatePatientDentalChart(patientId, updatedChart);
            console.log(`${selectedTooth.toothId}-tish ma'lumotlari saqlandi`);
            setModalOpen(false);
        } catch (error) {
            console.error("Tish xaritasini saqlashda xatolik", error);
        }
    };
    
    const upperRight = [18, 17, 16, 15, 14, 13, 12, 11];
    const upperLeft = [21, 22, 23, 24, 25, 26, 27, 28];
    const lowerRight = [48, 47, 46, 45, 44, 43, 42, 41];
    const lowerLeft = [31, 32, 33, 34, 35, 36, 37, 38];
    
    const renderJawRow = (teeth: number[]) => (
        <div className="flex justify-center gap-1.5">
            {teeth.map(num => (
                <Tooth
                    key={num}
                    toothNum={num}
                    data={chartData[String(num)] || { status: 'healthy' }}
                    onClick={() => openModal(String(num))}
                />
            ))}
        </div>
    );

    return (
        <Card title="Tish xaritasi">
            <div className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
                <div className="flex flex-col items-center gap-4 min-w-[720px] mx-auto">
                    {/* Upper Jaw */}
                    <div className="flex justify-center w-full items-start">
                        {renderJawRow(upperRight)}
                        <div className="w-px bg-gray-300 mx-3 self-stretch"></div>
                        {renderJawRow(upperLeft)}
                    </div>
                    {/* Lower Jaw */}
                    <div className="flex justify-center w-full items-start">
                        {renderJawRow(lowerRight)}
                        <div className="w-px bg-gray-300 mx-3 self-stretch"></div>
                        {renderJawRow(lowerLeft)}
                    </div>
                </div>
            </div>

             <div className="flex flex-wrap gap-x-4 gap-y-2 mt-6 justify-center">
                {Object.entries(toothStatusInfo).map(([key, {label, color}]) => (
                    <div key={key} className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-sm ${color} border border-gray-300`}></div>
                        <span className="text-sm">{label}</span>
                    </div>
                ))}
            </div>
             <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title={`${selectedTooth?.toothId}-tish ma'lumotlari`} size="lg">
                <div className="space-y-4">
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Holati</h4>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                           {Object.entries(toothStatusInfo).map(([key, {label, color}]) => (
                                <button 
                                    key={key} 
                                    onClick={() => handleStatusChange(key as ToothStatus)} 
                                    className={`p-3 rounded-lg font-semibold transition-all border-2 text-center ${color} ${selectedTooth?.data.status === key ? 'ring-2 ring-offset-2 ring-primary' : 'hover:opacity-80'}`}
                                >
                                    {label}
                                </button>
                           ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2">Izoh</h4>
                         <textarea 
                            rows={4}
                            value={currentNote}
                            onChange={(e) => setCurrentNote(e.target.value)}
                            placeholder="Shifokor izohi, shikoyatlar, rejalashtirilgan davolash..."
                            className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"
                       />
                    </div>
                </div>
                <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t">
                    <Button variant="secondary" onClick={() => setModalOpen(false)}>Bekor qilish</Button>
                    <Button onClick={handleSave}>Saqlash</Button>
                </div>
            </Modal>
        </Card>
    );
};


// =======================================================================================
// NEW TREATMENT MODAL
// =======================================================================================
const TreatmentFormModal: React.FC<{ isOpen: boolean; onClose: () => void; patientId: string }> = ({ isOpen, onClose, patientId }) => {
    const { doctors, addTreatment, getPatientById } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const patient = useMemo(() => getPatientById(patientId), [patientId, getPatientById]);

    const initialFormState = {
        doctorId: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        teeth: '',
        amount: 0,
        paid: 0,
        paymentMethod: 'cash' as PaymentMethod,
    };
    const [formData, setFormData] = useState(initialFormState);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.doctorId || !formData.description || formData.amount <= 0) {
            console.warn("Kerakli maydonlarni to'ldiring");
            return;
        }
        setIsSubmitting(true);
        try {
            if (!patient?.clinicId) {
                console.error("Bemorning klinika ma'lumotlari topilmadi");
                setIsSubmitting(false);
                return;
            }
            const treatmentData: Omit<Treatment, 'id' | 'clinicId'> = {
                patientId,
                appointmentId: 'MANUAL-' + Date.now(), // Manual entry
                doctorId: formData.doctorId,
                date: formData.date,
                description: formData.description,
                teeth: formData.teeth.split(',').map(t => t.trim()).filter(Boolean),
                amount: Number(formData.amount),
                paid: Number(formData.paid),
                paymentMethod: formData.paymentMethod,
            };
            await addTreatment(treatmentData);
            console.log("Yangi davolash kursi qo'shildi");
            onClose();
        } catch (error) {
            console.error("Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Yangi davolash qo'shish" size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Shifokor*</label>
                        <select name="doctorId" value={formData.doctorId} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md" required>
                            <option value="">-- Tanlang --</option>
                            {doctors.map(d => <option key={d.id} value={d.id}>{d.fullName}</option>)}
                        </select>
                    </div>
                    <Input label="Sana*" name="date" type="date" value={formData.date} onChange={handleChange} required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tavsif*</label>
                    <textarea name="description" value={formData.description} onChange={handleChange} rows={3} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Masalan: 15-tish, chuqur karies davolash" required></textarea>
                </div>
                <Input label="Tishlar (vergul bilan ajrating)" name="teeth" value={formData.teeth} onChange={handleChange} placeholder="15, 16" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Umumiy summa*" name="amount" type="number" value={formData.amount} onChange={handleChange} required />
                    <Input label="To'langan summa" name="paid" type="number" value={formData.paid} onChange={handleChange} />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">To'lov usuli</label>
                    <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} className="w-full p-2 border border-gray-300 rounded-md">
                        <option value="cash">Naqd</option>
                        <option value="card">Karta</option>
                        <option value="transfer">O'tkazma</option>
                    </select>
                </div>
                <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2" />}
                        Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
    );
};


// =======================================================================================
// MAIN PAGE COMPONENT
// =======================================================================================

const TreatmentHistory: React.FC<{ patientId: string }> = ({ patientId }) => {
    const { treatments, doctors } = useData();
    const [isModalOpen, setModalOpen] = useState(false);

    const patientTreatments = useMemo(() => 
        treatments.filter(t => t.patientId === patientId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [treatments, patientId]
    );

    return (
        <Card title="Davolash tarixi" actions={<Button size="sm" onClick={() => setModalOpen(true)}><Plus size={16} className="mr-1"/> Yangi davolash</Button>}>
            <div className="space-y-6">
                {patientTreatments.map(treatment => (
                    <div key={treatment.id} className="relative pl-8">
                        <div className="absolute left-0 top-1 w-3 h-3 bg-primary rounded-full border-4 border-white"></div>
                        <div className="absolute left-1.5 top-4 h-full w-px bg-gray-200"></div>
                        <p className="font-semibold text-gray-800">{new Date(treatment.date).toLocaleDateString('uz-UZ')}</p>
                        <p className="text-sm text-gray-500">{doctors.find(d => d.id === treatment.doctorId)?.fullName}</p>
                        <p className="my-2">{treatment.description}</p>
                        <div className="flex flex-wrap gap-2 text-sm">
                            {treatment.teeth.map(t => <Badge key={t} color="blue">{t}-tish</Badge>)}
                        </div>
                        <div className="mt-3 bg-gray-50 p-3 rounded-lg flex flex-wrap justify-between items-center text-sm gap-2">
                            <div>
                                <span className="text-gray-500">Summa: </span>
                                <span className="font-semibold text-gray-800">{formatCurrency(treatment.amount)}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">To'langan: </span>
                                <span className="font-semibold text-green-600">{formatCurrency(treatment.paid)}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">Qarz: </span>
                                <span className={`font-semibold ${treatment.amount - treatment.paid > 0 ? 'text-danger' : 'text-gray-800'}`}>
                                    {formatCurrency(treatment.amount - treatment.paid)}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
                {patientTreatments.length === 0 && <p className="text-gray-500">Davolash tarixi mavjud emas.</p>}
            </div>
            {isModalOpen && <TreatmentFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} patientId={patientId} />}
        </Card>
    );
}

const PatientDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getPatientById } = useData();
  const [activeTab, setActiveTab] = useState('chart');
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const patient = useMemo(() => id ? getPatientById(id) : undefined, [id, getPatientById]);

  if (!patient) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold">Bemor topilmadi</h2>
        <Link to="/patients" className="text-primary hover:underline">Bemorlar ro'yxatiga qaytish</Link>
      </div>
    );
  }

  const tabs = [
    { id: 'chart', label: 'Tish xaritasi' },
    { id: 'history', label: 'Davolash tarixi' },
    { id: 'info', label: 'Umumiy ma\'lumot' },
  ];

  return (
    <div className="space-y-6">
      <Link to="/patients" className="flex items-center gap-2 text-primary font-semibold hover:underline">
        <ArrowLeft size={18} /> Orqaga
      </Link>
      
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <Card className="w-full md:w-1/3">
          <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center text-4xl font-bold mb-4">
                  {getInitials(patient.fullName)}
              </div>
              <h2 className="text-2xl font-bold text-gray-800">{patient.fullName}</h2>
              <p className="text-sm text-gray-500">{patient.id}</p>
              <div className="mt-4 space-y-2 text-left w-full">
                <p className="flex items-center gap-2"><Phone size={16} className="text-gray-500"/> <a href={`tel:${patient.phone}`} className="text-primary hover:underline">{patient.phone}</a></p>
                <p className="flex items-center gap-2"><Cake size={16} className="text-gray-500"/> {calculateAge(patient.birthDate)} yosh ({new Date(patient.birthDate).toLocaleDateString('uz-UZ')})</p>
              </div>
              <Button variant="secondary" className="mt-6 w-full" onClick={() => setEditModalOpen(true)}><Edit size={16} className="mr-2"/> Tahrirlash</Button>
          </div>
        </Card>
        <div className="w-full md:w-2/3">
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
            <div className="mt-6">
                {activeTab === 'info' && (
                    <Card>
                        <div className="space-y-4">
                            <div className="p-4 bg-red-50 rounded-lg"><p className="flex items-center gap-2 font-medium text-red-700"><AlertTriangle size={18}/>Allergiyalar:</p><p className="pl-7">{patient.allergies || "Mavjud emas"}</p></div>
                            <div className="p-4 bg-yellow-50 rounded-lg"><p className="flex items-center gap-2 font-medium text-yellow-700"><Stethoscope size={18}/>Surunkali kasalliklar:</p><p className="pl-7">{patient.diseases || "Mavjud emas"}</p></div>
                            <div className="p-4 bg-blue-50 rounded-lg"><p className="flex items-center gap-2 font-medium text-blue-700"><Pill size={18}/>Qabul qilayotgan dorilar:</p><p className="pl-7">{patient.medications || "Mavjud emas"}</p></div>
                            <div className="p-4 bg-gray-50 rounded-lg"><p className="flex items-center gap-2 font-medium text-gray-700"><FileText size={18}/>Izohlar:</p><p className="pl-7">{patient.notes || "Mavjud emas"}</p></div>
                        </div>
                    </Card>
                )}
                {activeTab === 'chart' && <DentalChart chartData={patient.dentalChart} patientId={patient.id} />}
                {activeTab === 'history' && <TreatmentHistory patientId={patient.id} />}
            </div>
        </div>
      </div>
      {isEditModalOpen && <PatientFormModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} patient={patient} />}
    </div>
  );
};

export default PatientDetail;