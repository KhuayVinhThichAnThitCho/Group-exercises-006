import React, { useEffect, useState } from "react";
import {
  ShoppingCart,
  Flame,
  Sparkles,
  Eye,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import api from "../api/axios";

// Swiper
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";

// CSS
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// =========================
// BOOK SECTION COMPONENT
// =========================
const BookSection = ({
  title,
  icon,
  color,
  books,
  swiperBreakpoints,
  BookCard,
}) => {
  if (!books || books.length === 0) return null;

  return (
    <div className="mb-12">
      <div
        className={`flex items-center gap-2 mb-4 border-b-2 ${color} pb-2 inline-flex`}
      >
        {icon}

        <h2 className="text-xl font-bold text-gray-800">
          {title}
        </h2>
      </div>

      <Swiper
        modules={[Navigation, Pagination]}
        navigation
        pagination={{ clickable: true }}
        breakpoints={swiperBreakpoints}
        className="w-full"
      >
        {books.map((book) => (
          <SwiperSlide key={book.id} className="h-auto">
            <BookCard book={book} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

// =========================
// HOME COMPONENT
// =========================
const Home = () => {
  const [bestsellers, setBestsellers] = useState([]);
  const [mostViewed, setMostViewed] = useState([]);
  const [newest, setNewest] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // =========================
  // FETCH DATA
  // =========================
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);

        const [resBest, resView, resNew, resPromo] =
          await Promise.all([
            api.get("/books/best-sellers"),
            api.get("/books/most-viewed"),
            api.get("/books?sort=newest"),
            api.get("/books?sort=promotion"),
          ]);

        setBestsellers(resBest.data.data || []);
        setMostViewed(resView.data.data || []);
        setNewest(resNew.data.data || []);
        setPromotions(resPromo.data.data || []);

      } catch (error) {
        console.error(
          "Lỗi khi lấy dữ liệu trang chủ:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // =========================
  // RESPONSIVE SLIDER
  // =========================
  const swiperBreakpoints = {
    320: {
      slidesPerView: 2,
      spaceBetween: 12,
    },

    768: {
      slidesPerView: 3,
      spaceBetween: 16,
    },

    1024: {
      slidesPerView: 5,
      spaceBetween: 24,
    },
  };

  // =========================
  // BOOK CARD
  // =========================
  const BookCard = ({ book }) => {
    const mainImage =
      book.images ||
      "https://placehold.co/300x400?text=No+Image";

    return (
      <div
        onClick={() => navigate(`/books/${book.id}`)}
        className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-lg transition duration-300 group cursor-pointer h-full flex flex-col justify-between"
      >
        <div>
          {/* IMAGE */}
          <div className="relative overflow-hidden rounded-lg mb-4 aspect-[3/4]">
            <img
              src={mainImage}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
            />

            {book.discountPrice && (
              <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">
                -
                {Math.round(
                  (1 - book.discountPrice / book.price) *
                    100
                )}
                %
              </span>
            )}
          </div>

          {/* TITLE */}
          <h3
            className="font-bold text-gray-800 text-sm line-clamp-2 mb-1"
            title={book.title}
          >
            {book.title}
          </h3>

          {/* AUTHOR */}
          <p className="text-gray-500 text-xs mb-2 truncate">
            {book.author}
          </p>
        </div>

        <div>
          {/* PRICE */}
          <div className="flex flex-wrap items-baseline gap-1 mt-1">
            <span className="text-red-600 font-bold text-sm">
              {(book.discountPrice || book.price).toLocaleString()}
              đ
            </span>

            {book.discountPrice && (
              <span className="text-gray-400 line-through text-[11px]">
                {book.price.toLocaleString()}đ
              </span>
            )}
          </div>

          {/* FOOTER */}
          <div className="flex justify-between items-center mt-3 border-t pt-2 border-gray-100">
            <div className="flex flex-col">
              <span className="text-[11px] text-gray-400">
                Đã bán: {book.sold || 0}
              </span>

              <span className="text-[11px] text-gray-400">
                👁 {book.views || 0} lượt xem
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // =========================
  // LOADING
  // =========================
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

        {/* BANNER */}
        <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-8 md:p-12 mb-10 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between border border-white/10">
          {/* Background overlay circles */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/20 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>
          
          <div className="relative z-10 max-w-xl text-left space-y-6">
            <span className="bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full inline-block">
              ✨ Chào Mừng Đến Với BookGroup12
            </span>
            <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Khám Phá <br />Thế Giới Tri Thức
            </h1>
            <p className="text-md md:text-lg text-indigo-200/80 leading-relaxed font-medium">
              Tìm kiếm hàng ngàn đầu sách hay nhất thuộc mọi lĩnh vực với chất lượng tuyệt đỉnh và ưu đãi ngập tràn.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => navigate("/shop")}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-8 rounded-2xl transition duration-200 shadow-lg shadow-indigo-500/35 hover:scale-[1.02] cursor-pointer"
              >
                Khám phá ngay
              </button>
              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl px-5 py-3 flex items-center gap-3">
                <span className="font-black text-xl text-indigo-400">20%</span>
                <span className="text-xs text-gray-400 font-semibold uppercase leading-tight">Mã giảm giá<br/><span className="text-white font-bold">GROUP12</span></span>
              </div>
            </div>
          </div>
          
          {/* Banner Graphic */}
          <div className="relative mt-8 md:mt-0 w-full md:w-2/5 aspect-video md:aspect-square flex items-center justify-center pointer-events-none">
            <div className="absolute w-72 h-72 bg-gradient-to-tr from-indigo-500/30 to-purple-500/30 rounded-3xl blur-[40px] animate-pulse"></div>
            <img 
              src="/premium_book_banner.png" 
              alt="Premium Books" 
              className="relative z-10 w-full max-w-[320px] object-contain rounded-2xl shadow-2xl border border-white/10 transform hover:rotate-2 hover:scale-105 transition duration-500" 
            />
          </div>
        </div>

        {/* CUSTOM SWIPER STYLE */}
        <style>{`
          .home-swiper .swiper-button-next,
          .home-swiper .swiper-button-prev {
            color: #1f2937 !important;
            background: rgba(255,255,255,0.8) !important;
            width: 44px !important;
            height: 44px !important;
            border-radius: 9999px !important;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08) !important;
          }

          .home-swiper .swiper-button-next:after,
          .home-swiper .swiper-button-prev:after {
            font-size: 14px !important;
            font-weight: bold !important;
          }

          .home-swiper .swiper {
            padding: 10px 4px 36px 4px !important;
          }

          .home-swiper .swiper-pagination-bullet {
            background: #d1d5db !important;
            opacity: 0.6;
          }

          .home-swiper .swiper-pagination-bullet-active {
            background: #3b82f6 !important;
            width: 16px !important;
            border-radius: 4px !important;
            opacity: 1;
          }
        `}</style>

        {/* PROMOTION */}
        <BookSection
          title="Đang Giảm Giá"
          icon={<Flame className="text-orange-500" size={24} />}
          color="border-orange-500"
          books={promotions}
          swiperBreakpoints={swiperBreakpoints}
          BookCard={BookCard}
        />

        {/* BEST SELLER */}
        <BookSection
          title="Sách Bán Chạy Nhất"
          icon={<Flame className="text-red-500" size={24} />}
          color="border-red-500"
          books={bestsellers}
          swiperBreakpoints={swiperBreakpoints}
          BookCard={BookCard}
        />

        {/* MOST VIEWED */}
        <BookSection
          title="Sách Xem Nhiều Nhất"
          icon={<Eye className="text-purple-500" size={24} />}
          color="border-purple-500"
          books={mostViewed}
          swiperBreakpoints={swiperBreakpoints}
          BookCard={BookCard}
        />

        {/* NEWEST */}
        <BookSection
          title="Sách Mới Xuất Bản"
          icon={
            <Sparkles className="text-green-500" size={24} />
          }
          color="border-green-500"
          books={newest}
          swiperBreakpoints={swiperBreakpoints}
          BookCard={BookCard}
        />
      </div>
    </div>
  );
};

export default Home;