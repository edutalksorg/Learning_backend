const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');

// POST /api/registrations - Create new registration
router.post('/', async (req, res) => {
    const { name, phone, email, grade, state, board, course, sessionMode } = req.body;

    // Validation
    if (!name || !phone || !email || !grade) {
        return res.status(400).json({ error: 'Name, phone, email, and grade are required.' });
    }

    try {
        // Check if email already exists
        const emailExists = await Registration.checkEmailExists(email);
        if (emailExists) {
            return res.status(409).json({ error: 'Email already registered. Please use a different email address.' });
        }

        // Check if phone already exists
        const phoneExists = await Registration.checkPhoneExists(phone);
        if (phoneExists) {
            return res.status(409).json({ error: 'Phone number already registered. Please use a different phone number.' });
        }

        // Save to database
        const registration = await Registration.create({
            name,
            phone,
            email,
            grade,
            state,
            board,
            course,
            sessionMode
        });

        // Send email notification using FormSubmit (optional - don't fail if email fails)
        try {
            const emailResponse = await fetch("https://formsubmit.co/ajax/megamart.dvst@gmail.com", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    _subject: `New ${sessionMode === 'online' ? 'Online' : 'Offline'} Registration: ${name}`,
                    name: name,
                    phone: phone,
                    email: email,
                    grade: grade,
                    state: state || 'Not provided',
                    board: board || 'Not provided',
                    course: course || 'Not provided',
                    sessionMode: sessionMode || 'offline',
                    registrationId: registration.id,
                    registeredAt: new Date(registration.created_at).toLocaleString()
                })
            });

            if (emailResponse.ok) {
                console.log(`✅ Registration saved and email sent for ${name}`);
            } else {
                console.warn(`⚠️ Registration saved but email failed for ${name}`);
            }
        } catch (emailError) {
            console.warn(`⚠️ Registration saved but email failed for ${name}:`, emailError.message);
        }

        res.status(201).json({
            message: 'Registration successful!',
            registration: registration
        });
    } catch (error) {
        console.error('Error processing registration:', error);
        res.status(500).json({ error: 'Failed to process registration.' });
    }
});

// GET /api/registrations - Get all registrations
router.get('/', async (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const offset = parseInt(req.query.offset) || 0;

    try {
        const registrations = await Registration.getAll(limit, offset);
        const total = await Registration.getCount();

        res.status(200).json({
            registrations,
            total,
            limit,
            offset
        });
    } catch (error) {
        console.error('Error fetching registrations:', error);
        res.status(500).json({ error: 'Failed to fetch registrations.' });
    }
});

// GET /api/registrations/:id - Get registration by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        const registration = await Registration.getById(id);

        if (!registration) {
            return res.status(404).json({ error: 'Registration not found.' });
        }

        res.status(200).json(registration);
    } catch (error) {
        console.error('Error fetching registration:', error);
        res.status(500).json({ error: 'Failed to fetch registration.' });
    }
});

// GET /api/registrations/mode/:sessionMode - Get registrations by session mode
router.get('/mode/:sessionMode', async (req, res) => {
    const { sessionMode } = req.params;

    if (sessionMode !== 'online' && sessionMode !== 'offline') {
        return res.status(400).json({ error: 'Invalid session mode. Use "online" or "offline".' });
    }

    try {
        const registrations = await Registration.getBySessionMode(sessionMode);
        res.status(200).json(registrations);
    } catch (error) {
        console.error('Error fetching registrations by mode:', error);
        res.status(500).json({ error: 'Failed to fetch registrations.' });
    }
});

module.exports = router;
