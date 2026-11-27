import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const LIMIT = 10;

// Hàm tạo object params sạch cho URL (bỏ các tham số rỗng để URL gọn đẹp)
function buildSearchParams({ q, category, status, page }) {
  const next = {};
  if (q) next.q = q;
  if (category) next.category = category;
  if (status) next.status = status;
  if (page && Number(page) > 1) {
    next.page = String(page);
  } else if (page && Number(page) === 1) {
    next.page = '1';
  }
  return next;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Đọc tham số từ URL (Xử lý biên: bỏ khoảng trắng thừa, page âm hoặc chữ thì về 1)
  const urlQ = (searchParams.get('q') ?? '').trim();
  const urlCategory = searchParams.get('category') ?? '';
  const urlStatus = searchParams.get('status') ?? '';
  const rawPage = Number(searchParams.get('page') ?? '1');
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  // State riêng cho ô input tìm kiếm để gõ mượt và debounce 400ms
  const [searchInput, setSearchInput] = useState(urlQ);
  const [categories, setCategories] = useState([]);

  // State cho hộp xác nhận xoá (Mục 4.2.5)
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // 2. Gọi custom hook useProductSearch (Mục 4.3.4c)
  const {
    data: products,
    total,
    loading,
    error,
    reload,
  } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  // 3. Tải danh sách danh mục cho ô category-filter
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  // 4. Khi người dùng bấm Back/Forward trên trình duyệt hoặc mở URL mới,
  // đồng bộ lại giá trị trong ô search-input theo URL
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // 5. Debounce 400ms cho ô tìm kiếm (Mục 4.3.1):
  // Chỉ khi người dùng ngừng gõ 400ms và nội dung khác với urlQ hiện tại mới cập nhật URL & về trang 1
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQ) return;

    const timer = setTimeout(() => {
      setSearchParams(
        buildSearchParams({
          q: trimmed,
          category: urlCategory,
          status: urlStatus,
          page: 1,
        }),
      );
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, urlQ, urlCategory, urlStatus, setSearchParams]);

  // 6. Xử lý trường hợp biên trên URL:
  // - Nếu URL có page không hợp lệ (ví dụ page=-3) -> sửa URL về page=1
  // - Nếu dữ liệu đã tải xong mà page trên URL lớn hơn tổng số trang (ví dụ page=999) -> đưa về totalPages
  useEffect(() => {
    if (searchParams.has('page') && (!Number.isInteger(rawPage) || rawPage < 1)) {
      setSearchParams(
        buildSearchParams({ q: urlQ, category: urlCategory, status: urlStatus, page: 1 }),
        { replace: true },
      );
      return;
    }
    if (!loading && !error && total > 0 && page > totalPages) {
      setSearchParams(
        buildSearchParams({
          q: urlQ,
          category: urlCategory,
          status: urlStatus,
          page: totalPages,
        }),
        { replace: true },
      );
    }
  }, [loading, error, total, page, totalPages, rawPage, urlQ, urlCategory, urlStatus, searchParams, setSearchParams]);

  // Đổi danh mục -> cập nhật URL và quay về trang 1
  function handleCategoryChange(e) {
    const newCategory = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: newCategory,
        status: urlStatus,
        page: 1,
      }),
    );
  }

  // Đổi trạng thái -> cập nhật URL và quay về trang 1
  function handleStatusChange(e) {
    const newStatus = e.target.value;
    setSearchParams(
      buildSearchParams({
        q: searchInput.trim(),
        category: urlCategory,
        status: newStatus,
        page: 1,
      }),
    );
  }

  // Chuyển trang (Trước / Sau)
  function handlePageChange(newPage) {
    if (newPage < 1 || newPage > totalPages) return;
    setSearchParams(
      buildSearchParams({
        q: urlQ,
        category: urlCategory,
        status: urlStatus,
        page: newPage,
      }),
    );
  }

  // Xác nhận xoá sản phẩm (Mục 4.2.5)
  async function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      setDeletingProduct(null);
      showToast('Đã xoá sản phẩm');
      reload();
    } catch (err) {
      setDeletingProduct(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          data-testid="add-button"
          className="btn-add"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* Thanh Tìm kiếm và Bộ lọc (Mục 4.3.1) */}
      <div className="filter-toolbar">
        <input
          type="text"
          data-testid="search-input"
          className="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          className="filter-select"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          className="filter-select"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {/* 1. Trạng thái đang tải */}
      {loading && (
        <div data-testid="loading" className="state-box">
          Đang tải danh sách sản phẩm...
        </div>
      )}

      {/* 2. Trạng thái lỗi API */}
      {!loading && error && (
        <div className="state-box error-box">
          <p data-testid="error-message">{error}</p>
          <button
            type="button"
            data-testid="retry-button"
            className="btn-retry"
            onClick={reload}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 3. Trạng thái rỗng */}
      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="state-box">
          Không có sản phẩm nào.
        </div>
      )}

      {/* 4. Bảng dữ liệu + Phân trang */}
      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            onDelete={(product) => setDeletingProduct(product)}
          />

          {/* Vùng phân trang (Mục 4.3.2) */}
          <div data-testid="pagination" className="pagination">
            <button
              type="button"
              data-testid="page-prev"
              className="btn-page"
              disabled={page <= 1}
              onClick={() => handlePageChange(page - 1)}
            >
              Trước
            </button>

            <span data-testid="page-current" className="page-current">
              {`${page} / ${totalPages}`}
            </span>

            <button
              type="button"
              data-testid="page-next"
              className="btn-page"
              disabled={page >= totalPages}
              onClick={() => handlePageChange(page + 1)}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {/* Hộp xác nhận xoá (Mục 4.2.5) */}
      {deletingProduct && (
        <div className="modal-overlay">
          <div data-testid="confirm-dialog" className="confirm-dialog">
            <h3>Xác nhận xoá</h3>
            <p>
              Bạn có chắc chắn muốn xoá sản phẩm <strong>{deletingProduct.name}</strong> không?
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                data-testid="confirm-no"
                className="btn-cancel"
                onClick={() => setDeletingProduct(null)}
                disabled={isDeleting}
              >
                Huỷ
              </button>
              <button
                type="button"
                data-testid="confirm-yes"
                className="btn-confirm-delete"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}