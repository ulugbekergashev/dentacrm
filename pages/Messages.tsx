import React, { useState, useEffect } from 'react';
import { useData } from '../contexts';
import { Card, Button, Badge, Modal, Input, ManualBulkSendModal } from '../components/Shared';
import { Plus, Edit, Copy, Send, LoaderCircle } from 'lucide-react';
import { MessageTemplate, Patient } from '../types';
import { formatCurrency } from '../utils';


const TemplateFormModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    template?: MessageTemplate | null;
}> = ({ isOpen, onClose, template }) => {
    const { addMessageTemplate, updateMessageTemplate } = useData();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const initialFormState = {
        title: '',
        category: 'Eslatma' as MessageTemplate['category'],
        content: '',
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        if (template) {
            setFormData({
                title: template.title,
                category: template.category,
                content: template.content,
            });
        } else {
            setFormData(initialFormState);
        }
    }, [template, isOpen]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (template) {
                await updateMessageTemplate({ ...template, ...formData });
                console.log("Shablon muvaffaqiyatli yangilandi");
            } else {
                await addMessageTemplate(formData);
                console.log("Yangi shablon muvaffaqiyatli qo'shildi");
            }
            onClose();
        } catch (error) {
            console.error("Xatolik yuz berdi", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={template ? "Shablonni tahrirlash" : "Yangi shablon yaratish"} size="lg">
            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label="Sarlavha"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Kategoriya</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full p-2 border border-gray-300 rounded-md"
                        required
                    >
                        <option value="Eslatma">Eslatma</option>
                        <option value="To'lov">To'lov</option>
                        <option value="Tabrik">Tabrik</option>
                        <option value="Aksiya">Aksiya</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Xabar matni</label>
                    <textarea
                        name="content"
                        value={formData.content}
                        onChange={handleChange}
                        rows={5}
                        className="w-full p-2 border border-gray-300 rounded-md"
                        required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Mavjud o'zgaruvchilar: <code>[BEMOR_ISMI]</code>, <code>[SANA]</code>, <code>[VAQT]</code>, <code>[SUMMA]</code>
                    </p>
                </div>
                <div className="flex items-center justify-end gap-2 pt-4 border-t">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
                        Bekor qilish
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <LoaderCircle className="animate-spin mr-2" size={16} />}
                        Saqlash
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

const TemplateCard: React.FC<{ template: MessageTemplate, onEdit: (template: MessageTemplate) => void }> = ({ template, onEdit }) => {
    const categoryColors: { [key: string]: 'blue' | 'red' | 'green' | 'yellow' } = {
        'Eslatma': 'blue',
        'To\'lov': 'red',
        'Tabrik': 'green',
        'Aksiya': 'yellow'
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(template.content);
        console.log("Shablon nusxalandi");
    };

    return (
        <Card>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-gray-800">{template.title}</h3>
                    <Badge color={categoryColors[template.category] || 'gray'}>{template.category}</Badge>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(template)}><Edit size={16}/></Button>
                    <Button variant="ghost" size="sm" onClick={handleCopy}><Copy size={16}/></Button>
                </div>
            </div>
            <p className="mt-4 text-gray-600 bg-gray-50 p-3 rounded-md">{template.content}</p>
        </Card>
    );
};

