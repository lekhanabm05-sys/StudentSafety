const User = require("../models/UserModel");
const SharedInfo = require("../models/SharedInfoModel");
const nodemailer = require("nodemailer");

// ✅ Helper to send email using Promises
const sendEmail = (email, subject, message) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL,
    to: email,
    subject,
    text: message,
  };

  return new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.error(`❌ Failed to send to ${email}:`, err);
        reject(err);
      } else {
        console.log(`✅ Email sent to ${email}:`, info.response);
        resolve(info);
      }
    });
  });
};

const storeSharedInfo = async (req, res) => {
  try {
    const userId = req.user.id;
    const { liveLocation, recipients } = req.body;

    if (!recipients || recipients.length < 1 || recipients.length > 5) {
      return res.status(400).json({
        message: "Please select between 1 and 5 recipient emails.",
      });
    }

    const sender = await User.findById(userId);
    if (!sender) return res.status(404).json({ message: "Sender not found" });

    const snapshotOfSenderInfo = {
      name: sender.name,
      email: sender.email,
      phone: sender.phone || "N/A",
      address: sender.address || {},
    };

    const sharedInfo = new SharedInfo({
      sender: userId,
      liveLocation,
      recipients,
      snapshotOfSenderInfo,
    });

    await sharedInfo.save();

    res.status(200).json({ message: "Shared info stored successfully." });
  } catch (error) {
    console.error("Shared info store error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};

const getAllSharedInfo = async (req, res) => {
  try {
    const records = await SharedInfo.find().populate("sender", "name email");
    res.status(200).json(records);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch shared info" });
  }
};

const notifyRecipients = async (req, res) => {
  try {
    const { recipients, liveLocation } = req.body;
    const user = await User.findById(req.user.id).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });

    if (!recipients || recipients.length < 1 || recipients.length > 5) {
      return res.status(400).json({ message: "Select between 1 and 5 recipients." });
    }

    console.log("📧 Will notify recipients:", recipients);

    const messageBody = `
🔐 Emergency Info Shared by ${user.name}:
Name: ${user.name}
Email: ${user.email}
Phone: ${user.phone || "Not provided"}
Location: ${liveLocation?.mapUrl || "N/A"}
⏰ Time: ${new Date().toLocaleString()}
`;

    // ✅ Parallel emails
    await Promise.all(
      recipients.map(email => sendEmail(email, "Emergency Info Shared", messageBody))
    );

    res.status(200).json({ message: "All emails sent successfully." });
  } catch (error) {
    console.error("❌ Failed to send emails:", error);
    res.status(500).json({ message: "Email sending failed." });
  }
};

module.exports = {
  storeSharedInfo,
  getAllSharedInfo,
  notifyRecipients,
};
