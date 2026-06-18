import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import globalBackendRoute from "../../config/Config";

const ShareInfo = () => {
  const [liveLocation, setLiveLocation] = useState("");
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("selectedRecipients");
    console.log("📦 localStorage selectedRecipients:", stored);

    if (!stored) {
      toast.error("No recipients selected.");
      return;
    }

    const parsed = JSON.parse(stored);
    setSelectedEmails(parsed);
    console.log("✅ Recipients loaded in ShareInfo:", parsed);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const mapUrl = `https://www.google.com/maps?q=${position.coords.latitude},${position.coords.longitude}`;
        setLiveLocation(mapUrl);
      },
      (err) => {
        console.error("Location error:", err);
        toast.error("Failed to fetch location.");
      }
    );
  }, []);

  const handleSend = async () => {
    if (selectedEmails.length < 1) {
      toast.warning("Please select at least 1 recipient.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please log in to send.");
      return;
    }

    const payload = {
      recipients: selectedEmails,
      liveLocation: { mapUrl: liveLocation },
    };

    console.log("📤 Payload for email sending:", payload);

    try {
      setLoading(true);
      const res = await axios.post(
        `${globalBackendRoute}/api/notify-recipients`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200) {
        toast.success("Info sent successfully!");
      } else {
        toast.error("Unexpected server response.");
      }
    } catch (err) {
      console.error("Notify error:", err);
      toast.error(err.response?.data?.message || "Failed to send info.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h2 className="text-2xl font-bold mb-4">Send Your Info</h2>

      <p className="mb-2 font-semibold">Recipients:</p>
      <ul className="mb-4 list-disc list-inside text-sm text-gray-700">
        {selectedEmails.map((email) => (
          <li key={email}>{email}</li>
        ))}
      </ul>

      <p className="mb-4">
        📍 <strong>Live Location:</strong>{" "}
        {liveLocation ? (
          <a
            href={liveLocation}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 underline"
          >
            View on Map
          </a>
        ) : (
          "Fetching..."
        )}
      </p>

      <button
        onClick={handleSend}
        disabled={loading}
        className="bg-red-600 text-white px-6 py-2 rounded hover:bg-red-700 disabled:opacity-50"
      >
        {loading ? "Sending..." : "Send My Info"}
      </button>
    </div>
  );
};

export default ShareInfo;
