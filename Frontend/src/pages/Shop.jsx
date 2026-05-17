import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, ShoppingCart, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axios';

const Shop = () => {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  // PHÂN TRANG STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 6; // Hiện đúng 6 cuốn sách trên mỗi trang

  // FILTERS
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: ''
  });

  // ==========================================
  // FETCH BOOKS FROM API (Đã tối ưu hóa logic nhận page)
  // ==========================================
  const fetchFilteredBooks = async (pageNumber = 1) => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      
      // Gửi thông tin phân trang lên API Backend
      params.append('page', pageNumber);
      params.append('limit', limit);

      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.sort) params.append('sort', filters.sort);

      const res = await api.get(`/books?${params.toString()}`);

      // Đồng bộ chuẩn cấu trúc dữ liệu theo findAndCountAll từ Backend gửi về
      setBooks(res.data.data || []);
      setTotalPages(res.data.totalPages || 1);
      setCurrentPage(pageNumber); // Đồng bộ lại số trang hiện tại sau khi gọi API thành công

    } catch (error) {
      console.error("Lỗi khi lọc danh sách sách:", error);
    } finally {
      setLoading(false);
    }
  };

  // Tự động fetch lại khi nhấn chuyển trang qua thanh pagination
  useEffect(() => {
    fetchFilteredBooks(currentPage);
  }, [currentPage]);

  // Tự động fetch lại và ÉP VỀ TRANG 1 khi người dùng đổi danh mục hoặc đổi kiểu sắp xếp liên tục
  useEffect(() => {
    fetchFilteredBooks(1);
  }, [filters.category, filters.sort]);

  // INPUT CHANGE
  const handleInputChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  // APPLY FILTER (Bấm nút "Áp dụng bộ lọc" ép về trang 1)
  const handleApplyFilters = (e) => {
    e.preventDefault();
    fetchFilteredBooks(1);
  };

  // RESET FILTER
  const handleResetFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      sort: ''
    });

    setTimeout(() => {
      fetchFilteredBooks(1);
    }, 50);
  };

  // XỬ LÝ CHUYỂN TRANG
  const handlePageChange = (pageNumber) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Giao diện hiển thị các số trang [1, 2, 3...]
  const renderPageNumbers = () => {
    const pages = [];
    for (let i = 1; i <= totalPages; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`w-10 h-10 rounded-xl text-sm font-bold transition flex items-center justify-center ${
            currentPage === i
              ? 'bg-blue-600 text-white shadow-md shadow-blue-100'
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          {i}
        </button>
      );
    }
    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <div className="container mx-auto px-4 pt-6">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* SIDEBAR */}
          <div className="w-full lg:w-1/4 bg-white p-6 rounded-2xl border shadow-sm h-fit">
            <div className="flex items-center gap-2 font-extrabold text-lg text-gray-800 mb-6 border-b pb-3">
              <SlidersHorizontal size={20} className="text-blue-600" />
              <h2>Bộ lọc tìm kiếm</h2>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-5">
              {/* SEARCH */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Từ khóa</label>
                <div className="relative">
                  <input
                    type="text"
                    name="search"
                    value={filters.search}
                    onChange={handleInputChange}
                    placeholder="Tên sách, tác giả..."
                    className="w-full pl-9 pr-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-blue-500 transition bg-gray-50"
                  />
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
                </div>
              </div>

              {/* CATEGORY */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Danh mục sách</label>
                <select
                  name="category"
                  value={filters.category}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-blue-500 transition bg-gray-50 cursor-pointer"
                >
                  <option value="">Tất cả danh mục</option>
                  <option value="Văn học">Văn học</option>
                  <option value="Kinh tế">Kinh tế</option>
                  <option value="Kỹ năng sống">Kỹ năng sống</option>
                  <option value="Ngoại ngữ">Ngoại ngữ</option>
                </select>
              </div>

              {/* PRICE */}
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Khoảng giá (đ)</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    name="minPrice"
                    value={filters.minPrice}
                    onChange={handleInputChange}
                    placeholder="Từ"
                    className="w-1/2 px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-blue-500 transition bg-gray-50"
                  />
                  <span className="text-gray-400">-</span>
                  <input
                    type="number"
                    name="maxPrice"
                    value={filters.maxPrice}
                    onChange={handleInputChange}
                    placeholder="Đến"
                    className="w-1/2 px-3 py-2 border rounded-xl text-sm focus:outline-none focus:border-blue-500 transition bg-gray-50"
                  />
                </div>
              </div>

              {/* BUTTONS */}
              <div className="pt-2 space-y-2">
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-sm transition shadow-md shadow-blue-100">
                  Áp dụng bộ lọc
                </button>
                <button type="button" onClick={handleResetFilters} className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm transition">
                  Xóa bộ lọc
                </button>
              </div>
            </form>
          </div>

          {/* CONTENT */}
          <div className="w-full lg:w-3/4">
            {/* TOPBAR */}
            <div className="bg-white p-4 rounded-2xl border shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">

              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-400 uppercase">Sắp xếp:</span>
                <select
                  name="sort"
                  value={filters.sort}
                  onChange={handleInputChange}
                  className="border rounded-xl text-sm px-3 py-1.5 focus:outline-none focus:border-blue-500 transition bg-gray-50 cursor-pointer font-medium"
                >
                  <option value="">Mới nhất</option>
                  <option value="bestseller">Bán chạy nhất</option>
                  <option value="price_asc">Giá: Thấp đến Cao</option>
                  <option value="price_desc">Giá: Cao đến Thấp</option>
                </select>
              </div>
            </div>

            {/* BOOKS GRID */}
            {loading ? (
              <div className="text-center py-20 font-semibold text-gray-500">Đang tìm kiếm sách...</div>
            ) : books.length > 0 ? (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {books.map((book) => {
                    const coverImg = book.images ? book.images : 'https://placehold.co/300x400';

                    return (
                      <div
                        key={book.id}
                        onClick={() => navigate(`/books/${book.id}`)}
                        className="bg-white border rounded-2xl p-4 shadow-sm hover:shadow-lg transition group cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative overflow-hidden rounded-xl mb-4 bg-gray-50 flex items-center justify-center">
                            <img src={coverImg} alt={book.title} className="w-full h-48 object-contain transform group-hover:scale-105 transition duration-300 p-2" />
                            {book.discountPrice && (
                              <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                                -{Math.round((1 - book.discountPrice / book.price) * 100)}%
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-blue-500 uppercase tracking-wider">{book.category}</span>
                          <h3 className="font-bold text-gray-800 text-sm mt-0.5 truncate" title={book.title}>{book.title}</h3>
                          <p className="text-gray-400 text-xs mt-0.5">{book.author}</p>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-md font-black text-red-600">{(book.discountPrice || book.price).toLocaleString()}đ</span>
                            {book.discountPrice && <span className="text-gray-400 line-through text-[11px]">{book.price.toLocaleString()}đ</span>}
                          </div>
                          <div className="flex justify-between items-center mt-3 border-t pt-2 border-gray-50">
                            <span className="text-[11px] text-gray-400 font-medium">Đã bán: {book.sold || 0}</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); alert('Đã thêm vào giỏ!'); }}
                              className="bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white p-1.5 rounded-xl transition"
                            >
                              <ShoppingCart size={15} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* THANH ĐIỀU HƯỚNG PHÂN TRANG */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-10">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="w-10 h-10 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 transition flex items-center justify-center disabled:opacity-50"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    {renderPageNumbers()}
                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="w-10 h-10 rounded-xl border border-gray-200 bg-white text-gray-600 hover:bg-gray-100 transition flex items-center justify-center disabled:opacity-50"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white text-center py-20 rounded-2xl border border-dashed text-gray-400 font-medium">
                Không tìm thấy cuốn sách nào khớp với điều kiện lọc của bạn.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Shop;