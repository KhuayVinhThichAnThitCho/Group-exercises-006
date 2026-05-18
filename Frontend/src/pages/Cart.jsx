import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";

const Cart = () => {
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const api = axios.create({
    baseURL: "http://localhost:5000/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        setLoading(true);
        // Tạm thời giữ mock data giống cấu hình của bạn để hiển thị chuẩn giao diện
        const mockCartItems = [
          {
            id: 1,
            bookId: 1,
            quantity: 2,
            Book: { id: 1, title: "Sách Lập Trình React", price: 150000, coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=200" }
          },
          {
            id: 2,
            bookId: 2,
            quantity: 1,
            Book: { id: 2, title: "Sách Node.js & Sequelize", price: 120000, coverImage: "https://images.unsplash.com/photo-1510915228340-29c85a43dcfe?w=200" }
          }
        ];
        setCartItems(mockCartItems);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [token]);

  const handleUpdateQuantity = async (bookId, change) => {
    try {
      const response = await api.post("/cart/add", { bookId, quantity: change });
      if (response.data.success) {
        setCartItems(prev =>
          prev.map(item => {
            if (item.bookId === bookId) {
              const newQty = item.quantity + change;
              return { ...item, quantity: newQty < 1 ? 1 : newQty };
            }
            return item;
          })
        );
      }
    } catch (error) {
      alert("Không thể cập nhật số lượng");
    }
  };

  const totalCartPrice = cartItems.reduce((total, item) => total + (item.Book?.price || 0) * item.quantity, 0);
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (loading) return <div className="text-center py-20 font-medium">Đang tải giỏ hàng...</div>;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4">
        
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-10">
          Giỏ hàng của bạn
        </h2>

        {cartItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
            <p className="text-gray-500 text-lg mb-6">Giỏ hàng trống trơn rồi bồ ơi!</p>
            <Link to="/shop" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium shadow-md transition">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* DANH SÁCH SẢN PHẨM (BÊN TRÁI) */}
            <div className="w-full lg:w-2/3 space-y-4">
              {cartItems.map((item) => (
                <div 
                  key={item.id} 
                  className="flex items-center justify-between p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition duration-200"
                >
                  {/* Ảnh và thông tin sách */}
                  <div className="flex items-center gap-5 flex-1 min-w-0">
                    <img 
                      src={item.Book?.coverImage} 
                      alt={item.Book?.title} 
                      className="w-20 h-24 object-cover rounded-xl border border-gray-100 shadow-inner flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="font-bold text-gray-800 text-lg truncate mb-1">
                        {item.Book?.title}
                      </h4>
                      <p className="text-blue-600 font-semibold text-md">
                        {item.Book?.price?.toLocaleString("vi-VN")} đ
                      </p>
                    </div>
                  </div>

                  {/* Nút tăng giảm số lượng */}
                  <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 p-1 ml-4 flex-shrink-0">
                    <button 
                      onClick={() => handleUpdateQuantity(item.bookId, -1)}
                      disabled={item.quantity <= 1}
                      className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-200 rounded-lg disabled:opacity-30 font-bold transition text-lg"
                    >
                      -
                    </button>
                    <span className="w-10 text-center font-bold text-gray-800 text-sm">
                      {item.quantity}
                    </span>
                    <button 
                      onClick={() => handleUpdateQuantity(item.bookId, 1)}
                      className="w-9 h-9 flex items-center justify-center text-gray-500 hover:bg-gray-200 rounded-lg font-bold transition text-lg"
                    >
                      +
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {/* TÓM TẮT ĐƠN HÀNG (BÊN PHẢI - STICKY) */}
            <div className="w-full lg:w-1/3 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:sticky lg:top-6">
              <h3 className="text-xl font-bold mb-5 text-gray-800 border-b border-gray-100 pb-3">
                Tóm tắt đơn hàng
              </h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-gray-500 font-medium">
                  <span>Số lượng sách:</span>
                  <span className="text-gray-800 font-semibold">{totalQuantity} quyển</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                  <span className="text-gray-800 font-bold text-md">Tổng tiền:</span>
                  <span className="font-black text-2xl text-red-600 tracking-tight">
                    {totalCartPrice.toLocaleString("vi-VN")} đ
                  </span>
                </div>
              </div>

              <button className="w-full bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-red-100 transition duration-200 whitespace-nowrap text-center block tracking-wide">
                TIẾN HÀNH THANH TOÁN
              </button>
              
              <Link to="/shop" className="block text-center text-sm font-semibold text-blue-600 mt-4 hover:text-blue-700 transition">
                ← Tiếp tục chọn thêm sách
              </Link>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;