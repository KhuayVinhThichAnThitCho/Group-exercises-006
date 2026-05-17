import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Facebook, Github, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 border-t border-gray-800">
      <div className="container mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Cột 1: Giới thiệu */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 font-black text-xl text-white">
            <BookOpen className="h-6 w-6 text-indigo-500" />
            <span>BookGroup12</span>
          </div>
          <p className="text-sm leading-relaxed text-gray-400">
            Hệ thống bán sách trực tuyến bảo mật, tiện lợi. Nơi lan tỏa tri thức đến mọi thành viên trong nhóm.
          </p>
        </div>

        {/* Cột 2: Menu nhanh */}
        <div className="space-y-3">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Khám phá</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/home" className="hover:text-white transition">Trang chủ</Link></li>
            <li><Link to="/shop" className="hover:text-white transition">Danh mục sách</Link></li>
            <li><Link to="/user/profile" className="hover:text-white transition">Hồ sơ cá nhân</Link></li>
          </ul>
        </div>

        {/* Cột 3: Liên hệ */}
        <div className="space-y-4">
          <h4 className="text-white font-bold text-sm uppercase tracking-wider">Kết nối với chúng tôi</h4>
          <div className="flex gap-4">
            <a href="#" className="p-2 bg-gray-800 hover:bg-indigo-600 hover:text-white rounded-xl transition"><Facebook size={18} /></a>
            <a href="#" className="p-2 bg-gray-800 hover:bg-indigo-600 hover:text-white rounded-xl transition"><Github size={18} /></a>
            <a href="#" className="p-2 bg-gray-800 hover:bg-indigo-600 hover:text-white rounded-xl transition"><Mail size={18} /></a>
          </div>
          <p className="text-xs text-gray-500">© 2026 Group12 - Các công nghệ phần mềm mới.</p>
        </div>

      </div>
    </footer>
  );
};

export default Footer;