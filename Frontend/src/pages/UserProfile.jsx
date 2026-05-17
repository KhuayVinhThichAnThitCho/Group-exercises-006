import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Phone, MapPin, Pencil } from "lucide-react";

const UserProfile = () => {
  const { user } = useSelector((state) => state.auth);

  const navigate = useNavigate();

  const profile = {
    name: user?.name || "Chưa cập nhật",
    phone: user?.phone || "Chưa cập nhật",
    address: user?.address || "Chưa cập nhật",
    avatar:
      user?.avatar ||
      "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix",
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-purple-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden border border-white/20">

        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-36 relative">
          <div className="absolute left-1/2 -bottom-16 transform -translate-x-1/2">
            <img
              src={profile.avatar}
              alt="avatar"
              className="w-32 h-32 rounded-full border-4 border-white shadow-xl object-cover bg-white"
            />
          </div>
        </div>

        {/* Content */}
        <div className="pt-20 px-8 pb-8 text-center">
          <h2 className="text-3xl font-bold text-gray-800">
            {profile.name}
          </h2>

          <p className="text-indigo-600 font-medium text-sm mt-1">
            Thành viên hệ thống
          </p>

          <div className="mt-8 space-y-4 max-w-md mx-auto text-left">

            {/* Phone */}
            <div className="flex items-center gap-4 p-4 bg-gray-50/60 rounded-xl border border-gray-100">
              <div className="bg-indigo-100 text-indigo-600 p-2.5 rounded-lg">
                <Phone size={18} />
              </div>

              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">
                  Số điện thoại
                </p>

                <p className="text-gray-700 font-medium mt-0.5">
                  {profile.phone}
                </p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-center gap-4 p-4 bg-gray-50/60 rounded-xl border border-gray-100">
              <div className="bg-purple-100 text-purple-600 p-2.5 rounded-lg">
                <MapPin size={18} />
              </div>

              <div>
                <p className="text-xs text-gray-400 font-bold uppercase">
                  Địa chỉ nhận hàng
                </p>

                <p className="text-gray-700 font-medium mt-0.5">
                  {profile.address}
                </p>
              </div>
            </div>

          </div>

          {/* Button */}
          <div className="mt-8 max-w-md mx-auto">
            <button
              onClick={() => navigate("/user/edit")}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 transition"
            >
              <Pencil size={18} />
              Chỉnh sửa thông tin hồ sơ
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default UserProfile;