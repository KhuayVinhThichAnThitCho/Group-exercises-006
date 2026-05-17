import React, { useEffect, useState } from "react";
import { ShoppingCart, Flame, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// Import Swiper React components và các modules cần thiết
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';

// Import CSS Swiper chuẩn
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const Home = () => {
  const [bestsellers, setBestsellers] = useState([]);
  const [newest, setNewest] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [resBest, resNew, resPromo] = await Promise.all([
          api.get("/books?sort=bestseller"),
          api.get("/books?sort=newest"),
          api.get("/books?sort=promotion"),
        ]);

        setBestsellers(resBest.data.data.slice(0, 10));
        setNewest(resNew.data.data);
        setPromotions(resPromo.data.data);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu trang chủ:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // Cấu hình responsive cho slider (Màn hình lớn hiện đúng 5 cuốn)
  const swiperBreakpoints = {
    320: { slidesPerView: 2, spaceBetween: 12 }, // Điện thoại: Hiện 2 cuốn
    768: { slidesPerView: 3, spaceBetween: 16 }, // Máy tính bảng: Hiện 3 cuốn
    1024: { slidesPerView: 5, spaceBetween: 24 } // Màn hình lớn: Hiện đúng 5 cuốn
  };

  const BookCard = ({ book }) => {
    const mainImage = book.images
      ? book.images
      : "https://placehold.co/300x400?text=No+Image";

    return (
      <div
        onClick={() => navigate(`/books/${book.id}`)}
        className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-lg transition duration-300 group cursor-pointer h-full flex flex-col justify-between"
      >
        <div>
          <div className="relative overflow-hidden rounded-lg mb-4 aspect-[3/4]">
            <img
              src={mainImage}
              alt={book.title}
              className="w-full h-full object-cover transform group-hover:scale-105 transition duration-300"
            />
            {book.discountPrice && (
              <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                -{Math.round((1 - book.discountPrice / book.price) * 100)}%
              </span>
            )}
          </div>

          <h3 className="font-bold text-gray-800 text-sm line-clamp-2 mb-1" title={book.title}>
            {book.title}
          </h3>
          <p className="text-gray-500 text-xs mb-2 truncate">{book.author}</p>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline gap-1 mt-1">
            <span className="text-red-600 font-bold text-sm">
              {(book.discountPrice || book.price).toLocaleString()}đ
            </span>
            {book.discountPrice && (
              <span className="text-gray-400 line-through text-[11px]">
                {book.price.toLocaleString()}đ
              </span>
            )}
          </div>

          <div className="flex justify-between items-center mt-3 border-t pt-2 border-gray-100">
            <span className="text-[11px] text-gray-400">Đã bán: {book.sold}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                alert("Thêm vào giỏ hàng thành công!");
              }}
              className="text-blue-600 hover:text-white border border-blue-600 hover:bg-blue-600 p-1.5 rounded-full transition"
            >
              <ShoppingCart size={14} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen font-bold text-gray-600 text-lg">
        Đang tải danh sách sách...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-16 home-swiper">
      <div className="container mx-auto px-4 pt-6 max-w-6xl">
        
        {/* Banner Khuyến Mãi */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-8 mb-10 text-white shadow-lg flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0">
            <h1 className="text-3xl md:text-5xl font-extrabold mb-4">
              Ngày Hội Sách Giảm Sốc!
            </h1>
            <p className="text-lg md:text-xl opacity-90 mb-6">
              Đọc sách thông minh - Rinh nghìn ưu đãi.
            </p>
            <button
              onClick={() => navigate("/shop")}
              className="bg-white text-red-600 font-bold py-3 px-8 rounded-full hover:bg-gray-100 transition shadow-md"
            >
              Xem Ngay Cửa Hàng
            </button>
          </div>
        </div>

        <style>{`
          /* Thiết lập chung cho nút bấm điều hướng */
          .home-swiper .swiper-button-next, 
          .home-swiper .swiper-button-prev {
            color: #1f2937 !important;
            background: rgba(255, 255, 255, 0.75) !important; /* Màu trắng mờ 75% */
            backdrop-filter: blur(4px); /* Tạo hiệu ứng kính mờ nghệ thuật */
            width: 44px !important;
            height: 44px !important;
            border-radius: 50% !important;
            border: 1px solid rgba(229, 231, 235, 0.5) !important;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
            opacity: 0; /* Mặc định ẩn hoàn toàn */
            visibility: hidden;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          }

          /* Tinh chỉnh size chữ mũi tên bên trong */
          .home-swiper .swiper-button-next:after, 
          .home-swiper .swiper-button-prev:after {
            font-size: 14px !important;
            font-weight: 900 !important;
          }

          /* Khi rê chuột vào danh mục thì hiện nút lên mờ mờ */
          .home-swiper .swiper:hover .swiper-button-next,
          .home-swiper .swiper:hover .swiper-button-prev {
            opacity: 0.85;
            visibility: visible;
          }

          /* Khi đưa chuột vào chính diện nút bấm thì sáng rõ và to lên */
          .home-swiper .swiper-button-next:hover, 
          .home-swiper .swiper-button-prev:hover {
            opacity: 1 !important;
            background: #ffffff !important; /* Mất hiệu ứng mờ, hiện rõ nét */
            transform: scale(1.08);
            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12) !important;
          }

          /* Tối ưu vùng đệm hiển thị card sách */
          .home-swiper .swiper {
            padding: 10px 4px 36px 4px !important;
          }

          /* Custom lại chấm tròn chuyển trang phía dưới */
          .home-swiper .swiper-pagination-bullet {
            background: #d1d5db !important;
            opacity: 0.6;
            transition: all 0.2s ease;
          }
          .home-swiper .swiper-pagination-bullet-active {
            background: #3b82f6 !important;
            width: 16px !important; /* Kéo dãn chấm đang active nhìn hiện đại */
            border-radius: 4px !important;
            opacity: 1;
          }
        `}</style>

        {/* Section: Sách Khuyến Mãi */}
        {promotions.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center gap-2 mb-4 border-b-2 border-orange-500 pb-2 inline-flex">
              <Flame className="text-orange-500" size={24} />
              <h2 className="text-xl font-bold text-gray-800">🔥 Đang Giảm Giá</h2>
            </div>
            
            <Swiper
              modules={[Navigation, Pagination]}
              navigation
              pagination={{ clickable: true }}
              breakpoints={swiperBreakpoints}
              className="w-full"
            >
              {promotions.map((book) => (
                <SwiperSlide key={book.id} className="h-auto">
                  <BookCard book={book} />
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
        )}

        {/* Section: Bán Chạy Nhất */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4 border-b-2 border-red-500 pb-2 inline-flex">
            <Flame className="text-red-500" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Sách Bán Chạy Nhất</h2>
          </div>
          
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            breakpoints={swiperBreakpoints}
            className="w-full"
          >
            {bestsellers.map((book) => (
              <SwiperSlide key={book.id} className="h-auto">
                <BookCard book={book} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Section: Sách Mới Nhất */}
        <div>
          <div className="flex items-center gap-2 mb-4 border-b-2 border-green-500 pb-2 inline-flex">
            <Sparkles className="text-green-500" size={24} />
            <h2 className="text-xl font-bold text-gray-800">Sách Mới Xuất Bản</h2>
          </div>
          
          <Swiper
            modules={[Navigation, Pagination]}
            navigation
            pagination={{ clickable: true }}
            breakpoints={swiperBreakpoints}
            className="w-full"
          >
            {newest.map((book) => (
              <SwiperSlide key={book.id} className="h-auto">
                <BookCard book={book} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

      </div>
    </div>
  );
};

export default Home;