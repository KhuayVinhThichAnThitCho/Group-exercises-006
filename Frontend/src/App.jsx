import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyOtp from "./pages/VerifyOtp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import UserProfile from "./pages/UserProfile";
import EditProfile from "./pages/EditProfile";
import BookDetail from "./pages/BookDetail";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import OrderDetail from "./pages/OrderDetail";
import AdminOrders from "./pages/AdminOrders";

import Header from "./components/Header";
import Footer from "./components/Footer";

import { fetchUserProfile } from "./redux/authSlice";

function App() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, token]);
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/home" element={<><Header /><Home /><Footer /></>} />
        <Route path="/cart" element={<><Header /><Cart /><Footer /></>} />
        <Route path="/checkout" element={<><Header /><Checkout /><Footer /></>} />
        <Route path="/orders" element={<><Header /><Orders /><Footer /></>} />
        <Route path="/orders/:id" element={<><Header /><OrderDetail /><Footer /></>} />
        <Route path="/admin/orders" element={<><Header /><AdminOrders /><Footer /></>} />
        
        <Route path="/books/:id" element={<><Header /><BookDetail /><Footer /></>} />
        <Route path="/shop" element={<><Header /><Shop /><Footer /></>} />
        <Route path="/user/profile" element={<><Header /><UserProfile /><Footer /></>} />
        <Route path="/user/edit" element={<><Header /><EditProfile /><Footer /></>} />
      </Routes>
    </Router>
  );
}

export default App;