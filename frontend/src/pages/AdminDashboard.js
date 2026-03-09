import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Admin.css";

function AdminDashboard() {
  const [stats, setStats] = useState({ registered_users: 0 });
  const [plants, setPlants] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [newPlant, setNewPlant] = useState({
    common_name: "",
    botanical_name: "",
    description: "",
    benefits: "",
    image_path: ""
  });

  const [editPlantData, setEditPlantData] = useState({});
  const adminAuth = localStorage.getItem("adminAuth");

  // ================= LOGOUT =================
  const handleLogout = () => {
    localStorage.removeItem("adminAuth");
    window.location.href = "/auth"; // redirect to auth page
  };

  // ================= FETCH STATS =================
  const fetchStats = () => {
    axios
      .get("http://localhost:5000/api/admin/analytics", {
        headers: { "Admin-Auth": adminAuth }
      })
      .then((res) => {
        setStats({ registered_users: res.data.registered_users });
      })
      .catch(() => {
        alert("Session expired. Please login again.");
        handleLogout();
      });
  };

  // ================= FETCH PLANTS =================
  const fetchPlants = () => {
    axios
      .get("http://localhost:5000/api/admin/plants", {
        headers: { "Admin-Auth": adminAuth }
      })
      .then((res) => setPlants(res.data))
      .catch(() => {
        alert("Unauthorized access");
        handleLogout();
      });
  };

  useEffect(() => {
    fetchStats();
    fetchPlants();
  }, []);

  // ================= ADD PLANT =================
  const handleAddPlant = () => {
    axios
      .post("http://localhost:5000/api/admin/plants", newPlant, {
        headers: { "Admin-Auth": adminAuth }
      })
      .then(() => {
        setShowAddModal(false);
        setNewPlant({
          common_name: "",
          botanical_name: "",
          description: "",
          benefits: "",
          image_path: ""
        });
        fetchPlants();
      })
      .catch(() => alert("Error adding plant"));
  };

  // ================= EDIT PLANT =================
  const handleEditPlant = () => {
    axios
      .put(
        `http://localhost:5000/api/admin/plants/${editPlantData.id}`,
        editPlantData,
        { headers: { "Admin-Auth": adminAuth } }
      )
      .then(() => {
        setShowEditModal(false);
        fetchPlants();
      })
      .catch(() => alert("Error updating plant"));
  };

  return (
    <div className="dashboard-wrapper">

      {/* HEADER */}
      <div className="admin-header">
        <h2 className="dashboard-title">Admin Dashboard</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* USER COUNT BOX */}
      <div className="user-count-box">
        <h3>Total Registered Users</h3>
        <h1>{stats.registered_users}</h1>
      </div>

      {/* ADD BUTTON */}
      <div className="add-btn-container">
        <button className="add-btn" onClick={() => setShowAddModal(true)}>
          + Add New Plant
        </button>
      </div>

      {/* EDIT TITLE */}
      <h2 style={{ textAlign: "center", marginTop: "40px" }}>
        Edit Plant
      </h2>

      {/* PLANT GRID */}
      <div className="plant-grid">
        {plants.map((plant) => (
          <div
            key={plant.id}
            className="plant-card clickable-card"
            onClick={() => {
              setEditPlantData(plant);
              setShowEditModal(true);
            }}
          >
            <img
              src={plant.image_path}
              alt={plant.common_name}
              className="plant-img"
            />
            <h4>{plant.common_name}</h4>
            <p>{plant.botanical_name}</p>
          </div>
        ))}
      </div>

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>Add New Plant</h3>

            <input
              type="text"
              placeholder="Common Name"
              value={newPlant.common_name}
              onChange={(e) =>
                setNewPlant({ ...newPlant, common_name: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Botanical Name"
              value={newPlant.botanical_name}
              onChange={(e) =>
                setNewPlant({ ...newPlant, botanical_name: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Description"
              value={newPlant.description}
              onChange={(e) =>
                setNewPlant({ ...newPlant, description: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Benefits"
              value={newPlant.benefits}
              onChange={(e) =>
                setNewPlant({ ...newPlant, benefits: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Image URL"
              value={newPlant.image_path}
              onChange={(e) =>
                setNewPlant({ ...newPlant, image_path: e.target.value })
              }
            />

            <div className="modal-buttons">
              <button onClick={handleAddPlant}>Add</button>
              <button onClick={() => setShowAddModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h3>Edit Plant</h3>

            {/* IMAGE PREVIEW */}
            {editPlantData.image_path && (
              <img
                src={editPlantData.image_path}
                alt={editPlantData.common_name}
                className="preview-img"
              />
            )}

            <input
              type="text"
              value={editPlantData.common_name || ""}
              onChange={(e) =>
                setEditPlantData({
                  ...editPlantData,
                  common_name: e.target.value
                })
              }
            />
            <input
              type="text"
              value={editPlantData.botanical_name || ""}
              onChange={(e) =>
                setEditPlantData({
                  ...editPlantData,
                  botanical_name: e.target.value
                })
              }
            />
            <input
              type="text"
              value={editPlantData.description || ""}
              onChange={(e) =>
                setEditPlantData({
                  ...editPlantData,
                  description: e.target.value
                })
              }
            />
            <input
              type="text"
              value={editPlantData.benefits || ""}
              onChange={(e) =>
                setEditPlantData({
                  ...editPlantData,
                  benefits: e.target.value
                })
              }
            />
            <input
              type="text"
              value={editPlantData.image_path || ""}
              onChange={(e) =>
                setEditPlantData({
                  ...editPlantData,
                  image_path: e.target.value
                })
              }
            />

            <div className="modal-buttons">
              <button onClick={handleEditPlant}>Save</button>
              <button onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;