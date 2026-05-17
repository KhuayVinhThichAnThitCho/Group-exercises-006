const Book = require("../models/book.model");
const { Op } = require("sequelize");

// 1. LẤY TOÀN BỘ SÁCH + FILTER + SORT + PHÂN TRANG
exports.getAllBooks = async (filters) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort,
    page = 1,   
    limit = 10,  
  } = filters;

  let whereClause = {};

  if (search && search.trim() !== "") {
    whereClause[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { author: { [Op.like]: `%${search}%` } },
    ];
  }

  if (category && category !== "Tất cả danh mục") {
    whereClause.category = category;
  }

  if (minPrice || maxPrice) {
    const min = minPrice ? Number(minPrice) : 0;
    const max = maxPrice ? Number(maxPrice) : Infinity;

    whereClause = {
      ...whereClause,
      [Op.and]: [
        {
          [Op.or]: [
            {
              discountPrice: {
                [Op.and]: [
                  { [Op.ne]: null },
                  { [Op.gte]: min },
                  ...(max !== Infinity ? [{ [Op.lte]: max }] : [])
                ]
              }
            },
            {
              [Op.and]: [
                { discountPrice: null },
                { price: { [Op.gte]: min } },
                ...(max !== Infinity ? [{ price: { [Op.lte]: max } }] : [])
              ]
            }
          ]
        }
      ]
    };
  }

  let orderClause = [["createdAt", "DESC"]];

  switch (sort) {
    case "bestseller":
      orderClause = [["sold", "DESC"]];
      break;

    case "promotion":
      whereClause.discountPrice = { [Op.ne]: null };
      orderClause = [["createdAt", "DESC"]];
      break;

    case "price_asc":
      orderClause = [[Book.sequelize.fn('COALESCE', Book.sequelize.col('discountPrice'), Book.sequelize.col('price')), 'ASC']];
      break;

    case "price_desc":
      orderClause = [[Book.sequelize.fn('COALESCE', Book.sequelize.col('discountPrice'), Book.sequelize.col('price')), 'DESC']];
      break;

    case "newest":
    default:
      orderClause = [["createdAt", "DESC"]];
      break;
  }

  const parsedLimit = Number(limit);
  const parsedPage = Number(page);
  const offset = (parsedPage - 1) * parsedLimit; 

  const { count, rows } = await Book.findAndCountAll({
    where: whereClause,
    order: orderClause,
    limit: parsedLimit,  
    offset: offset,      
    raw: true,           
  });

  const totalPages = Math.ceil(count / parsedLimit);

  return {
    books: rows,
    totalPages: totalPages || 1,
    currentPage: parsedPage,
    totalBooks: count
  };
};

// 2. LẤY CHI TIẾT 1 CUỐN SÁCH (Giữ nguyên)
exports.getBookById = async (id) => {
  const book = await Book.findByPk(id);

  if (!book) {
    return null;
  }

  const relatedBooks = await Book.findAll({
    where: {
      category: book.category,
      id: { [Op.ne]: book.id },
    },
    order: [["createdAt", "DESC"]],
    limit: 5,
  });

  return {
    book,
    relatedBooks,
  };
};