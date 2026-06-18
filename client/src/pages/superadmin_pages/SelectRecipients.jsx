import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Select from "react-select";
import globalBackendRoute from "../../config/Config";

const SelectRecipients = () => {
  const [userList, setUserList] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmails = async () => {
      try {
        const res = await axios.get(`${globalBackendRoute}/api/emails`);
        const options = res.data.map((user) => ({
          value: user.email,
          label: `${user.name} (${user.email})`,
        }));
        setUserList(options);
        console.log("✅ Emails loaded:", options);
      } catch (err) {
        console.error("❌ Email fetch error:", err);
        toast.error("Failed to load email list.");
      }
    };
    fetchEmails();
  }, []);

  const handleChange = (selected) => {
    if (selected.length <= 5) {
      setSelectedOptions(selected);
    } else {
      toast.warning("You can select up to 5 recipients.");
    }
  };

  const handleSubmit = async () => {
    if (selectedOptions.length < 1 || selectedOptions.length > 5) {
      toast.warning("Please select between 1 and 5 recipients.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("User not logged in.");
      return;
    }

    const selectedEmails = selectedOptions.map((opt) => opt.value);
    const payload = {
      recipients: selectedEmails,
      liveLocation: {
        latitude: "12.9716",
        longitude: "77.5946",
        mapUrl: "https://maps.google.com/?q=12.9716,77.5946",
      },
    };

    try {
      setLoading(true);
      const res = await axios.post(
        `${globalBackendRoute}/api/store-share-info`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200) {
        toast.success("Information saved successfully.");
        localStorage.setItem(
          "selectedRecipients",
          JSON.stringify(selectedEmails)
        );
        navigate("/share-info");
      } else {
        toast.error("Unexpected response from server.");
      }
    } catch (error) {
      console.error("❌ Axios error:", error);
      toast.error(error.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h2 className="text-2xl font-bold mb-4 text-center">
        Select 1–5 People to Share Info With
      </h2>

      <Select
        isMulti
        options={userList}
        value={selectedOptions}
        onChange={handleChange}
        className="mb-4"
        placeholder="Select recipients..."
      />

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 w-full disabled:opacity-50"
      >
        {loading ? "Saving..." : "Submit & Share Info"}
      </button>
    </div>
  );
};

export default SelectRecipients;
