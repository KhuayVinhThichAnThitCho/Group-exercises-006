import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { ClipboardList, Calendar, MapPin, CreditCard, ChevronRight, Eye } from "lucide-react";

const Orders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("ALL");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.get("/orders");
        if (res.data.success) {
          setOrders(res.data.data);
        }
      } catch (error) {
        console.error("Lỗi khi tải lịch sử đơn hàng:", error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case "NEW":
        return <span className="bg-blue-50 text-blue-600 border border-blue-100 text-xs font-bold px-3 py-1 rounded-full">Đơn hàng mới</span>;
      case "CONFIRMED":
        return <span className="bg-purple-50 text-purple-600 border border-purple-100 text-xs font-bold px-3 py-1 rounded-full">Đã xác nhận</span>;
      case "PREPARING":
        return <span className="bg-amber-50 text-amber-600 border border-amber-100 text-xs font-bold px-3 py-1 rounded-full">Shop đang chuẩn bị hàng</span>;
      case "SHIPPING":
        return <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 text-xs font-bold px-3 py-1 rounded-full">Đang giao hàng</span>;
      case "DELIVERED":
        return <span className="bg-green-50 text-green-600 border border-green-100 text-xs font-bold px-3 py-1 rounded-full">Đã giao thành công</span>;
      case "CANCELLED":
        return <span className="bg-red-50 text-red-600 border border-red-100 text-xs font-bold px-3 py-1 rounded-full">Đã hủy đơn</span>;
      case "CANCEL_REQUESTED":
        return <span className="bg-orange-50 text-orange-600 border border-orange-100 text-xs font-bold px-3 py-1 rounded-full">Yêu cầu hủy hàng</span>;
      default:
        return <span className="bg-gray-50 text-gray-600 border border-gray-100 text-xs font-bold px-3 py-1 rounded-full">{status}</span>;
    }
  };

  const getFilteredOrders = () => {
    if (activeTab === "ALL") return orders;
    if (activeTab === "NEW") return orders.filter((o) => o.status === "NEW" || o.status === "CONFIRMED");
    if (activeTab === "PREPARING") return orders.filter((o) => o.status === "PREPARING");
    if (activeTab === "SHIPPING") return orders.filter((o) => o.status === "SHIPPING");
    if (activeTab === "DELIVERED") return orders.filter((o) => o.status === "DELIVERED");
    if (activeTab === "CANCELLED") return orders.filter((o) => o.status === "CANCELLED" || o.status === "CANCEL_REQUESTED");
    return orders;
  };

  const tabs = [
    { key: "ALL", label: "Tất cả" },
    { key: "NEW", label: "Chờ duyệt & Xác nhận" },
    { key: "PREPARING", label: "Đang chuẩn bị" },
    { key: "SHIPPING", label: "Đang giao" },
    { key: "DELIVERED", label: "Đã giao" },
    { key: "CANCELLED", label: "Đơn hủy / Yêu cầu hủy" },
  ];

  const filteredOrders = getFilteredOrders();

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-500 font-medium">Đang tải lịch sử đơn hàng...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* TIÊU ĐỀ */}
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-indigo-600 p-2.5 rounded-2xl text-white shadow-md shadow-indigo-100">
            <ClipboardList className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-800">
            Đơn mua của tôi
          </h2>
        </div>

        {/* TABS PHÂN LOẠI */}
        <div className="flex overflow-x-auto gap-2 pb-3 mb-6 scrollbar-hide border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition duration-150 whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-800 hover:bg-gray-100"
              }`}
            >
              {tab.label} ({
                tab.key === "ALL" ? orders.length :
                tab.key === "NEW" ? orders.filter((o) => o.status === "NEW" || o.status === "CONFIRMED").length :
                tab.key === "PREPARING" ? orders.filter((o) => o.status === "PREPARING").length :
                tab.key === "SHIPPING" ? orders.filter((o) => o.status === "SHIPPING").length :
                tab.key === "DELIVERED" ? orders.filter((o) => o.status === "DELIVERED").length :
                orders.filter((o) => o.status === "CANCELLED" || o.status === "CANCEL_REQUESTED").length
              })
            </button>
          ))}
        </div>

        {/* DANH SÁCH ĐƠN HÀNG */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <p className="text-gray-400 text-lg">Không tìm thấy đơn hàng nào.</p>
            <Link to="/shop" className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl transition">
              Tiếp tục mua sách
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-md transition duration-200 text-left"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-800 text-lg">Đơn hàng #{order.id}</span>
                    {getStatusBadge(order.status)}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-2 gap-x-6 text-sm text-gray-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={16} className="text-gray-400" />
                      <span>Ngày đặt: {new Date(order.createdAt).toLocaleString("vi-VN")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin size={16} className="text-gray-400" />
                      <span className="truncate max-w-[200px]" title={order.address}>Giao tới: {order.address}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <CreditCard size={16} className="text-gray-400" />
                      <span>Hình thức: {order.paymentMethod === "COD" ? "Thanh toán COD" : "Ví điện tử"}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 pt-4 md:pt-0 border-t md:border-none border-gray-50">
                  <div className="text-left md:text-right">
                    <span className="text-xs text-gray-400 block font-medium">Tổng tiền</span>
                    <span className="text-xl font-bold text-red-600">
                      {order.totalAmount.toLocaleString()}đ
                    </span>
                  </div>

                  <button
                    onClick={() => navigate(`/orders/${order.id}`)}
                    className="flex items-center gap-2 border border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    <Eye size={16} />
                    <span>Theo dõi</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default Orders;
