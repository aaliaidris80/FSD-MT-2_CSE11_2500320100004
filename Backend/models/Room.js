
import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      unique: true,
      trim: true,
    },
    roomType: {
      type: String,
      required: [true, "Room type is required"],
      enum: {
        values: ["Single", "Double", "Twin", "Deluxe", "Suite"],
        message: "Room type must be Single, Double, Twin, Deluxe or Suite",
      },
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    status: {
      type: String,
      enum: {
        values: ["Available", "Booked", "Maintenance"],
        message: "Status must be Available, Booked or Maintenance",
      },
      default: "Available",
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price cannot be negative"],
    },
  },
  { timestamps: true }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;
