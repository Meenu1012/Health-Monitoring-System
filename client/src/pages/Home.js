
import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  const features = [
    {
      icon: "👥",
      title: "Patient Management",
      description: "Register patients and manage their personal information.",
      link: "/addpatient",
      action: "Manage Patients",
    },
    {
      icon: "❤️",
      title: "Health Monitoring",
      description: "Record and monitor important health measurements.",
      link: "/healthform",
      action: "Add Health Record",
    },
    {
      icon: "📊",
      title: "Health Analytics",
      description: "Explore health trends through visual charts and graphs.",
      link: "/healthchart",
      action: "View Analytics",
    },
    {
      icon: "📋",
      title: "Medical Reports",
      description: "Review patient details and their health history.",
      link: "/reports",
      action: "View Reports",
    },
  ];

  return (
    <div className="home-page">

      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-tag">YOUR HEALTHCARE COMPANION</span>

          <h1>
            Smarter Healthcare.
            <br />
            <span>Better Patient Care.</span>
          </h1>

          <p>
            A simple and intelligent platform to manage patient information,
            monitor health readings and explore health reports in one place.
          </p>

          <div className="hero-buttons">
            <Link to="/dashboard" className="hero-primary">
              Explore Dashboard →
            </Link>

            <Link to="/addpatient" className="hero-secondary">
              + Add Patient
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="medical-circle">
            <div className="medical-cross">✚</div>
            <div className="floating-card heart-card">
              ❤️ <span>Heart Monitoring</span>
            </div>
            <div className="floating-card record-card">
              🩺 <span>Health Records</span>
            </div>
            <div className="floating-card care-card">
              <span className="care-check">✓</span>
              <span>Patient Care</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-intro">
        <span>WHAT WE OFFER</span>
        <h2>Everything You Need in One Place</h2>
        <p>
          Manage healthcare activities with easy-to-use tools
          designed for patient monitoring.
        </p>
      </section>

      <section className="features-grid">
        {features.map((feature) => (
          <div className="feature-card" key={feature.title}>
            <div className="feature-icon">{feature.icon}</div>

            <h3>{feature.title}</h3>

            <p>{feature.description}</p>

            <Link to={feature.link}>
              {feature.action} →
            </Link>
          </div>
        ))}
      </section>

      <section className="home-cta">
        <div>
          <h2>Ready to manage your healthcare records?</h2>
          <p>Start by adding a patient or exploring your dashboard.</p>
        </div>

        <Link to="/dashboard">Go to Dashboard →</Link>
      </section>

    </div>
  );
}

export default Home;
