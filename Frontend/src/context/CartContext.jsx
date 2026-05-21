import React, { createContext, useState, useEffect, useContext } from "react";
import { useSelector } from "react-redux";
import api from "../api/axios";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = useSelector((state) => state.auth.token);

  const fetchCart = async () => {
    if (!token) {
      setCartItems([]);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get("/cart");
      if (res.data.success && res.data.data) {
        setCartItems(res.data.data.items || []);
      }
    } catch (err) {
      console.error("Lỗi khi tải giỏ hàng:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [token]);

  const addToCart = async (bookId, quantity = 1) => {
    if (!token) {
      alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
      return false;
    }
    try {
      const res = await api.post("/cart/add", { bookId, quantity });
      if (res.data.success) {
        await fetchCart();
        return true;
      }
      return false;
    } catch (err) {
      alert(err.response?.data?.message || "Không thể thêm vào giỏ hàng");
      return false;
    }
  };

  const updateQuantity = async (bookId, quantity) => {
    try {
      const res = await api.post("/cart/update", { bookId, quantity });
      if (res.data.success) {
        await fetchCart();
        return true;
      }
      return false;
    } catch (err) {
      alert(err.response?.data?.message || "Không thể cập nhật số lượng");
      return false;
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      const res = await api.delete(`/cart/remove/${bookId}`);
      if (res.data.success) {
        await fetchCart();
        return true;
      }
      return false;
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa sản phẩm");
      return false;
    }
  };

  const clearCart = async () => {
    try {
      const res = await api.delete("/cart/clear");
      if (res.data.success) {
        setCartItems([]);
        return true;
      }
      return false;
    } catch (err) {
      alert(err.response?.data?.message || "Không thể xóa sạch giỏ hàng");
      return false;
    }
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartCount,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
