
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

import Room from './models/Room.js';
import Customer from './models/Customer.js';
import bookingRoutes from './routes/bookingRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

// HOME ROUTE
app.get('/', (req, res) => {
    res.send('Hotel Management System API is running...');
});

// ================= ROOM APIs =================

// CREATE ROOM
app.post('/api/rooms', async (req, res) => {
    try {
        const room = new Room(req.body);
        const savedRoom = await room.save();

        res.status(201).json(savedRoom);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Room number already exists'
            });
        }

        res.status(400).json({ message: err.message });
    }
});

// GET ALL ROOMS
app.get('/api/rooms', async (req, res) => {
    try {
        const filter = {};

        if (req.query.status) filter.status = req.query.status;
        if (req.query.roomType) filter.roomType = req.query.roomType;

        const rooms = await Room.find(filter).sort({ createdAt: -1 });

        res.json(rooms);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET ROOM BY ID
app.get('/api/rooms/:id', async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json(room);
    } catch (err) {
        res.status(400).json({ message: 'Invalid room ID' });
    }
});

// UPDATE ROOM
app.put('/api/rooms/:id', async (req, res) => {
    try {
        const updatedRoom = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedRoom) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json(updatedRoom);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Room number already exists'
            });
        }

        res.status(400).json({ message: err.message });
    }
});

// DELETE ROOM
app.delete('/api/rooms/:id', async (req, res) => {
    try {
        const deletedRoom = await Room.findByIdAndDelete(req.params.id);

        if (!deletedRoom) {
            return res.status(404).json({ message: 'Room not found' });
        }

        res.json({
            message: 'Room deleted successfully',
            room: deletedRoom
        });
    } catch (err) {
        res.status(400).json({ message: 'Invalid room ID' });
    }
});

// ================= CUSTOMER APIs =================

// CREATE CUSTOMER
app.post('/api/customers', async (req, res) => {
    try {
        const customer = new Customer(req.body);
        const savedCustomer = await customer.save();

        res.status(201).json(savedCustomer);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Customer with this email already exists'
            });
        }

        res.status(400).json({ message: err.message });
    }
});

// GET ALL CUSTOMERS
app.get('/api/customers', async (req, res) => {
    try {
        const filter = {};

        if (req.query.idProofType) {
            filter.idProofType = req.query.idProofType;
        }

        if (req.query.search) {
            const regex = new RegExp(req.query.search.trim(), 'i');

            filter.$or = [
                { customerName: regex },
                { email: regex },
                { phone: regex }
            ];
        }

        const customers = await Customer.find(filter)
            .sort({ createdAt: -1 });

        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET CUSTOMER BY ID
app.get('/api/customers/:id', async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json(customer);
    } catch (err) {
        res.status(400).json({ message: 'Invalid customer ID' });
    }
});

// UPDATE CUSTOMER
app.put('/api/customers/:id', async (req, res) => {
    try {
        const updatedCustomer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedCustomer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json(updatedCustomer);
    } catch (err) {
        if (err.code === 11000) {
            return res.status(400).json({
                message: 'Customer with this email already exists'
            });
        }

        res.status(400).json({ message: err.message });
    }
});

// DELETE CUSTOMER
app.delete('/api/customers/:id', async (req, res) => {
    try {
        const deletedCustomer = await Customer.findByIdAndDelete(
            req.params.id
        );

        if (!deletedCustomer) {
            return res.status(404).json({ message: 'Customer not found' });
        }

        res.json({
            message: 'Customer deleted successfully',
            customer: deletedCustomer
        });
    } catch (err) {
        res.status(400).json({ message: 'Invalid customer ID' });
    }
});

// ================= BOOKING APIs =================

app.use('/api/bookings', bookingRoutes);

// ================= DATABASE CONNECTION =================

if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is missing in .env file');
    process.exit(1);
}

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection error:', err.message);
    });
