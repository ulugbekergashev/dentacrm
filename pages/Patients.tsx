import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Eye, Edit, LoaderCircle } from 'lucide-react';
import { Card, Button, Input, Modal } from '../components/Shared';
import { useData } from '../contexts';
import { Patient } from '../types';
import { calculateAge, formatCurrency } from '../utils';

export const PatientFormModal: React.FC<{ isOpen: boolean; onClose: () => void; patient?: Patient; }> = ({ isOpen, onClose, patient }) => {
    const { addPatient, updatePatient } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Use an effect to sync form data when the patient prop changes
    const [formData, setFormData] = useState({
        fullName: '',
        birthDate: '',
        phone: '+998',
        secondaryPhone: '',
        address: '',
        allergies: '',
        diseases: '',
        medications: '',
        notes: '',
    });

    React.useEffect(() => {
        if (patient) {
            setFormData({
                fullName: patient.fullName || '',
                birthDate: patient.birthDate || '',
                phone: patient.phone || '+998',
                secondaryPhone: patient.secondaryPhone || '',
                address: patient.address || '',
                allergies: patient.allergies || '',
                diseases: patient.diseases || '',
                medications: patient.medications || '',
                notes: patient.notes || '',
            });
        } else {
            // Reset for new patient
             setFormData({
                fullName: '',
                birthDate: '',
                phone: '+998',
                secondaryPhone: '',
                address: '',
                allergies: '',
                diseases: '',
                medications: '',
                notes: '',
            });
        }
    }, [patient, isOpen]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (patient) {
                const updatedPatient: Patient = {
                    ...patient,
                    ...formData,
                };
                await updatePatient(updatedPatient);
                console.log("Bemor ma'lumotlari yangilandi");
            } else {
                await addPatient(formData);
                console.log("Yangi bemor qo'shildi");
            }
            onClose();
        } catch (error) {
            console.error("Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={patient ? "Bemorni tahrirlash" : "Yangi bemor qo'shish"} size="lg">
            <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2 border-b pb-2">Shaxsiy ma'lumotlar</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                           <Input label="To'liq ism*" name="fullName" value={formData.fullName} onChange={handleChange} required />
                           <Input label="Tug'ilgan sana*" name="birthDate" type="date" value={formData.birthDate} onChange={handleChange} required />
                           <Input label="Telefon*" name="phone" value={formData.phone} onChange={handleChange} required />
                           <Input label="Qo'shimcha telefon" name="secondaryPhone" value={formData.secondaryPhone} onChange={handleChange} />
                        </div>
                         <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Manzil</label>
                            <textarea name="address" value={formData.address} onChange={(e) => handleChange(e as any)} rows={2} className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"></textarea>
                        </div>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-800 mb-2 border-b pb-2">Tibbiy ma'lumotlar</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                           <Input label="Allergiyalar" name="allergies" value={formData.allergies} onChange={handleChange} placeholder="Masalan: Lidokain"/>
                           <Input label="Surunkali kasalliklar" name="diseases" value={formData.diseases} onChange={handleChange} />
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Qabul qilayotgan dorilar</label>
                            <textarea name="medications" value={formData.medications} onChange={(e) => handleChange(e as any)} rows={2} className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary"></textarea>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Umumiy izoh</label>
                            <textarea name="notes" value={formData.notes} onChange={(e) => handleChange(e as any)} rows={3} className="block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-primary focus:border-primary" placeholder="Bemor haqida umumiy qaydlar..."></textarea>
                        </div>
                    </div>
                </div>
                 <div className="flex items-center justify-end gap-2 mt-8 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>Bekor qilish</Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle size={18} className="animate-spin mr-2"/>}
                        Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
    );
};


const Patients: React.FC = () => {
  const { patients, getPatientDebt } = useData();
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const patientsPerPage = 10;
  
  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setModalOpen(true);
  };
  
  const handleAddNew = () => {
    setEditingPatient(undefined);
    setModalOpen(true);
  };

  const filteredPatients = useMemo(() => {
    return patients.filter(p => 
        p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone.includes(searchTerm) ||
        p.id.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [patients, searchTerm]);

  const indexOfLastPatient = currentPage * patientsPerPage;
  const indexOfFirstPatient = indexOfLastPatient - patientsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirstPatient, indexOfLastPatient);
  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Bemorlar bazasi</h1>
        <Button onClick={handleAddNew}>
          <Plus size={20} className="mr-2" /> Yangi bemor
        </Button>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-4">
            <Input 
                placeholder="Qidiruv..." 
                icon={<Search size={18}/>} 
                className="max-w-sm"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
            />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-500">
            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
              <tr>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">To'liq ism</th>
                <th className="px-6 py-3">Telefon</th>
                <th className="px-6 py-3">Yosh</th>
                <th className="px-6 py-3">Qarz</th>
                <th className="px-6 py-3">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {currentPatients.map(patient => {
                const debt = getPatientDebt(patient.id);
                return (
                    <tr key={patient.id} className="bg-white border-b hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{patient.id}</td>
                        <td className="px-6 py-4">{patient.fullName}</td>
                        <td className="px-6 py-4">{patient.phone}</td>
                        <td className="px-6 py-4">{calculateAge(patient.birthDate)}</td>
                        <td className={`px-6 py-4 font-semibold ${debt > 0 ? 'text-danger' : 'text-gray-500'}`}>{formatCurrency(debt)}</td>
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                                <Link to={`/patients/${patient.id}`} className="text-primary hover:text-blue-700"><Eye size={18} /></Link>
                                <button onClick={() => handleEdit(patient)} className="text-yellow-500 hover:text-yellow-700"><Edit size={18} /></button>
                            </div>
                        </td>
                    </tr>
                );
              })}
            </tbody>
          </table>
          {currentPatients.length === 0 && (
            <div className="text-center py-10 text-gray-500">Bemorlar topilmadi.</div>
          )}
        </div>
        {totalPages > 1 && (
            <div className="flex justify-between items-center pt-4">
                <span className="text-sm text-gray-700">
                    Sahifa {currentPage} / {totalPages}
                </span>
                <div className="flex gap-2">
                    <Button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} variant="secondary">Oldingi</Button>
                    <Button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} variant="secondary">Keyingi</Button>
                </div>
            </div>
        )}
      </Card>
      
      {isModalOpen && <PatientFormModal isOpen={isModalOpen} onClose={() => setModalOpen(false)} patient={editingPatient} />}
    </div>
  );
};

export default Patients;