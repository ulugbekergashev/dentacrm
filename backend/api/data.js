const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { authMiddleware, superadminMiddleware } = require('./middleware');

const router = express.Router();

// Middleware to protect all routes in this file
router.use(authMiddleware);

// --- MAIN DATA FETCH ENDPOINT ---
// GET /api/data
router.get('/data', (req, res) => {
    const db = req.db;
    const user = req.user;

    if (user.role === 'superadmin') {
        res.json({
            clinics: db.get('clinics').value(),
            patients: db.get('patients').value(),
            doctors: db.get('doctors').value(),
            users: db.get('users').filter(u => u.role !== 'superadmin').value(),
            clinicPayments: db.get('clinicPayments').value(),
            subscriptionHistory: db.get('subscriptionHistory').value(),
        });
    } else {
        const clinicId = user.clinicId;
        if (!clinicId) {
            return res.status(403).json({ message: "Foydalanuvchi klinikaga biriktirilmagan" });
        }
        
        const clinicServices = db.get('services').filter(s => s.id.startsWith(`SER-${clinicId.slice(-1).toUpperCase()}`)).value();

        res.json({
            clinic: db.get('clinics').find({ id: clinicId }).value(),
            patients: db.get('patients').filter({ clinicId }).value(),
            appointments: db.get('appointments').filter({ clinicId }).value(),
            doctors: db.get('doctors').filter({ clinicId }).value(),
            treatments: db.get('treatments').filter({ clinicId }).value(),
            users: db.get('users').filter({ clinicId }).value(),
            services: clinicServices,
            clinicInfo: db.get('clinicInfos').get(clinicId).value(),
            messageTemplates: db.get('messageTemplates').value(),
        });
    }
});


// --- PATIENT ROUTES ---
// POST /api/patients
router.post('/patients', (req, res) => {
    const newPatientData = req.body;
    const newPatient = {
        id: `PAT-${uuidv4().slice(0, 4)}`,
        clinicId: req.user.clinicId,
        createdAt: new Date().toISOString(),
        dentalChart: {},
        ...newPatientData
    };
    req.db.get('patients').unshift(newPatient).write();
    res.status(201).json(newPatient);
});

// PUT /api/patients/:id
router.put('/patients/:id', (req, res) => {
    const updatedPatient = req.db.get('patients').find({ id: req.params.id }).assign(req.body).write();
    res.json(updatedPatient);
});

// PUT /api/patients/:id/dental-chart
router.put('/patients/:id/dental-chart', (req, res) => {
    const { dentalChart } = req.body;
    const patient = req.db.get('patients').find({ id: req.params.id });
    if (patient.value()) {
        patient.assign({ dentalChart }).write();
        res.json(patient.value());
    } else {
        res.status(404).json({ message: "Bemor topilmadi" });
    }
});


// --- APPOINTMENT ROUTES ---
router.post('/appointments', (req, res) => {
    const newAppointment = {
        id: `APP-${uuidv4().slice(0,4)}`,
        clinicId: req.user.clinicId,
        ...req.body
    };
    req.db.get('appointments').push(newAppointment).write();
    res.status(201).json(newAppointment);
});

router.put('/appointments/:id', (req, res) => {
    const updated = req.db.get('appointments').find({ id: req.params.id }).assign(req.body).write();
    res.json(updated);
});


// --- TREATMENT ROUTES ---
router.post('/treatments', (req, res) => {
    const newTreatment = {
        id: `TRT-${uuidv4().slice(0,4)}`,
        clinicId: req.user.clinicId,
        ...req.body
    };
    req.db.get('treatments').unshift(newTreatment).write();
    res.status(201).json(newTreatment);
});

// --- CLINIC INFO & SERVICES ---
router.put('/clinic-info', (req, res) => {
    req.db.get('clinicInfos').set(req.user.clinicId, req.body).write();
    res.json(req.body);
});

router.post('/services', (req, res) => {
    const newService = { id: `SER-${uuidv4().slice(0,4)}`, ...req.body };
    req.db.get('services').push(newService).write();
    res.status(201).json(newService);
});

// --- MESSAGE TEMPLATES ---
router.post('/message-templates', (req, res) => {
    const newTemplate = { id: `TPL-${uuidv4().slice(0,4)}`, ...req.body };
    req.db.get('messageTemplates').push(newTemplate).write();
    res.status(201).json(newTemplate);
});

router.put('/message-templates/:id', (req, res) => {
    const updated = req.db.get('messageTemplates').find({ id: req.params.id }).assign(req.body).write();
    res.json(updated);
});


// ===============================================
// --- SUPERADMIN ONLY ROUTES ---
// ===============================================
router.use(superadminMiddleware);

// GET /api/data/clinic-users/:clinicId
router.get('/data/clinic-users/:clinicId', (req, res) => {
    const users = req.db.get('users').filter({ clinicId: req.params.clinicId }).value();
    res.json(users);
});

// POST /api/users
router.post('/users', (req, res) => {
    const { password, ...userData } = req.body;
    const bcrypt = require('bcryptjs');
    if (!password) {
        return res.status(400).json({ message: "Parol talab qilinadi" });
    }
    const newUser = {
        id: `user-${uuidv4().slice(0,5)}`,
        avatar: '',
        ...userData,
        passwordHash: bcrypt.hashSync(password, 10)
    };
    req.db.get('users').push(newUser).write();
    if(newUser.role === 'doctor') {
        const newDoctor = {
            id: `DOC-${uuidv4().slice(0,3)}`,
            userId: newUser.id,
            clinicId: newUser.clinicId,
            fullName: newUser.fullName,
            specialty: 'Umumiy',
            phone: newUser.phone,
            workDays: [],
            workHours: '',
            status: 'active'
        };
        req.db.get('doctors').push(newDoctor).write();
    }
    res.status(201).json(newUser);
});

