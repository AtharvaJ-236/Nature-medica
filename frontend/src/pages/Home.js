import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Webcam from "react-webcam";
import axios from "axios";
import "@google/model-viewer";
import "./Home.css";

function HomePage() {

  const navigate = useNavigate();
  const webcamRef = useRef(null);

  const messages = [
    "Welcome To NatureMedica!",
    "Step Into the World of Medicinal Plants.",
    "Explore, Learn & Heal Naturally."
  ];

  const slides = [
    "/Slideshow1.jpg",
    "/Slideshow2.jpg",
    "/Slideshow3.jpg",
    "/Slideshow4.png"
  ];

  const [messageIndex, setMessageIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [plantOfDay, setPlantOfDay] = useState(null);
  const [categories, setCategories] = useState([]);
  const [popup, setPopup] = useState("");

  const [cameraOn, setCameraOn] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [scanResult, setScanResult] = useState(null);

  const handleLogout = () => { 
    localStorage.clear(); 
    setPopup("You are successfully logged out. Thank you for using NatureMedica!"); 
    setTimeout(() => { 
      setPopup(""); 
      navigate("/auth"); 
    }, 2000); 
  };

  /* Rotating Welcome Message */
  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % messages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  /* Slideshow */
  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  /* Fetch Plant of Day */
  useEffect(() => {
    axios.get("http://localhost:5000/api/plant-of-the-day")
      .then(res => setPlantOfDay(res.data))
      .catch(err => console.log(err));
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const capturePhoto = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    fetch(imageSrc)
      .then(res => res.blob())
      .then(blob => {
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
        setImageFile(file);
        setPreviewImage(imageSrc);
        setCameraOn(false);
      });
  };

  const handleScan = async () => {

    if (!imageFile) {
      setScanResult({ error: "Upload or capture image first" });
      return;
    }

    setScanResult({ loading: true });

    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      const response = await fetch("http://localhost:5000/api/scan-plant", {
        method: "POST",
        body: formData
      });

      const data = await response.json();
      setScanResult(data);

    } catch (error) {
      setScanResult({ error: "Backend not reachable" });
    }
  };

  return (
    <div className="homepage">

      {/* TOP BAR */}
      <div className="top-bar">
        <img src="/Logo.jpg" alt="logo" className="top-logo" />
        <div className="top-links"> 
          <span onClick={() => navigate("/About")}>About</span> 
          <span onClick={() => navigate("/Learning")}>Learning Hub</span> 
          <span onClick={handleLogout}>Logout</span> 
        </div> 
      </div>

      {/* WELCOME MESSAGE */}
      <div className="message-section">
        <h1>{messages[messageIndex]}</h1>
      </div>

      {/* SLIDESHOW + INTRO */}
      <div className="content-section">

        <div className="slideshow">
          <img src={slides[slideIndex]} alt="slide" />
        </div>

        <div className="intro-box">
          <h2>Discover The Healing Power of Nature</h2>
          <p>
            NatureMedica is an interactive platform that combines traditional herbal wisdom with modern digital tools to help users explore and understand medicinal plants. 
            It features 3D plant models, detailed information on uses and benefits, an AI-powered chatbot for guidance, and an Ayurvedic Healing Guide that recommends plants based on specific illnesses. 
            Designed for learners, researchers, and wellness seekers, NatureMedica bridges the gap between ancient knowledge and modern wellness.
          </p>
        </div>

      </div>

      <div className="nav-section"> 
        <button onClick={() => navigate("/plants")}>Explore Garden</button>  
        <button onClick={() => navigate("/Chatbot")}>Chatbot</button> 
        <button onClick={() => navigate("/dosha-checker")}>Dosha Checker</button>
        <button onClick={() => navigate("/wellness-guide")}>Natural Wellness</button> 
      </div>

      {/* PLANT OF DAY */}
      {plantOfDay && (
        <div className="plant-of-day">
          <h2>Plant of the Day</h2>
          <h3>{plantOfDay.common_name}</h3>

          <div className="pod-container">

            <div>
              {plantOfDay.model_path ? (
                <model-viewer
                  src={plantOfDay.model_path}
                  auto-rotate
                  camera-controls
                  style={{ width: "320px", height: "320px" }}
                />
              ) : <p>No 3D Model Available</p>}
            </div>

            <div className="pod-info">
              <p><strong>Botanical Name:</strong> {plantOfDay.botanical_name}</p>
              <p><strong>Description:</strong> {plantOfDay.description}</p>
              <p><strong>Benefits:</strong> {plantOfDay.benefits}</p>

              <button onClick={() => navigate(`/plant/${plantOfDay.id}`)}>
                View Full Details
              </button>
            </div>

          </div>
        </div>
      )}

      {/* SCANNER */}
      <div className="scanner-section"> 
        <h2>AI Plant Scanner</h2> 
        <p>Capture or upload a plant image to identify it</p> 
        {/* Open Camera Button */} 
        <button onClick={() => setCameraOn(!cameraOn)}> {cameraOn ? "Close Camera" : "Open Camera"} </button> 
        {/* Live Camera */} 
        {cameraOn && ( <div className="camera-box"> 
          <Webcam ref={webcamRef} screenshotFormat="image/jpeg" className="webcam-view" /> 
          <button onClick={capturePhoto}>Click Photo</button> </div> )} 
          <p>OR</p> 
          <input type="file" accept="image/*" onChange={handleImageUpload} /> 
          {previewImage && ( <img src={previewImage} alt="Preview" className="preview-image" /> )} 
          <button className="scan-btn" onClick={handleScan}> Scan Image </button> 
          {scanResult?.loading && ( 
            <p className="scan-result">Scanning image... 🌱</p> 
          )} 
          {scanResult?.error && ( 
            <p className="scan-result error">{scanResult.error}</p> 
          )} 
          {scanResult?.top_matches && ( 
            <div className="scan-output"> 
            <h3 className="scan-output-title">Top Matches</h3> 
            {scanResult.top_matches.map((plant, index) => ( 
              <div key={index} className="scan-plant-card"> 
              <p><strong>Common Name:</strong> {plant.common_name}</p> 
              <p><strong>Botanical Name:</strong> {plant.botanical_name}</p> 
              <p><strong>Family:</strong> {plant.family}</p> 
              <p><strong>Confidence:</strong> {plant.confidence}%</p> <hr /> 
            </div> ))} 
            <p> Remaining API Requests: {scanResult.remaining_requests} </p> 
            </div> )} 
            </div> 
            {popup && 
            <div className="logout-popup">{popup}</div>}

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div>
            <h4>Features</h4>
            <p onClick={() => navigate("/plants")}>Explore Garden</p>
            <p onClick={() => navigate("/chatbot")}>Chatbot</p>
            <p onClick={() => navigate("/dosha-checker")}>Dosha Checker</p>
          </div>

          <div>
            <h4>Legal</h4>
            <p>Privacy Policy</p>
            <p>Terms & Conditions</p>
          </div>
        </div>

        <p className="copyright">
          © 2025 NatureMedica | All Rights Reserved
        </p>
      </footer>

    </div>
  );
}

export default HomePage;