const BulkSend: React.FC = () => {
    const { messageTemplates, patients, appointments, getPatientDebt } = useData();
    const [selectedTemplateId, setSelectedTemplateId] = useState('');
    const [targetGroup, setTargetGroup] = useState('all');
    const [isModalOpen, setModalOpen] = useState(false);
    const [generatedMessages, setGeneratedMessages] = useState<Array<{ patient: Patient, message: string }>>([]);

    const handleGenerate = () => {
        const template = messageTemplates.find(t => t.id === selectedTemplateId);
        if (!template) {
            alert("Iltimos, shablon tanlang.");
            return;
        }

        let targetPatients: Patient[] = [];
        const today = new Date();
        const todayMonth = today.getMonth();
        const todayDate = today.getDate();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        switch (targetGroup) {
            case 'all':
                targetPatients = patients;
                break;
            case 'birthdays':
                targetPatients = patients.filter(p => {
                    const birthDate = new Date(p.birthDate);
                    return birthDate.getMonth() === todayMonth && birthDate.getDate() === todayDate;
                });
                break;
            case 'reminders':
                const tomorrowAppointments = appointments.filter(a => new Date(a.date).toDateString() === tomorrow.toDateString());
                const patientIds = new Set(tomorrowAppointments.map(a => a.patientId));
                targetPatients = patients.filter(p => patientIds.has(p.id));
                break;
            case 'debtors':
                targetPatients = patients.filter(p => getPatientDebt(p.id) > 0);
                break;
            default:
                targetPatients = [];
        }

        const messages = targetPatients.map(patient => {
            let message = template.content.replace(/\[BEMOR_ISMI\]/g, patient.fullName);
            if (targetGroup === 'reminders') {
                const appointment = appointments.find(a => a.patientId === patient.id && new Date(a.date).toDateString() === tomorrow.toDateString());
                if (appointment) {
                    message = message.replace(/\[SANA\]/g, new Date(appointment.date).toLocaleDateString('uz-UZ'));
                    message = message.replace(/\[VAQT\]/g, appointment.time);
                }
            }
            if (targetGroup === 'debtors') {
                const debt = getPatientDebt(patient.id);
                message = message.replace(/\[SUMMA\]/g, formatCurrency(debt));
            }
            return { patient, message };
        });

        setGeneratedMessages(messages);
        setModalOpen(true);
    };

    return (
        <Card title="Ommaviy xabar yuborish">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Shablonni tanlang</label>
                    <select
                        value={selectedTemplateId}
                        onChange={(e) => setSelectedTemplateId(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md"
                    >
                        <option value="">-- Tanlang --</option>
                        {messageTemplates.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Qabul qiluvchilar guruhi</label>
                    <select
                        value={targetGroup}
                        onChange={(e) => setTargetGroup(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-md"
                    >
                        <option value="all">Barcha bemorlar</option>
                        <option value="birthdays">Bugun tug'ilgan kunlar</option>
                        <option value="reminders">Ertangi uchrashuvlar</option>
                        <option value="debtors">Qarzdorlar</option>
                    </select>
                </div>
                <Button onClick={handleGenerate} disabled={!selectedTemplateId}>
                    <Send size={16} className="mr-2" />
                    Xabarlarni Yaratish
                </Button>
            </div>
             <ManualBulkSendModal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                title="Xabarlarni yuborish"
                targets={generatedMessages}
            />
        </Card>
    );
};

const Messages: React.FC = () => {
    const { messageTemplates } = useData();
    const [templateModalOpen, setTemplateModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);

    const handleAddNewTemplate = () => {
        setEditingTemplate(null);
        setTemplateModalOpen(true);
    };

    const handleEditTemplate = (template: MessageTemplate) => {
        setEditingTemplate(template);
        setTemplateModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-800">Xabarlar</h1>
                <Button onClick={handleAddNewTemplate}>
                    <Plus size={20} className="mr-2"/> Yangi shablon
                </Button>
            </div>
            
            <BulkSend />
            
            <h2 className="text-xl font-bold text-gray-700 pt-4 border-t">Mavjud shablonlar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {messageTemplates.length > 0 ? messageTemplates.map(template => (
                    <TemplateCard key={template.id} template={template} onEdit={handleEditTemplate} />
                )) : (
                    <p className="text-gray-500 md:col-span-2 text-center py-8">Hali shablonlar yaratilmagan.</p>
                )}
            </div>
            
            <TemplateFormModal 
                isOpen={templateModalOpen}
                onClose={() => setTemplateModalOpen(false)}
                template={editingTemplate}
            />
        </div>
    );
};

export default Messages;