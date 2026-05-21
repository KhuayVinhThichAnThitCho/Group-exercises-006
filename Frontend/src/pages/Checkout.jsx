import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useCart } from "../context/CartContext";
import api from "../api/axios";
import { CreditCard, Truck, User, Phone, MapPin, CheckCircle, QrCode, AlertCircle, X } from "lucide-react";

const Checkout = () => {
  const navigate = useNavigate();
  const { cartItems, totalCartPrice, clearCart } = useCart();
  const { user, token } = useSelector((state) => state.auth);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [loading, setLoading] = useState(false);
  
  // State quản lý Modal Ví điện tử
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(300); // 5 phút
  
  // Tính tổng tiền
  const calculatedTotal = cartItems.reduce(
    (total, item) => total + (item.Book?.discountPrice || item.Book?.price || 0) * item.quantity,
    0
  );

  // States quản lý mã giảm giá
  const [discountCodeInput, setDiscountCodeInput] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(null); // { code, discountAmount, description }
  const [discountError, setDiscountError] = useState("");
  const [discountLoading, setDiscountLoading] = useState(false);

  const discountAmount = appliedDiscount ? appliedDiscount.discountAmount : 0;
  const finalPaymentTotal = Math.max(0, calculatedTotal - discountAmount);

  const handleApplyDiscount = async () => {
    if (!discountCodeInput.trim()) {
      setDiscountError("Vui lòng nhập mã giảm giá");
      return;
    }
    try {
      setDiscountLoading(true);
      setDiscountError("");
      const res = await api.post("/orders/validate-discount", {
        code: discountCodeInput,
        totalAmount: calculatedTotal
      });
      if (res.data.success) {
        setAppliedDiscount(res.data.data);
      }
    } catch (err) {
      setDiscountError(err.response?.data?.message || "Mã giảm giá không hợp lệ");
      setAppliedDiscount(null);
    } finally {
      setDiscountLoading(false);
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCodeInput("");
    setDiscountError("");
  };

  // Điền thông tin profile người dùng nếu có sẵn
  useEffect(() => {
    if (user) {
      setFullName(user.name || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
    }
  }, [user]);

  // Bộ đếm ngược cho QR thanh toán
  useEffect(() => {
    let timer;
    if (showQRModal && qrCountdown > 0) {
      timer = setInterval(() => {
        setQrCountdown((prev) => prev - 1);
      }, 1000);
    } else if (qrCountdown === 0) {
      setShowQRModal(false);
      alert("Hết thời gian thanh toán QR. Vui lòng thử lại.");
    }
    return () => clearInterval(timer);
  }, [showQRModal, qrCountdown]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handlePlaceOrder = async (isEWalletPaid = false) => {
    if (!fullName.trim() || !phone.trim() || !address.trim()) {
      alert("Vui lòng điền đầy đủ thông tin giao hàng!");
      return;
    }

    try {
      setLoading(true);
      const res = await api.post("/orders", {
        fullName,
        phone,
        address,
        paymentMethod: isEWalletPaid ? "E-WALLET" : "COD",
        discountCode: appliedDiscount ? appliedDiscount.code : null,
      });

      if (res.data.success) {
        setShowQRModal(false);
        await clearCart(); // Xóa sạch giỏ hàng toàn cục
        navigate(`/orders/${res.data.data.id}`, {
          state: { showSuccessAlert: true },
        });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Đặt hàng thất bại. Vui lòng kiểm tra lại.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === "E-WALLET") {
      setQrCountdown(300);
      setShowQRModal(true);
    } else {
      handlePlaceOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-12 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Giỏ hàng của bạn đang trống</h2>
          <p className="text-gray-500 mb-6">Bạn cần chọn tối thiểu một cuốn sách để thanh toán.</p>
          <Link to="/shop" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition">
            Đến Cửa Hàng
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4">
        <h2 className="text-3xl font-extrabold text-gray-800 mb-8 text-left border-b pb-4">
          Thanh toán đơn hàng
        </h2>

        <form onSubmit={onSubmit} className="flex flex-col lg:flex-row gap-8 items-start">
          {/* CỘT TRÁI - THÔNG TIN GIAO HÀNG & PHƯƠNG THỨC THANH TOÁN */}
          <div className="w-full lg:w-3/5 space-y-6">
            
            {/* THÔNG TIN GIAO HÀNG */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                <Truck className="text-indigo-600 h-5 w-5" />
                Thông tin giao hàng
              </h3>

              <div className="space-y-3 text-left">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Họ và tên người nhận</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Số điện thoại liên hệ</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="09xxxxxxxx"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Địa chỉ giao hàng</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
                    <textarea
                      required
                      rows="3"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 transition"
                    ></textarea>
                  </div>
                </div>
              </div>
            </div>

            {/* PHƯƠNG THỨC THANH TOÁN */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-gray-800 border-b pb-2 flex items-center gap-2">
                <CreditCard className="text-indigo-600 h-5 w-5" />
                Phương thức thanh toán
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                {/* Lựa chọn COD */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer select-none transition ${paymentMethod === "COD" ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600" : "border-gray-200 hover:bg-gray-50"}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="COD"
                    checked={paymentMethod === "COD"}
                    onChange={() => setPaymentMethod("COD")}
                    className="mt-1 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="block font-bold text-gray-800 text-sm">Thanh toán khi nhận hàng (COD)</span>
                    <span className="text-xs text-gray-400 mt-0.5 block">Nhận hàng rồi mới thanh toán tiền mặt</span>
                  </div>
                </label>

                {/* Lựa chọn E-WALLET */}
                <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer select-none transition ${paymentMethod === "E-WALLET" ? "border-indigo-600 bg-indigo-50/20 ring-1 ring-indigo-600" : "border-gray-200 hover:bg-gray-50"}`}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="E-WALLET"
                    checked={paymentMethod === "E-WALLET"}
                    onChange={() => setPaymentMethod("E-WALLET")}
                    className="mt-1 text-indigo-600 focus:ring-indigo-500"
                  />
                  <div>
                    <span className="block font-bold text-gray-800 text-sm">Ví điện tử Momo/VNPAY</span>
                    <span className="text-xs text-gray-400 mt-0.5 block">Quét mã chuyển khoản tức thì nhanh chóng</span>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* CỘT PHẢI - TÓM TẮT ĐƠN HÀNG */}
          <div className="w-full lg:w-2/5 bg-white border border-gray-100 p-6 rounded-2xl shadow-sm lg:sticky lg:top-24 text-left space-y-4">
            <h3 className="text-xl font-bold mb-4 text-gray-800 border-b border-gray-100 pb-3">
              Đơn hàng của bạn
            </h3>

            {/* Danh sách rút gọn sản phẩm */}
            <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto pr-2 space-y-3">
              {cartItems.map((item) => (
                <div key={item.id} className="flex gap-3 py-3 items-center">
                  <img
                    src={item.Book?.images || "https://placehold.co/80x100"}
                    alt={item.Book?.title}
                    className="w-12 h-16 object-cover rounded-lg border"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-gray-800 truncate">{item.Book?.title}</h4>
                    <p className="text-xs text-gray-400">Số lượng: {item.quantity}</p>
                  </div>
                  <span className="font-semibold text-sm text-gray-700">
                    {((item.Book?.discountPrice || item.Book?.price || 0) * item.quantity).toLocaleString()}đ
                  </span>
                </div>
              ))}
            </div>

            {/* Ô NHẬP MÃ GIẢM GIÁ */}
            <div className="border-t pt-4 space-y-2">
              <label className="block text-sm font-bold text-gray-700">Mã giảm giá</label>
              {appliedDiscount ? (
                <div className="flex items-center justify-between bg-green-50 border border-green-100 p-3 rounded-xl">
                  <div className="text-left">
                    <span className="font-mono bg-green-200 text-green-800 text-xs font-black px-2 py-0.5 rounded">
                      {appliedDiscount.code}
                    </span>
                    <p className="text-[11px] text-green-700 font-semibold mt-1">
                      {appliedDiscount.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveDiscount}
                    className="text-green-600 hover:text-green-800 hover:bg-green-100 p-1.5 rounded-lg transition"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountCodeInput}
                    onChange={(e) => {
                      setDiscountCodeInput(e.target.value);
                      setDiscountError("");
                    }}
                    placeholder="Nhập mã (Ví dụ: GROUP12)"
                    className="flex-1 px-3 py-2 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 uppercase transition bg-gray-50 font-semibold"
                  />
                  <button
                    type="button"
                    onClick={handleApplyDiscount}
                    disabled={discountLoading}
                    className="bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs px-4 rounded-xl transition cursor-pointer select-none disabled:opacity-50"
                  >
                    {discountLoading ? "Đang áp..." : "ÁP DỤNG"}
                  </button>
                </div>
              )}
              {discountError && (
                <p className="text-xs text-red-500 font-semibold mt-1">⚠️ {discountError}</p>
              )}
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between text-gray-500 text-sm font-semibold">
                <span>Tạm tính:</span>
                <span>{calculatedTotal.toLocaleString()} đ</span>
              </div>
              {appliedDiscount && (
                <div className="flex justify-between text-green-600 text-sm font-semibold">
                  <span>Giảm giá ({appliedDiscount.code}):</span>
                  <span>- {appliedDiscount.discountAmount.toLocaleString()} đ</span>
                </div>
              )}
              <div className="flex justify-between text-gray-500 text-sm font-semibold">
                <span>Phí vận chuyển:</span>
                <span className="text-green-600 font-bold">Miễn phí</span>
              </div>
              <hr className="border-gray-100" />
              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-800">Tổng thanh toán:</span>
                <span className="text-2xl font-black text-red-600">
                  {finalPaymentTotal.toLocaleString()} đ
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-indigo-100 transition duration-200 mt-4 text-center block uppercase tracking-wider disabled:opacity-50"
            >
              {loading ? "Đang xử lý đặt hàng..." : paymentMethod === "E-WALLET" ? "MỞ CỔNG THANH TOÁN QR" : "XÁC NHẬN ĐẶT HÀNG COD"}
            </button>
          </div>
        </form>

        {/* MODAL THANH TOÁN BẰNG VÍ ĐIỆN TỬ */}
        {showQRModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative animate-scaleUp">
              
              {/* Nút Đóng Modal */}
              <button 
                onClick={() => setShowQRModal(false)}
                className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition"
              >
                <X size={20} />
              </button>

              <div className="p-6 text-center space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Thanh toán ví điện tử</h3>
                  <p className="text-xs text-gray-400 mt-1">Quét mã bên dưới để tiến hành thanh toán</p>
                </div>

                {/* Khung QR Code mô phỏng đẹp mắt */}
                <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col items-center justify-center relative mx-auto max-w-[260px]">
                  <QrCode size={180} className="text-gray-800" />
                  
                  {/* Overlay Mockup Brand Logo */}
                  <div className="absolute bg-white p-1.5 rounded-lg border shadow-sm">
                    <span className="bg-indigo-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded">PAY</span>
                  </div>
                </div>

                {/* Thông tin chuyển khoản */}
                <div className="bg-indigo-50/40 p-4 rounded-xl text-left text-sm space-y-2 border border-indigo-50">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Chủ tài khoản:</span>
                    <span className="font-bold text-gray-800">Nhom 12 - Cong Nghe Moi</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Số tiền:</span>
                    <span className="font-bold text-red-600">{finalPaymentTotal.toLocaleString()} đ</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Nội dung chuyển khoản:</span>
                    <span className="font-mono bg-indigo-100 px-2 py-0.5 rounded text-indigo-700 font-bold">BOOKGRP12</span>
                  </div>
                </div>

                {/* Đếm ngược thời gian */}
                <div className="flex items-center justify-center gap-2 text-red-500 font-semibold text-sm">
                  <span className="animate-ping h-2 w-2 rounded-full bg-red-500"></span>
                  <span>Hiệu lực mã QR còn: {formatTime(qrCountdown)}</span>
                </div>

                {/* Nút giả lập thanh toán thành công */}
                <button
                  onClick={() => handlePlaceOrder(true)}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-green-100 transition duration-200"
                >
                  <CheckCircle size={18} />
                  {loading ? "Đang xử lý đơn..." : "GIẢ LẬP THANH TOÁN THÀNH CÔNG"}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Checkout;
