const bcrypt = require('bcryptjs');

// We have to redefine the mock data here because Node's require can't handle TypeScript files directly.
// In a real project, this might be a shared JSON file or a different setup.

const generateInitialData = () => {
    // --- IDS ---
    const SUPERADMIN_ID = 'user-superadmin';
    const CLINIC_A_ID = 'clinic-a';
    const CLINIC_B_ID = 'clinic-b';
    const ADMIN_A_ID = 'user-admin-a';
    const DOCTOR_A1_ID = 'user-doctor-a1';
    const DOCTOR_A2_ID = 'user-doctor-a2';
    const ADMIN_B_ID = 'user-admin-b';
    const DOCTOR_B1_ID = 'user-doctor-b1';

    // Helper to generate dates
    const daysAgo = (days) => {
        const date = new Date();
        date.setDate(date.getDate() - days);
        return date.toISOString();
    };

    const futureDate = (days) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date.toISOString().split('T')[0];
    };

    const hashPassword = (password) => bcrypt.hashSync(password, 10);

    const MOCK_USERS = [
        { id: SUPERADMIN_ID, username: 'superadmin@dentacrm.com', fullName: "Super Admin", role: 'superadmin', phone: '+998901234567', avatar: '', password: 'superadmin123' },
        // Clinic A
        { id: ADMIN_A_ID, username: 'admin@nurstom.com', fullName: "Alisher Valiev", role: 'admin', phone: '+998911112233', avatar: '', clinicId: CLINIC_A_ID, password: 'admin123' },
        { id: DOCTOR_A1_ID, username: 'kamola@nurstom.com', fullName: "Kamola Akramova", role: 'doctor', phone: '+998912223344', avatar: '', clinicId: CLINIC_A_ID, password: 'kamola123' },
        { id: DOCTOR_A2_ID, username: 'rustam@nurstom.com', fullName: "Rustam Karimov", role: 'doctor', phone: '+998913334455', avatar: '', clinicId: CLINIC_A_ID, password: 'rustam123' },
        // Clinic B
        { id: ADMIN_B_ID, username: 'admin@shifodent.com', fullName: "Dilnoza Saidova", role: 'admin', phone: '+998931234567', avatar: '', clinicId: CLINIC_B_ID, password: 'admin123' },
        { id: DOCTOR_B1_ID, username: 'bahodir@shifodent.com', fullName: "Bahodir Yusupov", role: 'doctor', phone: '+998932345678', avatar: '', clinicId: CLINIC_B_ID, password: 'bahodir123' }
    ];

    const usersWithHashedPasswords = MOCK_USERS.map(({ password, ...user }) => ({
        ...user,
        passwordHash: hashPassword(password),
    }));

    const data = {
        users: usersWithHashedPasswords,
        clinics: [
            {
                id: CLINIC_A_ID,
                name: "Nur Stom",
                status: 'active',
                createdAt: daysAgo(120),
                subscription: { status: 'active', plan: 'premium', nextPaymentDate: futureDate(15) }
            },
            {
                id: CLINIC_B_ID,
                name: "Shifo Dent",
                status: 'active',
                createdAt: daysAgo(30),
                subscription: { status: 'trial', plan: 'bepul', nextPaymentDate: futureDate(5) }
            }
        ],
        doctors: [
            { id: 'DOC-1', userId: DOCTOR_A1_ID, clinicId: CLINIC_A_ID, fullName: "Kamola Akramova", specialty: "Terapevt", phone: '+998912223344', workDays: ['Mon', 'Wed', 'Fri'], workHours: '09:00-18:00', status: 'active' },
            { id: 'DOC-2', userId: DOCTOR_A2_ID, clinicId: CLINIC_A_ID, fullName: "Rustam Karimov", specialty: "Ortodont", phone: '+998913334455', workDays: ['Tue', 'Thu', 'Sat'], workHours: '09:00-18:00', status: 'active' },
            { id: 'DOC-3', userId: DOCTOR_B1_ID, clinicId: CLINIC_B_ID, fullName: "Bahodir Yusupov", specialty: "Jarroh", phone: '+998932345678', workDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], workHours: '10:00-19:00', status: 'active' },
        ],
        patients: [
            { id: 'PAT-001', clinicId: CLINIC_A_ID, fullName: 'Aziz Olimov', birthDate: '1990-05-15', phone: '+998991234501', address: "Toshkent, Yunusobod", createdAt: daysAgo(50), dentalChart: { '16': { status: 'caries' }, '26': { status: 'filling' } } },
            { id: 'PAT-002', clinicId: CLINIC_A_ID, fullName: 'Gulnora Ismoilova', birthDate: '1985-11-20', phone: '+998991234502', address: "Toshkent, Chilonzor", allergies: 'Penitsillin', createdAt: daysAgo(100), dentalChart: { '46': { status: 'missing' } } },
            { id: 'PAT-003', clinicId: CLINIC_B_ID, fullName: 'Sanjar Tursunov', birthDate: '2001-01-10', phone: '+998991234503', address: "Samarqand", createdAt: daysAgo(20), dentalChart: {} },
        ],
        appointments: [
            { id: 'APP-001', clinicId: CLINIC_A_ID, patientId: 'PAT-001', patientName: 'Aziz Olimov', doctorId: 'DOC-1', doctorName: "Kamola Akramova", date: futureDate(2), time: '10:00', duration: 30, type: "Ko'rik", status: 'pending', notes: "Tish toshlari bor" },
            { id: 'APP-002', clinicId: CLINIC_A_ID, patientId: 'PAT-002', patientName: 'Gulnora Ismoilova', doctorId: 'DOC-2', doctorName: "Rustam Karimov", date: futureDate(3), time: '14:30', duration: 60, type: 'Protez', status: 'confirmed' },
            { id: 'APP-003', clinicId: CLINIC_B_ID, patientId: 'PAT-003', patientName: 'Sanjar Tursunov', doctorId: 'DOC-3', doctorName: "Bahodir Yusupov", date: daysAgo(1), time: '11:00', duration: 45, type: 'Davolash', status: 'completed' },
        ],
        treatments: [
            { id: 'TRT-001', clinicId: CLINIC_A_ID, patientId: 'PAT-001', appointmentId: 'APP-PREV-1', doctorId: 'DOC-1', date: daysAgo(10), description: '26-tish, plomba', teeth: ['26'], amount: 350000, paid: 350000, paymentMethod: 'card' },
            { id: 'TRT-002', clinicId: CLINIC_A_ID, patientId: 'PAT-002', appointmentId: 'APP-PREV-2', doctorId: 'DOC-2', date: daysAgo(30), description: 'Konsultatsiya va reja', teeth: [], amount: 150000, paid: 0, paymentMethod: 'cash' },
            { id: 'TRT-003', clinicId: CLINIC_B_ID, patientId: 'PAT-003', appointmentId: 'APP-003', doctorId: 'DOC-3', date: daysAgo(1), description: 'Karies davolash', teeth: ['36'], amount: 400000, paid: 400000, paymentMethod: 'cash' },
        ],
        clinicInfos: {
            [CLINIC_A_ID]: { name: "Nur Stom", address: "Toshkent, A.Temur ko'chasi, 100", phone: '+998712345678', workHours: { start: '09:00', end: '19:00' }, logo: '' },
            [CLINIC_B_ID]: { name: "Shifo Dent", address: "Samarqand, Registon maydoni", phone: '+998662345678', workHours: { start: '08:30', end: '20:00' }, logo: '' }
        },
        services: [
            { id: 'SER-A1', name: "Konsultatsiya", price: 100000, duration: 30 },
            { id: 'SER-A2', name: "Plomba qo'yish", price: 350000, duration: 60 },
            { id: 'SER-A3', name: "Tish tozalash", price: 400000, duration: 45 },
            { id: 'SER-B1', name: "Konsultatsiya", price: 80000, duration: 20 },
            { id: 'SER-B2', name: "Karies davolash", price: 300000, duration: 50 },
        ],
        clinicPayments: [
            { id: 'PAY-01', clinicId: CLINIC_A_ID, clinicName: 'Nur Stom', amount: 800000, paymentDate: daysAgo(15), plan: 'premium', status: 'paid' }
        ],
        subscriptionHistory: [
            { id: 'HIST-01', clinicId: CLINIC_A_ID, date: daysAgo(15), description: "Tarif 'Premium' ga o'zgartirildi va to'lov qilindi." },
            { id: 'HIST-02', clinicId: CLINIC_A_ID, date: daysAgo(120), description: "Klinika ro'yxatdan o'tdi." },
            { id: 'HIST-03', clinicId: CLINIC_B_ID, date: daysAgo(30), description: "Klinika ro'yxatdan o'tdi (Bepul sinov)." },
        ],
        messageTemplates: [
            { id: 'TPL-01', title: "Uchrashuv haqida eslatma", category: "Eslatma", content: "Hurmatli [BEMOR_ISMI], sizni [SANA] kuni soat [VAQT]da Nur Stom klinikasida kutamiz. Kelishingizdan 15 daqiqa oldin kelishingizni so'raymiz." },
            { id: 'TPL-02', title: "Qarzdorlik haqida xabar", category: "To'lov", content: "Hurmatli [BEMOR_ISMI], Nur Stom klinikasidagi xizmatlar uchun [SUMMA] miqdorida qarzingiz mavjudligini eslatib o'tamiz. Iltimos, yaqin kunlarda to'lovni amalga oshiring." },
            { id: 'TPL-03', title: "Tug'ilgan kun tabrigi", category: "Tabrik", content: "Hurmatli [BEMOR_ISMI]! Nur Stom jamoasi nomidan sizni tug'ilgan kuningiz bilan tabriklaymiz! Sizga sog'lik va baxt tilaymiz. Shu munosabat bilan sizga keyingi davolash uchun 10% chegirma taqdim etamiz." },
        ]
    };

    return data;
};

module.exports = { generateInitialData };
