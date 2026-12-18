const mongoose = require("mongoose");
const Room = require("../models/Room");

// Turn Mongoose errors into clean HTTP responses
const handleError = (res, error) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "Room number already exists" });
  }
  return res.status(500).json({ success: false, message: error.message });
};

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// POST /api/rooms  - create a room
exports.createRoom = async (req, res) => {
  try {
    const { roomNumber, roomType, capacity, status, pricePerNight } = req.body;
    const room = await Room.create({ roomNumber, roomType, capacity, status, pricePerNight });
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/rooms  - list all rooms (optional filters: ?status=Available&roomType=Suite)
exports.getRooms = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.roomType) filter.roomType = req.query.roomType;

    const rooms = await Room.find(filter).sort({ roomNumber: 1 });
    res.status(200).json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /api/rooms/:id  - get one room
exports.getRoomById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room id" });
    }
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, data: room });
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /api/rooms/:id  - update a room
exports.updateRoom = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room id" });
    }
    const { roomNumber, roomType, capacity, status, pricePerNight } = req.body;
    const room = await Room.findByIdAndUpdate(
      req.params.id,
      { roomNumber, roomType, capacity, status, pricePerNight },
      { new: true, runValidators: true } // fields left out of the body stay unchanged
    );
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, data: room });
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /api/rooms/:id  - delete a room
exports.deleteRoom = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid room id" });
    }
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }
    res.status(200).json({ success: true, message: "Room deleted successfully" });
  } catch (error) {
    handleError(res, error);
  }
};
