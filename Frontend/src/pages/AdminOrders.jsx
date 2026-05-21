import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { Settings, ShieldCheck, RefreshCw, User, Phone, MapPin, Calendar, CreditCard, CheckCircle, Package, Truck, ArrowRight, XCircle, AlertTriangle } from "lucide-react";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchAllOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/orders");
      if (res.data.success) {
        setOrders(res.data.data);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách đơn hàng:", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setActionLoadingId(orderId);
      const res = await api.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      if (res.data.success) {
        alert(res.data.message);
        // Cập nhật state cục bộ thay vì reload toàn bộ
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus, paymentStatus: newStatus === "DELIVERED" ? "PAID" : newStatus === "CANCELLED" && o.paymentMethod === "E-WALLET" ? "FAILED" : o.paymentStatus } : o))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || "Không thể cập nhật trạng thái đơn hàng.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleApproveCancel = async (orderId) => {
    if (window.confirm("Bạn đồng ý hủy đơn hàng này và hoàn trả lại số lượng sách vào kho?")) {
      await handleUpdateStatus(orderId, "CANCELLED");
    }
  };

  const handleRejectCancel = async (orderId) => {
    if (window.confirm("Bạn muốn từ chối yêu cầu hủy đơn hàng này và đưa trạng thái trở lại 'Chuẩn bị hàng'?")) {
      await handleUpdateStatus(orderId, "PREPARING");
    }
  };

  const getFilteredOrders = () => {
    if (filter === "ALL") return orders;
    if (filter === "CANCEL_REQUESTED") return orders.filter((o) => o.status === "CANCEL_REQUESTED");
    return orders.filter((o) => o.status === filter);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "NEW":
        return <span className="bg-blue-50 text-blue-600 border border-blue-100 text-xs font-bold px-2.5 py-1 rounded-full">Đơn hàng mới</span>;
      case "CONFIRMED":
        return <span className="bg-purple-50 text-purple-600 border border-purple-100 text-xs font-bold px-2.5 py-1 rounded-full">Đã xác nhận</span>;
      case "PREPARING":
        return <span className="bg-amber-50 text-amber-600 border border-amber-100 text-xs font-bold px-2.5 py-1 rounded-full">Chuẩn bị hàng</span>;
      case "SHIPPING":
        return <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-xs font-bold px-2.5 py-1 rounded-full">Đang giao hàng</span>;
      case "DELIVERED":
        return <span className="bg-green-50 text-green-600 border border-green-100 text-xs font-bold px-2.5 py-1 rounded-full">Đã giao thành công</span>;
      case "CANCELLED":
        return <span className="bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-2.5 py-1 rounded-full">Đã hủy đơn</span>;
      case "CANCEL_REQUESTED":
        return <span className="bg-orange-50 text-orange-600 border border-orange-100 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1"><AlertTriangle size={12} /> Yêu cầu hủy đơn</span>;
      default:
        return <span className="bg-gray-50 text-gray-600 border border-gray-100 text-xs font-bold px-2.5 py-1 rounded-full">{status}</span>;
    }
  };

  const tabs = [
    { key: "ALL", label: "Tất cả" },
    { key: "NEW", label: "Mới" },
    { key: "CONFIRMED", label: "Đã xác nhận" },
    { key: "PREPARING", label: "Đang chuẩn bị" },
    { key: "SHIPPING", label: "Đang giao" },
    { key: "DELIVERED", label: "Hoàn thành" },
    { key: "CANCEL_REQUESTED", label: "Yêu cầu hủy" },
    { key: "CANCELLED", label: "Đã hủy" },
  ];

  const filteredOrders = getFilteredOrders();

  if (loading && orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Đang tải trang quản lý admin...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10 text-left">
      <div className="max-w-6xl mx-auto px-4 space-y-6">
        
        {/* BANNER HEADER */}
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-md shadow-indigo-100">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-800">Quản lý Đơn hàng</h2>
              <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                <ShieldCheck size={14} className="text-green-500" /> Quyền hạn: Quản trị viên hệ thống
              </p>
            </div>
          </div>

          <button
            onClick={fetchAllOrders}
            className="flex items-center gap-2 border border-gray-200 bg-white hover:bg-gray-50 font-bold px-4 py-2.5 rounded-xl text-sm text-gray-600 transition shadow-sm cursor-pointer"
          >
            <RefreshCw size={16} />
            Làm mới
          </button>
        </div>

        {/* TABS LỌC */}
        <div className="flex overflow-x-auto gap-2 pb-3 mb-4 scrollbar-hide border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-xl transition duration-150 whitespace-nowrap cursor-pointer ${
                filter === tab.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
              }`}
            >
              {tab.label} ({
                tab.key === "ALL" ? orders.length :
                tab.key === "CANCEL_REQUESTED" ? orders.filter((o) => o.status === "CANCEL_REQUESTED").length :
                orders.filter((o) => o.status === tab.key).length
              })
            </button>
          ))}
        </div>

        {/* DANH SÁCH ĐƠN HÀNG */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-lg font-medium">Không tìm thấy đơn hàng nào thuộc bộ lọc này.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4 hover:shadow-md transition duration-200"
              >
                
                {/* LINE 1: ID, status, date, payment */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-black text-gray-800 text-lg">Đơn hàng #{order.id}</span>
                    {getStatusBadge(order.status)}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(order.createdAt).toLocaleString("vi-VN")}</span>
                    <span className="flex items-center gap-1"><CreditCard size={14} /> {order.paymentMethod} ({order.paymentStatus})</span>
                  </div>
                </div>

                {/* LINE 2: shipping, user, total, actions */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* SHIPMENT INFO */}
                  <div className="space-y-2 text-sm text-gray-600">
                    <h5 className="font-bold text-gray-800 text-xs uppercase tracking-wider">Thông tin giao nhận</h5>
                    <div className="space-y-1.5">
                      <p className="flex items-center gap-1.5"><User size={14} className="text-gray-400" /> <strong>{order.fullName}</strong> ({order.User?.email || "N/A"})</p>
                      <p className="flex items-center gap-1.5"><Phone size={14} className="text-gray-400" /> {order.phone}</p>
                      <p className="flex items-center gap-1.5"><MapPin size={14} className="text-gray-400" /> <span className="truncate max-w-[200px]" title={order.address}>{order.address}</span></p>
                    </div>
                  </div>

                  {/* PRICE SUM */}
                  <div className="flex flex-col justify-center">
                    <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Tổng thanh toán</span>
                    <span className="text-2xl font-black text-red-600 mt-1">
                      {order.totalAmount.toLocaleString()}đ
                    </span>
                    {order.discountAmount > 0 && (
                      <span className="text-xs text-green-600 font-bold mt-1">
                        Khấu trừ: -{order.discountAmount.toLocaleString()}đ ({order.discountCode})
                      </span>
                    )}
                  </div>

                  {/* ACTIONS SYSTEM */}
                  <div className="flex flex-wrap items-center md:justify-end gap-3 self-center">
                    {actionLoadingId === order.id ? (
                      <span className="text-xs text-gray-400 animate-pulse font-medium">Đang xử lý API...</span>
                    ) : (
                      <>
                        {/* Hành động phê duyệt yêu cầu hủy */}
                        {order.status === "CANCEL_REQUESTED" && (
                          <>
                            <button
                              onClick={() => handleApproveCancel(order.id)}
                              className="bg-red-500 hover:bg-red-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-red-100 cursor-pointer"
                            >
                              <CheckCircle size={14} /> Duyệt Hủy Đơn
                            </button>
                            <button
                              onClick={() => handleRejectCancel(order.id)}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 border cursor-pointer"
                            >
                              <XCircle size={14} /> Từ Chối Hủy
                            </button>
                          </>
                        )}

                        {/* Chu kỳ chuyển trạng thái bình thường */}
                        {order.status === "NEW" && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, "CONFIRMED")}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-indigo-100 cursor-pointer"
                          >
                            Xác Nhận Đơn Hàng <ArrowRight size={14} />
                          </button>
                        )}

                        {order.status === "CONFIRMED" && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, "PREPARING")}
                            className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-amber-100 cursor-pointer"
                          >
                            Chuẩn Bị Hàng Xong <ArrowRight size={14} />
                          </button>
                        )}

                        {order.status === "PREPARING" && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, "SHIPPING")}
                            className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-indigo-100 cursor-pointer"
                          >
                            Bàn Giao Vận Chuyển <ArrowRight size={14} />
                          </button>
                        )}

                        {order.status === "SHIPPING" && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, "DELIVERED")}
                            className="bg-green-500 hover:bg-green-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm shadow-green-100 cursor-pointer"
                          >
                            Đã Giao Thành Công <ArrowRight size={14} />
                          </button>
                        )}

                        {/* Nếu đơn đã hủy hoặc đã giao thành công */}
                        {["DELIVERED", "CANCELLED"].includes(order.status) && (
                          <span className="text-xs text-gray-400 bg-gray-50 border px-3 py-1.5 rounded-xl font-bold">
                            Đơn hàng đã khép lại
                          </span>
                        )}
                      </>
                    )}
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminOrders;
