import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage";
import ProductCatalogPage from "./pages/ProductCatalogPage/ProductCatalogPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyOtpPage from "./pages/VerifyOtp";
import HomePage from "./pages/HomePage";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { Route, Routes } from "react-router-dom";
import { Home } from "lucide-react";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/catalog" replace />} />
        <Route path="/catalog" element={<ProductCatalogPage />} />
        <Route path="/products" element={<ProductCatalogPage />} />
        <Route path="/product/:id" element={<ProductDetailPage />} />
        <Route path="*" element={<Navigate to="/catalog" replace />} />
      </Routes>
      <Header />

      <main>
        <Routes>
          <Route path="/" element={<HomePage />}></Route>
          <Route path="/login" element={<LoginPage />}></Route>
          <Route path="/register" element={<RegisterPage />}></Route>
          <Route path="/register/verify" element={<VerifyOtpPage />}></Route>
        </Routes>
      </main>

      <Footer />
    </BrowserRouter>
  );
}

export default App;