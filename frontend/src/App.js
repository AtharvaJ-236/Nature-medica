import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// ================= USER PAGES =================
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import PlantList from "./pages/PlantList";
import PlantDetail from "./pages/PlantDetail";
import Learning from "./pages/Learning";
import Chatbot from "./pages/Chatbot";
import About from "./pages/About";
import WellnessGuide from "./pages/Wellness";
import DoshaChecker from "./pages/DoshaChecker";

// ================= ADMIN PAGES =================
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";

// ================= USER PROTECTED ROUTE =================
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem("user");
  return user ? children : <Navigate to="/auth" replace />;
};

// ================= ADMIN PROTECTED ROUTE =================
const AdminProtectedRoute = ({ children }) => {
  const adminAuth = localStorage.getItem("adminAuth");
  return adminAuth ? children : <Navigate to="/admin-login" replace />;
};

function App() {
  return (
    <Router>
      <Routes>

        {/* ================= DEFAULT ROUTE ================= */}
        <Route path="/" element={<Auth />} />

        {/* ================= AUTH ================= */}
        <Route path="/auth" element={<Auth />} />

        {/* ================= USER ROUTES ================= */}
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
        />

        <Route
          path="/plants"
          element={
            <ProtectedRoute>
              <PlantList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/plant/:id"
          element={
            <ProtectedRoute>
              <PlantDetail />
            </ProtectedRoute>
          }
        />

        <Route
          path="/learning"
          element={
            <ProtectedRoute>
              <Learning />
            </ProtectedRoute>
          }
        />

        <Route
          path="/chatbot"
          element={
            <ProtectedRoute>
              <Chatbot />
            </ProtectedRoute>
          }
        />

        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <About />
            </ProtectedRoute>
          }
        />

        <Route
          path="/wellness-guide"
          element={
            <ProtectedRoute>
              <WellnessGuide />
            </ProtectedRoute>
          }
        />

        {/* Dosha Checker (Public) */}
        <Route path="/dosha-checker" element={<DoshaChecker />} />

        {/* ================= ADMIN ROUTES ================= */}
        <Route path="/admin-login" element={<AdminLogin />} />

        <Route
          path="/admin-dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<h2>Page Not Found</h2>} />

      </Routes>
    </Router>
  );
}

export default App;