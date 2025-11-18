// src/App.tsx
import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { ProtectedRoute, PublicOnlyRoute } from "@/lib/auth";
import { motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { checkBackendHealth } from "@/lib/api";

import NavBar from "./components/NavBar";
import Home from "./pages/Home";
import Editor from "./pages/Editor";
import Status from "./pages/Status";
import Samples from "./pages/Samples";
import About from "./pages/About";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Logout from "./pages/Logout";
import CreatorDashboard from "./pages/CreatorDashboard";
import Marketplace from "./pages/Marketplace";

/**
 * ContentRouter - internal component that can use useLocation (must be inside BrowserRouter)
 * It renders Home full-bleed (no container) and wraps other pages in the centered container.
 */
function ContentRouter() {
  const location = useLocation();

  const isHome = location.pathname === "/";

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <NavBar />

      <main className="flex-1">
        {isHome ? (
          // Render Home *without* the centered container so hero can be full-bleed
          <Routes>
            <Route path="/" element={<Home />} />
            {/* still include fallback so Home route works as expected */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          // For non-home pages, keep your existing centered container for readable line-length
          <div className="mx-auto w-full max-w-6xl px-4 py-10 lg:max-w-7xl">
            <Routes>
              <Route path="/" element={<Home />} />
              {/* Public routes */}
              <Route path="/about" element={<About />} />
              
              {/* Protected routes */}
              <Route path="/editor" element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              } />
              
              <Route path="/status" element={
                <ProtectedRoute>
                  <Status />
                </ProtectedRoute>
              } />
              
              <Route path="/samples" element={
                <ProtectedRoute>
                  <Samples />
                </ProtectedRoute>
              } />
              
              <Route path="/creator" element={
                <ProtectedRoute requiredRole="creator">
                  <CreatorDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/marketplace" element={
                <ProtectedRoute requiredRole="customer">
                  <Marketplace />
                </ProtectedRoute>
              } />
              
              {/* Auth routes */}
              <Route path="/signin" element={
                <PublicOnlyRoute>
                  <SignIn />
                </PublicOnlyRoute>
              } />
              
              <Route path="/signup" element={
                <PublicOnlyRoute>
                  <SignUp />
                </PublicOnlyRoute>
              } />
              
              <Route path="/logout" element={
                <ProtectedRoute>
                  <Logout />
                </ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        )}
      </main>

      {/* GOLDEN LUXE bottom divider */}
      <div className="h-1 bg-gradient-to-r from-[#241900] via-[#6a4d07] to-[#ffeda5]" />
    </div>
  );
}

function App() {
  // Dev health check on mount
  useEffect(() => {
    if (import.meta.env.DEV) {
      checkBackendHealth()
        .then((isHealthy) => {
          if (!isHealthy) {
            console.warn(
              "⚠️ Backend health check failed. Make sure backend is running on http://localhost:3001"
            );
          } else {
            console.log("✅ Backend health check passed");
          }
        })
        .catch(() => {
          console.warn("⚠️ Could not reach backend. Make sure it's running on http://localhost:3001");
        });
    }
  }, []);

  return (
    <BrowserRouter>
      {/* Let the body gradient (index.css) provide the global Deep Flow background */}
      <div className="relative flex min-h-screen flex-col overflow-hidden text-white">
        {/* Golden radial wash (brighter, blended so it reads as warm light) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          initial={{ opacity: 0.36 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2 }}
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,237,165,0.12) 0%, rgba(255,237,165,0.05) 25%, transparent 45%)",
            mixBlendMode: "screen",
          }}
        />

        {/* Floating warm fields (golden luxe) */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-6 h-[26rem] w-[26rem] rounded-[45%] bg-[#e3b464]/10 blur-[160px]"
          initial={{ y: 60, opacity: 0.18 }}
          animate={{ y: -20, opacity: 0.5 }}
          transition={{ duration: 4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -right-24 bottom-10 h-[28rem] w-[22rem] rounded-[45%] bg-[#ffda7f]/14 blur-[200px]"
          initial={{ y: -40, opacity: 0.12 }}
          animate={{ y: 35, opacity: 0.5 }}
          transition={{ duration: 4.6, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-x-1/4 top-1/3 h-72 rounded-[40%] bg-[#f5d79a]/12 blur-[240px]"
          initial={{ opacity: 0.1 }}
          animate={{ opacity: 0.32 }}
          transition={{ duration: 3.6, repeat: Infinity, repeatType: "mirror" }}
        />

        {/* Application content (Nav + Routes) */}
        <ContentRouter />

        {/* Toaster with golden styling */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3200,
            style: {
              background: "rgba(10, 8, 6, 0.92)",
              color: "#fffaf0",
              border: "1px solid rgba(255,237,165,0.14)",
              borderRadius: "14px",
              boxShadow: "0 25px 80px rgba(3, 6, 18, 0.8)",
              fontWeight: 500,
            },
            success: {
              iconTheme: { primary: "#ffeda5", secondary: "#0b0c0e" },
            },
            error: {
              iconTheme: { primary: "#ff5a6c", secondary: "#0b0c0e" },
            },
          }}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
