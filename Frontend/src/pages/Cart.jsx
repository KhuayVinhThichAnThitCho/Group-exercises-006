import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { Trash2, ShoppingBag, ArrowLeft } from "lucide-react";

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, loading, updateQuantity, removeFromCart } = useCart();

  const handleUpdateQty = async (bookId, currentQty, change) => {
    const newQty = currentQty + change;
    if (newQty < 1) return;
    await updateQuantity(bookId, newQty);
  };

  const handleRemove = async (bookId, title) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa "${title}" khỏi giỏ hàng?`)) {
      await removeFromCart(bookId);
    }
  };

  const totalCartPrice = cartItems.reduce(
    (total, item) => total + (item.Book?.discountPrice || item.Book?.price || 0) * item.quantity,
    0
  );
  
  const totalQuantity = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (loading && cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600 font-medium">Đang tải giỏ hàng...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl font-extrabold text-center text-gray-800 mb-10 flex items-center justify-center gap-2">
          <ShoppingBag className="text-indigo-600 h-8 w-8" />
          Giỏ hàng của bạn
        </h2>

        {cartItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100 max-w-xl mx-auto">
            <p className="text-gray-500 text-lg mb-6">Giỏ hàng của bạn đang trống trơn!</p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-md transition"
            >
              <ArrowLeft size={18} />
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* DANH SÁCH SẢN PHẨM (BÊN TRÁI) */}
            <div className="w-full lg:w-2/3 space-y-4">
              {cartItems.map((item) => {
                const book = item.Book;
                if (!book) return null;
                const price = book.discountPrice || book.price;
                const originalPrice = book.discountPrice ? book.price : null;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-5 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition duration-200"
                  >
                    {/* Ảnh và thông tin sách */}
                    <div className="flex items-center gap-5 flex-1 min-w-0">
                      <img
                        src={book.images || "https://placehold.co/150x200?text=No+Image"}
                        alt={book.title}
                        className="w-20 h-26 object-cover rounded-xl border border-gray-100 shadow-inner flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-gray-800 text-lg truncate mb-1">
                          {book.title}
                        </h4>
                        <p className="text-gray-500 text-sm mb-1">Tác giả: {book.author}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-indigo-600 font-bold text-md">
                            {price.toLocaleString("vi-VN")} đ
                          </span>
                          {originalPrice && (
                            <span className="text-gray-400 line-through text-xs">
                              {originalPrice.toLocaleString("vi-VN")} đ
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                      {/* Nút tăng giảm số lượng */}
                      <div className="flex items-center border border-gray-200 rounded-xl bg-gray-50 p-1">
                        <button
                          onClick={() => handleUpdateQty(item.bookId, item.quantity, -1)}
                          disabled={item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-200 rounded-lg disabled:opacity-30 font-bold transition text-lg"
                        >
                          -
                        </button>
                        <span className="w-10 text-center font-bold text-gray-800 text-sm">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(item.bookId, item.quantity, 1)}
                          disabled={item.quantity >= book.stock}
                          className="w-8 h-8 flex items-center justify-center text-gray-500 hover:bg-gray-200 rounded-lg font-bold transition text-lg"
                        >
                          +
                        </button>
                      </div>

                      {/* Nút Xóa */}
                      <button
                        onClick={() => handleRemove(item.bookId, book.title)}
                        className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-xl transition duration-200"
                        title="Xóa khỏi giỏ hàng"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* TÓM TẮT ĐƠN HÀNG (BÊN PHẢI - STICKY) */}
            <div className="w-full lg:w-1/3 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:sticky lg:top-24">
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

              <button
                onClick={() => navigate("/checkout")}
                className="w-full bg-red-500 hover:bg-red-600 text-white py-3.5 px-4 rounded-xl font-bold shadow-lg shadow-red-100 transition duration-200 text-center block tracking-wide uppercase"
              >
                TIẾN HÀNH THANH TOÁN
              </button>

              <Link
                to="/shop"
                className="block text-center text-sm font-semibold text-indigo-600 mt-4 hover:text-indigo-700 transition"
              >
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