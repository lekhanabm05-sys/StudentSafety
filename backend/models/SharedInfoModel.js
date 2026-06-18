const mongoose = require("mongoose");

const sharedInfoSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  liveLocation: {
    latitude: { type: String },
    longitude: { type: String },
    mapUrl: { type: String }, // optional Google Maps link
  },
  snapshotOfSenderInfo: {
    name: { type: String },
    email: { type: String },
    phone: { type: String },
    address: {
      street: { type: String },
      city: { type: String },
      state: { type: String },
      postalCode: { type: String },
      country: { type: String },
    },
  },
  recipients: {
    type: [String], // array of emails
    required: true,
    validate: [(arr) => arr.length >= 1, "Atlest one email is required."],
  },
  sharedAt: {
    type: Date,
    default: Date.now,
  },
});

const SharedInfo = mongoose.model("SharedInfo", sharedInfoSchema);

module.exports = SharedInfo;
