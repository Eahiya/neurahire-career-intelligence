// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { login, signup } from "../utils/apiEngineV2";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Load saved user on app start
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("neura_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (err) {
      console.error("Error restoring session:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // SIGN UP - returns true on success, false on failure
  const handleSignup = async (name, email, password) => {
    const data = await signup(name, email, password);

    // apiEngine returns { error } on failure, or the created user + token on success
    if (!data || data.error || !data.token) {
      const errMsg = (data && (data.error || data.detail)) || "Signup failed";
      toast.error(`⚠️ ${errMsg}`);
      return { success: false, error: errMsg };
    }

    const userData = {
      name: data.name,
      email: data.email,
      token: data.token,
      refresh_token: data.refresh_token,
      user_id: data.user_id,
      profile_picture_url: data.profile_picture_url || null,
    };
    setUser(userData);
    localStorage.setItem("neura_user", JSON.stringify(userData));

    toast.success("✅ Account created successfully!");
    return { success: true };
  };

  // LOGIN - returns true on success, false on failure
  const handleLogin = async (email, password) => {
    const data = await login(email, password);

    if (!data || data.error || !data.token) {
      // Show a helpful error: backend returns 401 with detail "Invalid credentials"
      const errMsg = (data && (data.error || data.detail)) || "Invalid credentials. Please try again.";
      toast.error(`❌ ${errMsg}`);
      return { success: false, error: errMsg };
    }

    const userData = {
      name: data.name,
      email: data.email,
      token: data.token,
      refresh_token: data.refresh_token,
      user_id: data.user_id,
      profile_picture_url: data.profile_picture_url || null,
    };

    setUser(userData);
    localStorage.setItem("neura_user", JSON.stringify(userData));
    toast.success(`🎉 Welcome back, ${data.name || "user"}!`);
    return { success: true };
  };

  // UPDATE USER PROPERTIES
  const updateUser = (fields) => {
    setUser(prev => {
      if (!prev) return null;
      const updated = { ...prev, ...fields };
      localStorage.setItem("neura_user", JSON.stringify(updated));
      return updated;
    });
  };

  // LOGOUT
  const handleLogout = () => {
    try {
      localStorage.removeItem("neura_user");
      setUser(null);
      toast("👋 Logged out successfully.");
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
      toast.error("Something went wrong during logout.");
    }
  };

  if (loading) {
    return (
      <div style={{ color: "#fff", textAlign: "center", marginTop: "3rem" }}>
        Loading user session...
      </div>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        handleLogin,
        handleSignup,
        handleLogout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
