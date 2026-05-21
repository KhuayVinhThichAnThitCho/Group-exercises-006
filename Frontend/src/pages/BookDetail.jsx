import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination } from 'swiper/modules';
import { ShoppingCart, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

// CSS Swiper
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH CHI TIẾT SÁCH
  // =========================
  useEffect(() => {
    const fetchBookDetail = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/books/${id}`);
        setBook(res.data.data);
        setRelatedBooks(res.data.relatedBooks || []);
        setQuantity(1);
      } catch (error) {
        console.error("Lỗi khi lấy chi tiết sách:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetail();
  }, [id]);

  // =========================
  // TĂNG GIẢM SỐ LƯỢNG
  // =========================
  const handleQuantityChange = (type) => {
    if (type === 'dec' && quantity > 1) {
      setQuantity(quantity - 1);
    }
    if (type === 'inc' && book && quantity < book.stock) {
      setQuantity(quantity + 1);
    }
  };

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen font-bold text-gray-600">
        Đang tải chi tiết sách...
      </div>
    );
  }

  // =========================
  // KHÔNG TÌM THẤY
  // =========================
  if (!book) {
    return (
      <div className="flex justify-center items-center min-h-screen font-bold text-red-500">
        Không tìm thấy cuốn sách này!
      </div>
    );
  }

  const bookImages = book.images ? [book.images] : [];

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="container mx-auto px-4 pt-6 max-w-6xl">
        
        {/* QUAY LẠI */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 mb-6 font-medium transition"
        >
          <ArrowLeft size={20} />
          Quay lại trang trước
        </button>

        {/* KHỐI CHI TIẾT */}
        <div className="bg-white rounded-2xl shadow-sm border p-6 md:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          
          {/* LEFT IMAGE (Chiếm 5 cột trên màn hình lớn) */}
          <div className="w-full md:col-span-5 flex flex-col items-center">
            {bookImages.length > 0 ? (
              <Swiper
                modules={[Navigation, Pagination]}
                navigation
                pagination={{ clickable: true }}
                className="w-full aspect-square md:h-[450px] rounded-xl border bg-gray-50 overflow-hidden"
              >
                {bookImages.map((imgUrl, index) => (
                  <SwiperSlide
                    key={index}
                    className="flex items-center justify-center p-4 bg-gray-50"
                  >
                    <img
                      src={imgUrl}
                      alt={`${book.title}-${index}`}
                      className="max-w-full max-h-full object-contain"
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            ) : (
              <div className="w-full aspect-square md:h-[450px] rounded-xl bg-gray-100 flex items-center justify-center text-gray-400 border">
                Không có hình ảnh
              </div>
            )}
          </div>

          {/* RIGHT INFO (Chiếm 7 cột trên màn hình lớn, căn lề trái rõ ràng) */}
          <div className="w-full md:col-span-7 flex flex-col justify-between items-start text-left">
            <div className="w-full">
              
              {/* DANH MỤC */}
              <span className="inline-block bg-blue-50 text-blue-600 text-xs font-semibold px-3 py-1 rounded-md mb-3">
                Danh mục: {book.category}
              </span>

              {/* TIÊU ĐỀ */}
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2 leading-tight">
                {book.title}
              </h1>

              {/* TÁC GIẢ */}
              <p className="text-gray-500 mb-4 text-sm">
                Tác giả: <span className="text-gray-800 font-medium ml-1">{book.author}</span>
              </p>

              {/* KHỐI GIÁ SÁCH (Căn trái toàn bộ) */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-4 mb-6 w-full">
                <span className="text-3xl font-bold text-red-600">
                  {(book.discountPrice || book.price).toLocaleString()}đ
                </span>
                {book.discountPrice && (
                  <span className="text-gray-400 line-through text-sm">
                    {book.price.toLocaleString()}đ
                  </span>
                )}
              </div>

              {/* THÔNG TIN KHO HÀNG */}
              <div className="flex gap-12 text-sm mb-6 border-b pb-4 border-gray-100 w-full">
                <div>
                  <p className="text-gray-400 mb-1">Tình trạng kho</p>
                  <p className={`font-semibold ${book.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {book.stock > 0 ? `Còn lại ${book.stock} cuốn` : 'Hết hàng'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 mb-1">Đã bán được</p>
                  <p className="font-semibold text-gray-800">
                    {book.sold || 0} cuốn
                  </p>
                </div>
              </div>

              {/* MÔ TẢ NỘI DUNG */}
              <div className="mb-6 w-full">
                <h3 className="font-bold text-gray-800 mb-2 text-sm uppercase tracking-wider">
                  Tóm tắt nội dung:
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line bg-gray-50/50 p-3 rounded-lg border border-gray-50">
                  {book.description || "Chưa có mô tả cho cuốn sách này."}
                </p>
              </div>
            </div>

            {/* HÀNH ĐỘNG MUA HÀNG (Nằm sát góc dưới bên trái) */}
            {book.stock > 0 && (
              <div className="flex flex-col sm:flex-row items-center gap-4 mt-4 w-full">
                
                {/* BỘ CHỌN SỐ LƯỢNG */}
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden bg-white h-12 shadow-sm">
                  <button
                    onClick={() => handleQuantityChange('dec')}
                    className="px-4 h-full bg-gray-50 hover:bg-gray-100 font-bold transition text-gray-600 border-r"
                  >
                    -
                  </button>
                  <span className="w-12 text-center font-bold text-gray-800">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityChange('inc')}
                    className="px-4 h-full bg-gray-50 hover:bg-gray-100 font-bold transition text-gray-600 border-l"
                  >
                    +
                  </button>
                </div>

                {/* NÚT THÊM GIỎ HÀNG */}
                <button
                  onClick={async () => {
                    const success = await addToCart(book.id, quantity);
                    if (success) {
                      alert(`Đã thêm ${quantity} cuốn vào giỏ hàng thành công!`);
                    }
                  }}
                  className="w-full sm:flex-1 h-12 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 rounded-xl transition shadow-md shadow-blue-200"
                >
                  <ShoppingCart size={18} />
                  Thêm Vào Giỏ Hàng
                </button>
              </div>
            )}

          </div>
        </div>

        {/* RELATED BOOKS */}
        {relatedBooks.length > 0 && (
          <div className="mt-14">
            <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-2 inline-block border-blue-500">
              📚 Cuốn Sách Tương Tự
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {relatedBooks.map((relBook) => {
                const relImgs = relBook.images ? [relBook.images] : [];
                return (
                  <div
                    key={relBook.id}
                    onClick={() => navigate(`/books/${relBook.id}`)}
                    className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-md cursor-pointer transition flex flex-col justify-between"
                  >
                    <div>
                      <img
                        src={relImgs.length > 0 ? relImgs[0] : 'https://placehold.co/300x400'}
                        alt={relBook.title}
                        className="w-full h-44 object-contain mb-3 bg-gray-50 rounded-lg p-2"
                      />
                      <h4 className="font-bold text-sm text-gray-800 line-clamp-2 title-height">
                        {relBook.title}
                      </h4>
                    </div>
                    <p className="text-xs text-red-500 font-semibold mt-2">
                      {relBook.price.toLocaleString()} đ
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default BookDetail;