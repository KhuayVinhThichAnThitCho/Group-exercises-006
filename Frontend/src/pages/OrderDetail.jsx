import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import api from "../api/axios";
import { ArrowLeft, Clock, Info, Check, Package, Truck, Smile, XCircle, AlertTriangle } from "lucide-react";

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(0); // giây còn lại để hủy đơn (30 phút)
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);

  // Tải chi tiết đơn hàng
  const fetchOrderDetail = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/orders/${id}`);
      if (res.data.success) {
        setOrder(res.data.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải chi tiết đơn hàng:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetail();
    if (location.state?.showSuccessAlert) {
      setShowSuccessAlert(true);
    }
  }, [id]);

  // Thiết lập đồng hồ đếm ngược 30 phút hủy đơn hàng
  useEffect(() => {
    if (!order) return;
    const createdAtTime = new Date(order.createdAt).getTime();
    const limitTime = createdAtTime + 30 * 60 * 1000;

    const interval = setInterval(() => {
      const remainingSecs = Math.floor((limitTime - Date.now()) / 1000);
      if (remainingSecs <= 0) {
        setTimeLeft(0);
        clearInterval(interval);
      } else {
        setTimeLeft(remainingSecs);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [order]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} phút ${secs < 10 ? "0" : ""}${secs} giây`;
  };

  // Hủy đơn hàng hoặc yêu cầu hủy đơn
  const handleCancelOrder = async () => {
    let confirmMsg = "Bạn có chắc chắn muốn hủy đơn hàng này?";
    if (order.status === "PREPARING") {
      confirmMsg = "Đơn hàng đang chuẩn bị. Bạn có muốn gửi yêu cầu hủy đơn tới shop duyệt?";
    }
    
    if (!window.confirm(confirmMsg)) return;

    try {
      setLoading(true);
      const res = await api.post(`/orders/${id}/cancel`);
      if (res.data.success) {
        alert(res.data.message);
        await fetchOrderDetail();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Không thể thực hiện yêu cầu hủy đơn.");
    } finally {
      setLoading(false);
    }
  };

  // Lấy trạng thái của các bước Stepper
  const getStepStatus = (stepName) => {
    if (!order) return "pending";
    const status = order.status;
    const flow = ["NEW", "CONFIRMED", "PREPARING", "SHIPPING", "DELIVERED"];
    
    const currentIndex = flow.indexOf(status);
    const stepIndex = flow.indexOf(stepName);

    if (status === "CANCELLED" || status === "CANCEL_REQUESTED") {
      return "disabled";
    }

    if (currentIndex >= stepIndex) {
      return currentIndex === stepIndex ? "active" : "completed";
    }
    return "pending";
  };

  if (loading && !order) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Đang tải chi tiết theo dõi đơn hàng...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <p className="text-red-500 font-bold mb-4">Không tìm thấy đơn hàng hoặc bạn không có quyền xem đơn hàng này.</p>
        <button onClick={() => navigate("/orders")} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold">
          Quay lại danh sách
        </button>
      </div>
    );
  }

  // Stepper steps configuration
  const steps = [
    { key: "NEW", label: "Chờ duyệt", desc: "Đơn hàng mới tạo", icon: Clock },
    { key: "CONFIRMED", label: "Đã xác nhận", desc: "Shop đã nhận đơn", icon: Check },
    { key: "PREPARING", label: "Chuẩn bị hàng", desc: "Đóng gói sản phẩm", icon: Package },
    { key: "SHIPPING", label: "Đang vận chuyển", desc: "Đã giao cho Shipper", icon: Truck },
    { key: "DELIVERED", label: "Hoàn thành", desc: "Nhận hàng thành công", icon: Smile },
  ];

  return (
    <div className="bg-gray-50 min-h-screen py-10 text-left">
      <div className="max-w-4xl mx-auto px-4 space-y-6">
        
        {/* BANNER THÀNH CÔNG SAU KHI ĐẶT */}
        {showSuccessAlert && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-2xl flex items-start gap-3">
            <Check className="h-6 w-6 text-green-600 bg-green-100 p-0.5 rounded-full shrink-0" />
            <div>
              <h4 className="font-bold text-green-800">Đặt hàng thành công!</h4>
              <p className="text-sm text-green-700 mt-0.5">Cảm ơn bạn đã mua hàng. Bạn có thể theo dõi tiến trình giao nhận bên dưới.</p>
            </div>
            <button onClick={() => setShowSuccessAlert(false)} className="ml-auto text-green-600 hover:text-green-800 font-bold text-sm">Đóng</button>
          </div>
        )}

        {/* NÚT QUAY LẠI */}
        <button
          onClick={() => navigate("/orders")}
          className="inline-flex items-center gap-2 text-gray-500 hover:text-indigo-600 font-bold transition"
        >
          <ArrowLeft size={18} />
          Quay lại Lịch sử đơn mua
        </button>

        {/* THÔNG TIN CHUNG ĐƠN HÀNG */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <span className="text-xs text-indigo-600 font-bold uppercase tracking-wider block">Mã đơn hàng</span>
            <h3 className="text-2xl font-black text-gray-800">#{order.id}</h3>
            <span className="text-sm text-gray-400 mt-1 block">Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            {/* THÔNG BÁO HỦY HOẶC NÚT HỦY */}
            {order.status === "CANCELLED" ? (
              <div className="bg-red-50 text-red-600 border border-red-100 font-bold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
                <XCircle size={18} />
                Đơn hàng này đã bị hủy
              </div>
            ) : order.status === "CANCEL_REQUESTED" ? (
              <div className="bg-orange-50 text-orange-600 border border-orange-100 font-bold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2">
                <AlertTriangle size={18} className="animate-bounce" />
                Đang chờ Shop duyệt yêu cầu hủy đơn
              </div>
            ) : timeLeft > 0 ? (
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center w-full">
                {/* Countdown display */}
                <div className="bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2">
                  <Clock size={16} />
                  <span>Hủy trong vòng: <strong>{formatTime(timeLeft)}</strong></span>
                </div>
                {/* Cancel button */}
                <button
                  onClick={handleCancelOrder}
                  disabled={loading}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-md shadow-red-100 cursor-pointer"
                >
                  {order.status === "PREPARING" ? "Gửi Yêu Cầu Hủy Đơn" : "Hủy Đơn Hàng"}
                </button>
              </div>
            ) : (
              <div className="bg-gray-100 text-gray-500 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5">
                <Info size={16} />
                Đã quá thời gian hủy đơn (30 phút)
              </div>
            )}
          </div>
        </div>

        {/* STEPPER TRẠNG THÁI TIẾN TRÌNH */}
        {order.status !== "CANCELLED" && order.status !== "CANCEL_REQUESTED" && (
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h4 className="font-bold text-gray-800 mb-6">Trạng thái giao hàng</h4>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-2 relative">
              {steps.map((step, index) => {
                const stepStatus = getStepStatus(step.key);
                const StepIcon = step.icon;

                return (
                  <React.Fragment key={step.key}>
                    {/* Step item */}
                    <div className="flex md:flex-col items-center gap-4 md:gap-2 flex-1 relative z-10">
                      {/* Circle Icon */}
                      <div
                        className={`h-12 w-12 rounded-full flex items-center justify-center border-2 transition ${
                          stepStatus === "completed"
                            ? "bg-green-500 border-green-500 text-white shadow-lg shadow-green-100"
                            : stepStatus === "active"
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 animate-pulse"
                            : "bg-white border-gray-200 text-gray-400"
                        }`}
                      >
                        <StepIcon size={20} />
                      </div>
                      
                      {/* Text */}
                      <div className="text-left md:text-center">
                        <span className={`block font-bold text-sm ${stepStatus === "active" ? "text-indigo-600" : stepStatus === "completed" ? "text-green-600" : "text-gray-500"}`}>
                          {step.label}
                        </span>
                        <span className="text-[11px] text-gray-400 block mt-0.5">{step.desc}</span>
                      </div>
                    </div>

                    {/* Line connector between steps (only show on large screens) */}
                    {index < steps.length - 1 && (
                      <div className="hidden md:block flex-1 h-[2px] bg-gray-200 -mt-10 relative z-0">
                        <div
                          className={`h-full transition-all duration-300 ${
                            stepStatus === "completed" ? "bg-green-500 w-full" : "bg-gray-200 w-0"
                          }`}
                        ></div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {/* CHI TIẾT SẢN PHẨM & THÔNG TIN GIAO NHẬN */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* SẢN PHẨM ĐÃ MUA */}
          <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-800 border-b pb-2">Danh sách sách mua</h4>
            
            <div className="divide-y divide-gray-100 space-y-3">
              {order.items?.map((item) => (
                <div key={item.id} className="flex gap-4 py-3 items-center">
                  <img
                    src={item.Book?.images || "https://placehold.co/100x130"}
                    alt={item.Book?.title}
                    className="w-14 h-20 object-cover rounded-xl border flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="font-bold text-sm text-gray-800 truncate">{item.Book?.title}</h5>
                    <p className="text-xs text-gray-400 mt-0.5">Tác giả: {item.Book?.author}</p>
                    <p className="text-xs text-gray-500 font-medium mt-1">Số lượng: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-gray-400 block">Đơn giá: {item.price.toLocaleString()}đ</span>
                    <span className="font-bold text-indigo-600 text-sm mt-0.5 block">
                      {(item.price * item.quantity).toLocaleString()}đ
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              {order.discountAmount > 0 && (
                <>
                  <div className="flex justify-between items-center text-sm text-gray-500 font-medium">
                    <span>Tạm tính:</span>
                    <span>
                      {(order.totalAmount + order.discountAmount).toLocaleString()}đ
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm text-green-600 font-bold">
                    <span>Giảm giá (Mã: {order.discountCode}):</span>
                    <span>- {order.discountAmount.toLocaleString()}đ</span>
                  </div>
                </>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-150">
                <span className="font-bold text-gray-850">Tổng thanh toán:</span>
                <span className="text-2xl font-black text-red-600">{order.totalAmount.toLocaleString()}đ</span>
              </div>
            </div>
          </div>

          {/* THÔNG TIN GIAO NHẬN */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-gray-800 border-b pb-2">Thông tin nhận hàng</h4>

            <div className="space-y-4 text-sm">
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Người nhận hàng</span>
                <span className="font-bold text-gray-800 mt-0.5 block">{order.fullName}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Số điện thoại liên hệ</span>
                <span className="font-semibold text-gray-700 mt-0.5 block">{order.phone}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Địa chỉ nhận hàng</span>
                <span className="text-gray-600 leading-relaxed mt-0.5 block">{order.address}</span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Hình thức thanh toán</span>
                <span className="font-bold text-gray-800 mt-0.5 block">
                  {order.paymentMethod === "COD" ? "Thanh toán khi nhận hàng (COD)" : "Ví điện tử (Mô phỏng)"}
                </span>
              </div>
              <div>
                <span className="text-xs text-gray-400 font-semibold block">Trạng thái thanh toán</span>
                <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded mt-1 ${
                  order.paymentStatus === "PAID" ? "bg-green-100 text-green-700" :
                  order.paymentStatus === "FAILED" ? "bg-red-100 text-red-700" :
                  "bg-amber-100 text-amber-700"
                }`}>
                  {order.paymentStatus === "PAID" ? "Đã thanh toán" :
                   order.paymentStatus === "FAILED" ? "Giao dịch thất bại / Hoàn tiền" :
                   "Chờ thanh toán"}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default OrderDetail;
