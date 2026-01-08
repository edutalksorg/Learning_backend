const { pool } = require('../config/database');

class Registration {
    // Create a new registration
    static async create(registrationData) {
        const { name, phone, email, grade, state, board, course, sessionMode } = registrationData;

        const query = `
            INSERT INTO registrations (name, phone, email, grade, state, board, course, session_mode)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
        `;

        const values = [name, phone, email, grade, state || null, board || null, course || null, sessionMode || 'offline'];

        try {
            const result = await pool.query(query, values);
            return result.rows[0];
        } catch (error) {
            console.error('Error creating registration:', error);
            throw error;
        }
    }

    // Get all registrations with pagination
    static async getAll(limit = 50, offset = 0) {
        const query = `
            SELECT * FROM registrations
            ORDER BY created_at DESC
            LIMIT $1 OFFSET $2;
        `;

        try {
            const result = await pool.query(query, [limit, offset]);
            return result.rows;
        } catch (error) {
            console.error('Error fetching registrations:', error);
            throw error;
        }
    }

    // Get registration by ID
    static async getById(id) {
        const query = 'SELECT * FROM registrations WHERE id = $1;';

        try {
            const result = await pool.query(query, [id]);
            return result.rows[0];
        } catch (error) {
            console.error('Error fetching registration by ID:', error);
            throw error;
        }
    }

    // Get registrations by session mode
    static async getBySessionMode(sessionMode) {
        const query = `
            SELECT * FROM registrations
            WHERE session_mode = $1
            ORDER BY created_at DESC;
        `;

        try {
            const result = await pool.query(query, [sessionMode]);
            return result.rows;
        } catch (error) {
            console.error('Error fetching registrations by session mode:', error);
            throw error;
        }
    }

    // Get total count
    static async getCount() {
        const query = 'SELECT COUNT(*) FROM registrations;';

        try {
            const result = await pool.query(query);
            return parseInt(result.rows[0].count);
        } catch (error) {
            console.error('Error getting registration count:', error);
            throw error;
        }
    }

    // Check if email already exists
    static async checkEmailExists(email) {
        const query = 'SELECT id FROM registrations WHERE email = $1 LIMIT 1;';

        try {
            const result = await pool.query(query, [email]);
            return result.rows.length > 0;
        } catch (error) {
            console.error('Error checking email existence:', error);
            throw error;
        }
    }

    // Check if phone already exists
    static async checkPhoneExists(phone) {
        const query = 'SELECT id FROM registrations WHERE phone = $1 LIMIT 1;';

        try {
            const result = await pool.query(query, [phone]);
            return result.rows.length > 0;
        } catch (error) {
            console.error('Error checking phone existence:', error);
            throw error;
        }
    }
}

module.exports = Registration;
