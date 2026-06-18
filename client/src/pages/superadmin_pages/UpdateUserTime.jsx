// Example: UpdateUserTime.jsx (only accessible to superadmins)

import React, { useState, useEffect } from "react";
import axios from "axios";
import globalBackendRoute from "../../config/Config";
import { toast } from "react-toastify";

const UpdateUserTime = () => {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [newLimit, setNewLimit] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${globalBackendRoute}/api/all-users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data || []);
    };
    fetchUsers();
  }, []);

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${globalBackendRoute}/api/update-time-limit`,
        { newLimit, userId: selectedUserId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.status === 200) {
        toast.success("Time limit updated!");
        setNewLimit("");
      }
    } catch (err) {
      console.error("Update failed", err);
      toast.error("Failed to update time limit.");
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-4">Set User View Time</h2>

      <select
        onChange={(e) => setSelectedUserId(e.target.value)}
        className="w-full mb-3 p-2 border rounded"
      >
        <option value="">-- Select User --</option>
        {users.map((u) => (
          <option key={u._id} value={u._id}>
            {u.name} ({u.email})
          </option>
        ))}
      </select>

      <input
        type="number"
        placeholder="Time in minutes"
        value={newLimit}
        onChange={(e) => setNewLimit(e.target.value)}
        className="w-full mb-3 p-2 border rounded"
      />

      <button
        onClick={handleUpdate}
        disabled={!selectedUserId || !newLimit}
        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
      >
        Update Time Limit
      </button>
    </div>
  );
};

export default UpdateUserTime;
