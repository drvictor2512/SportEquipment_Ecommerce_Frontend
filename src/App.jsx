import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage";
import ProductCatalogPage from "./pages/ProductCatalogPage/ProductCatalogPage";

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
    </BrowserRouter>
  );
}

export default App;