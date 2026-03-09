import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ExploreGarden.css";

function PlantList() {
  const [plants, setPlants] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get("http://localhost:5000/plants")
      .then((res) => setPlants(res.data))
      .catch((err) => console.error("Error fetching plants:", err));
  }, []);

  return (
    <div className="page-container">
      {/* Heading */}
      <div className="heading">
        <p>Explore Our Botanical Garden</p>
      </div>

      {/* Plant Cards */}
      <div className="plants-grid">
        {plants.map((plant) => (
          <div
            key={plant.id}
            className="plant-card"
            onClick={() => navigate(`/plant/${plant.id}`)}
          >
            <div className="img-card">
              <img
                src={plant.image_path}
                alt={plant.common_name}
                className="card-img"
              />
            </div>

            {/* ✅ Plant Name */}
            <p className="plant-name">
              {plant.common_name}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlantList;
