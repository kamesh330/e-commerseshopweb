import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import axios from "axios";

import HomePage from "./pages/HomePage";
import ProductDetailPage from "./pages/ProductDetailPage";
import AuthPage from "./pages/AuthPage";
import ShopkeeperDashboard from "./pages/ShopkeeperDashboard";
import ProductsManagement from "./pages/ProductsManagement";
import ReviewsManagement from "./pages/ReviewsManagement";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await api.get("/auth/me");
          setUser(response.data);
        } catch (error) {
          localStorage.removeItem("token");
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const ProtectedRoute = ({ children, requireShopkeeper = false }) => {
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/auth" />;
    if (requireShopkeeper && user.role !== "shopkeeper") {
      return <Navigate to="/" />;
    }
    return children;
  };

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage user={user} setUser={setUser} />} />
          <Route path="/product/:id" element={<ProductDetailPage user={user} />} />
          <Route path="/auth" element={<AuthPage setUser={setUser} />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireShopkeeper={true}>
                <ShopkeeperDashboard user={user} setUser={setUser} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/products"
            element={
              <ProtectedRoute requireShopkeeper={true}>
                <ProductsManagement user={user} setUser={setUser} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reviews"
            element={
              <ProtectedRoute requireShopkeeper={true}>
                <ReviewsManagement user={user} setUser={setUser} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" />
    </div>
  );
}

export default App;