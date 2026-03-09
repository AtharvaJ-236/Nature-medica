import React, { useState } from "react";
import "./Wellness.css";

// Ayurvedic illness data
const illnessData = {
  "Fever ": {
    plants: ["Tulsi (Holy Basil)", "Neem", "Giloy (Guduchi)"],
    tips: [
      "Drink warm herbal teas with tulsi and ginger.",
      "Stay hydrated and rest well.",
      "Avoid cold and oily foods.",
    ],
  },
  "Cough ": {
    plants: ["Licorice (Mulethi)", "Turmeric", "Peppermint"],
    tips: [
      "Gargle with warm salt water.",
      "Take turmeric milk before sleeping.",
      "Inhale steam infused with mint leaves.",
    ],
  },
  "Indigestion ": {
    plants: ["Aloe Vera", "Triphala", "Ajwain (Carom Seeds)"],
    tips: [
      "Eat small, light meals.",
      "Drink warm water with ajwain.",
      "Avoid overeating and spicy foods.",
    ],
  },
  "Skin Issues ": {
    plants: ["Neem", "Aloe Vera", "Turmeric"],
    tips: [
      "Apply aloe vera gel directly to the skin.",
      "Use turmeric paste for natural healing.",
      "Maintain a clean diet, avoid junk food.",
    ],
  },
  "Immunity Deficiency ": {
    plants: ["Ashwagandha", "Tulsi", "Amla (Indian Gooseberry)"],
    tips: [
      "Start mornings with amla juice.",
      "Practice yoga and breathing exercises.",
      "Consume Ashwagandha in warm milk.",
    ],
  },
  "Headache ": {
    plants: ["Peppermint", "Ginger", "Brahmi"],
    tips: [
      "Massage forehead with peppermint oil.",
      "Drink ginger tea for relief.",
      "Practice deep breathing and meditation.",
    ],
  },
};

export default function WellnessGuide() {
  const [selectedIllness, setSelectedIllness] = useState("");

  return (
    <div className="page-wrapper">
      {/* Logo */}
        <h1 className="heading"> Ayurvedic Healing Guide</h1>

      <div className="illness-container">

        {/* Dropdown */}
        <div className="dropdown-section">
          <label htmlFor="illness">Select an Illness:</label>
          <select
            id="illness"
            value={selectedIllness}
            onChange={(e) => setSelectedIllness(e.target.value)}
          >
            <option value="">-- Choose an Illness --</option>
            {Object.keys(illnessData).map((illness) => (
              <option key={illness} value={illness}>
                {illness}
              </option>
            ))}
          </select>
        </div>

        {!selectedIllness && (
          <p style={{ marginTop: "20px", fontStyle: "italic" }}>
            Please select an illness to see recommended plants and tips.
          </p>
        )}

        {/* Info card */}
        {selectedIllness && illnessData[selectedIllness] && (
          <div className="info-card">
            <h2>{selectedIllness}</h2>

            <h3>🌱 Recommended Ayurvedic Plants:</h3>
            <ul>
              {illnessData[selectedIllness].plants.map((plant, idx) => (
                <li key={idx}>{plant}</li>
              ))}
            </ul>

            <h3>💡 Quick Recovery Tips:</h3>
            <ul>
              {illnessData[selectedIllness].tips.map((tip, idx) => (
                <li key={idx}>{tip}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
