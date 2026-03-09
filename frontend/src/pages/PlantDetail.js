import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "@google/model-viewer";
import "./ExploreGarden.css";   // Import external CSS

export default function PlantDetail() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`http://localhost:5000/plant/${id}`)
      .then(res => setPlant(res.data))
      .catch(err => console.error(err));
  }, [id]);

  if (!plant) return <p className="loading">Loading...</p>;

  return (
    <div className="detail-container">

      <h2>{plant.common_name}</h2>

      <div className="detail-content">
        {/* 3D Model */}
        <div className="model-card">
          {plant.model_path ? (
            <model-viewer
              src={plant.model_path}
              alt={plant.common_name}
              auto-rotate
              camera-controls
              class="model-viewer"
            />
          ) : (
            <p>No 3D Model</p>
          )}
        </div>

        {/* Plant Info */}
        <div className="info-card">
          <p><strong>Botanical Name:</strong> {plant.botanical_name}</p>
          <p><strong>Common Name:</strong> {plant.common_name}</p>
          <p><strong>Description:</strong> {plant.description}</p>
          <p><strong>Benefits:</strong> {plant.benefits}</p>
          <p><strong>Habitat & Cultivation:</strong> {plant.habitat || "N/A"}</p>
          <p><strong>Medicinal Uses:</strong> {plant.uses || "N/A"}</p>

          {/* Multimedia */}
          <div className="mt-4">
            <p className="font-bold">Multimedia:</p>
            {plant.extra_media ? (
              <img
                src={plant.extra_media}
                alt="media"
                className="card-img"
                style={{ width: "150px", height: "150px" }}
              />
            ) : (
              <p>No extra media available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
