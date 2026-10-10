import { useState } from "react";
import { login } from "./api/authApi";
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
    <>
      <Header/>

      <main>
        <Routes>
          <Route path="/" element={<HomePage/>}></Route>
          <Route path="/login" element={<LoginPage/>}></Route>
          <Route path="/register" element={<RegisterPage/>}></Route>
          <Route path="/register/verify" element={<VerifyOtpPage/>}></Route>
        </Routes>
      </main>

      <Footer/>
    </>
  );
}

export default App;