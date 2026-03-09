import React from "react";
import "./About.css"; // External CSS

function About() {
  return (
    <div className="about-page">
      {/* Header */}
      <header>
        <h1>🌿 About NatureMedica</h1>
      </header>

      {/* Section */}
      <section>
        <p>
          Welcome to the <b>NatureMedica</b> — a digital gateway combining traditional
          herbal wisdom with modern technology.
        </p>

        <h2>🌱 Our Mission</h2>
        <p>
          Preserve and promote ancient herbal knowledge while making it accessible and
          practical for today’s world.
        </p>

        <h2>🌍 What We Offer</h2>
        <div className="features-grid">
          <div className="feature-item">
            <img
              src="https://img.icons8.com/ios-filled/50/3b6e47/3d.png"
              alt="3D Model Icon"
            />
            <div>
              <b>Interactive 3D Models:</b> Rotate, zoom, and explore realistic plant
              models.
            </div>
          </div>
          <div className="feature-item">
            <img
              src="https://img.icons8.com/ios-filled/50/3b6e47/herbal-medicine.png"
              alt="Plant Info Icon"
            />
            <div>
              <b>Detailed Plant Information:</b> Learn botanical names, uses, and
              cultivation tips.
            </div>
          </div>
          <div className="feature-item">
            <img
              src="https://img.icons8.com/ios-filled/50/3b6e47/video.png"
              alt="Multimedia Icon"
            />
            <div>
              <b>Multimedia Integration:</b> Access images, videos, and audio
              descriptions.
            </div>
          </div>
          <div className="feature-item">
            <img
              src="https://img.icons8.com/ios-filled/50/3b6e47/search.png"
              alt="Search Icon"
            />
            <div>
              <b>Advanced Search & Filters:</b> Find plants by type, region, or
              medicinal use.
            </div>
          </div>
        </div>

        <h2>💡 Our Core Values</h2>
        <div className="values">
          <div className="value-box">
            <b>🌿 Sustainability</b>
            <br />
            Protecting biodiversity and promoting eco-conscious practices.
          </div>
          <div className="value-box">
            <b>Knowledge</b>
            <br />
            Making herbal wisdom accessible and reliable for everyone.
          </div>
          <div className="value-box">
            <b>Community</b>
            <br />
            Empowering learners, healers, and innovators worldwide.
          </div>
          <div className="value-box">
            <b>Innovation</b>
            <br />
            Blending ancient science with modern technology.
          </div>
        </div>

        {/* Static Contact Section */}
        <h2>📞 Contact Us</h2>
        <p>Email: naturemedica@gmail.com</p>
        <p>Phone: +91 98765 43210</p>
      </section>
    </div>
  );
}

export default About;
