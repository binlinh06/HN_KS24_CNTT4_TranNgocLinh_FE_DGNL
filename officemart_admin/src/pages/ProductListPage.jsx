import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Lưu sản phẩm đang được chọn để xoá (null = đóng hộp xác nhận)
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function fetchProducts() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/products', {
        params: { page: 1, limit: 10 },
      });
      setProducts(res.data.data || []);
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Không thể tải danh sách sản phẩm';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  async function handleConfirmDelete() {
    if (!deletingProduct || isDeleting) return;
    setIsDeleting(true);
    try {
      await api.delete(`/products/${deletingProduct.id}`);
      // Xoá sản phẩm khỏi danh sách hiện tại trên giao diện
      setProducts((prev) => prev.filter((p) => p.id !== deletingProduct.id));
      setDeletingProduct(null);
      showToast('Đã xoá sản phẩm');
    } catch (err) {
      const msg = err.response?.data?.message ?? 'Xoá sản phẩm thất bại';
      setError(msg);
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
            onClick={fetchProducts}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 3. Trạng thái danh sách rỗng */}
      {!loading && !error && products.length === 0 && (
        <div data-testid="empty-state" className="state-box">
          Không có sản phẩm nào.
        </div>
      )}

      {/* 4. Hiển thị bảng khi có dữ liệu */}
      {!loading && !error && products.length > 0 && (
        <ProductTable
          products={products}
          onDelete={(product) => setDeletingProduct(product)}
        />
      )}

      {/* 5. Hộp thoại xác nhận xoá tự làm (Mục 4.2.5) */}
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