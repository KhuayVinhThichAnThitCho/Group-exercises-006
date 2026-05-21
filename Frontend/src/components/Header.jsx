import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, ShoppingCart, User, Store, LogOut, ChevronDown, ClipboardList, Settings } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useCart } from '../context/CartContext';

const Header = () => {
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const { cartCount } = useCart();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    window.location.reload();
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        
        {/* LOGO */}
        <Link to="/home" className="flex items-center gap-2 font-black text-xl text-indigo-600 tracking-tight shrink-0">
          <BookOpen className="h-7 w-7" />
          <span>Book<span className="text-gray-900">Group12</span></span>
        </Link>

        {/* NAV ACTIONS */}
        <nav className="flex items-center gap-2 sm:gap-4">
          <Link to="/shop" className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-indigo-600 px-3 py-2 rounded-xl transition">
            <Store size={18} />
            <span className="hidden sm:inline">Cửa hàng</span>
          </Link>

          <Link to="/cart" className="text-gray-600 hover:text-indigo-600 p-2 rounded-xl relative transition">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white font-bold text-[10px] h-4 w-4 rounded-full flex items-center justify-center animate-bounce">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="h-6 w-[1px] bg-gray-200 mx-1"></div>

          {/* MENU DROPDOWN THÀNH VIÊN + ĐĂNG XUẤT */}
          <div className="relative">
            <button 
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 bg-gray-50 border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 p-1.5 sm:px-3 sm:py-1.5 rounded-xl transition cursor-pointer select-none"
            >
              <div className="bg-indigo-600 h-7 w-7 rounded-lg flex items-center justify-center text-white">
                <User size={16} />
              </div>
              <span className="text-sm font-bold text-gray-700 hidden md:inline">
                {user?.name || "Thành viên"}
              </span>
              <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Menu thả xuống */}
            {showDropdown && (
              <div 
                className="absolute right-0 mt-2 w-52 bg-white border border-gray-100 rounded-2xl shadow-xl py-2 z-50 text-left animate-fadeIn"
                onMouseLeave={() => setShowDropdown(false)}
              >
                <Link 
                  to="/user/profile" 
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 font-medium transition"
                >
                  <User size={16} className="text-gray-400" />
                  Hồ sơ của tôi
                </Link>

                <Link 
                  to="/orders" 
                  onClick={() => setShowDropdown(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 font-medium transition"
                >
                  <ClipboardList size={16} className="text-gray-400" />
                  Đơn mua của tôi
                </Link>

                {user?.role === 'admin' && (
                  <Link 
                    to="/admin/orders" 
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-indigo-600 hover:bg-indigo-50 font-bold transition"
                  >
                    <Settings size={16} className="text-indigo-500" />
                    Quản lý đơn hàng (Admin)
                  </Link>
                )}
                
                <hr className="border-gray-100 my-1" />
                
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 font-bold text-left transition cursor-pointer"
                >
                  <LogOut size={16} />
                  Đăng xuất
                </button>
              </div>
            )}
          </div>
        </nav>

      </div>
    </header>
  );
};

export default Header;