// PUT /api/users/:id
router.put('/users/:id', (req, res) => {
    const { password, ...userData } = req.body;
    const user = req.db.get('users').find({ id: req.params.id });
    if(user.value()){
        const dataToUpdate = { ...userData };
        if (password) {
            const bcrypt = require('bcryptjs');
            dataToUpdate.passwordHash = bcrypt.hashSync(password, 10);
        }
        user.assign(dataToUpdate).write();

        if (user.value().role === 'doctor') {
            const doctor = req.db.get('doctors').find({ userId: user.value().id });
            if(doctor.value()){
                doctor.assign({ fullName: user.value().fullName, phone: user.value().phone }).write();
            }
        }
        res.json(user.value());
    } else {
        res.status(404).json({ message: "Foydalanuvchi topilmadi" });
    }
});

// POST /api/clinics
router.post('/clinics', (req, res) => {
    const { name, plan } = req.body;
    const { planDetails } = require('../../types');
    const bcrypt = require('bcryptjs');
    
    const clinicId = `clinic-${uuidv4().slice(0,1)}`;
    const planInfo = planDetails[plan];
    const nextPaymentDate = new Date();
    nextPaymentDate.setDate(nextPaymentDate.getDate() + (planInfo.trialDays || 30));
    
    const newClinic = {
        id: clinicId,
        name: name,
        status: 'active',
        createdAt: new Date().toISOString(),
        subscription: {
            status: planInfo.trialDays ? 'trial' : 'active',
            plan: plan,
            nextPaymentDate: nextPaymentDate.toISOString(),
        },
    };
    req.db.get('clinics').push(newClinic).write();
    
    const adminUsername = `admin@${name.toLowerCase().replace(/\s/g, '')}.com`;
    const adminPass = `admin@${name.toLowerCase().replace(/\s/g, '')}123`;
    const newAdmin = {
        id: `user-${uuidv4().slice(0,5)}`,
        username: adminUsername,
        fullName: `${name} Admin`,
        role: 'admin',
        phone: '+998000000000',
        avatar: '',
        clinicId: clinicId,
        passwordHash: bcrypt.hashSync(adminPass, 10)
    };
    req.db.get('users').push(newAdmin).write();
    
    const historyEvent = {
        id: `HIST-${uuidv4().slice(0,3)}`,
        clinicId: clinicId,
        date: new Date().toISOString(),
        description: `Klinika "${name}" ro'yxatdan o'tdi (${planInfo.name} tarifi). Admin paroli: ${adminPass}`,
    };
    req.db.get('subscriptionHistory').push(historyEvent).write();

    res.status(201).json(newClinic);
});

// PUT /api/clinics/:id/subscription
router.put('/clinics/:id/subscription', (req, res) => {
    const { status, plan } = req.body;
    const { planDetails } = require('../../types');
    const clinic = req.db.get('clinics').find({ id: req.params.id });

    if (clinic.value()) {
        let description = `Klinika "${clinic.value().name}" uchun o'zgarish: `;
        const sub = clinic.value().subscription;
        if (plan) {
            sub.plan = plan;
            description += `tarif "${planDetails[plan].name}" ga o'zgartirildi. `;
        }
        if (status) {
            sub.status = status;
            description += `holat "${status}" ga o'zgartirildi.`;
        }
        clinic.assign({ subscription: sub }).write();
        
        req.db.get('subscriptionHistory').unshift({
            id: `HIST-${uuidv4().slice(0,3)}`,
            clinicId: req.params.id,
            date: new Date().toISOString(),
            description,
        }).write();
        
        res.json(clinic.value());
    } else {
        res.status(404).json({ message: "Klinika topilmadi" });
    }
});

// POST /api/clinics/:id/mark-paid
router.post('/clinics/:id/mark-paid', (req, res) => {
    const { planDetails } = require('../../types');
    const clinic = req.db.get('clinics').find({ id: req.params.id });

    if (clinic.value()) {
        const plan = planDetails[clinic.value().subscription.plan];
        const nextPaymentDate = new Date();
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

        const sub = clinic.value().subscription;
        sub.status = 'active';
        sub.nextPaymentDate = nextPaymentDate.toISOString();
        clinic.assign({ subscription: sub }).write();

        const newPayment = {
            id: `PAY-${uuidv4().slice(0,2)}`,
            clinicId: clinic.value().id,
            clinicName: clinic.value().name,
            amount: plan.price,
            paymentDate: new Date().toISOString(),
            plan: clinic.value().subscription.plan,
            status: 'paid',
        };
        req.db.get('clinicPayments').unshift(newPayment).write();

        const formatCurrency = (amount) => new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', minimumFractionDigits: 0 }).format(amount);
        req.db.get('subscriptionHistory').unshift({
            id: `HIST-${uuidv4().slice(0,3)}`,
            clinicId: req.params.id,
            date: new Date().toISOString(),
            description: `${formatCurrency(plan.price)} miqdorida to'lov qilindi. Keyingi to'lov sanasi: ${nextPaymentDate.toLocaleDateString('uz-UZ')}.`,
        }).write();

        res.json(clinic.value());
    } else {
        res.status(404).json({ message: "Klinika topilmadi" });
    }
});


module.exports = router;
