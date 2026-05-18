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

            <button
              onClick={(e) => {
                e.stopPropagation();
                alert("Đã thêm vào giỏ hàng!");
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
        <div className="bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl p-8 mb-10 text-white shadow-lg flex flex-col md:flex-row items-center justify-between">
          <div>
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