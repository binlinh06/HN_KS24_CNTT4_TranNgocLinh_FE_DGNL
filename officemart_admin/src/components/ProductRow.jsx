import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

export default function ProductRow({ product, onDelete }) {
  const navigate = useNavigate();

  const formattedPrice = `${new Intl.NumberFormat('vi-VN').format(product.price)} ₫`;
  const categoryLabel = categoryNames[product.category] ?? product.category;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên" className="cell-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryLabel}</td>
      <td data-label="Giá">{formattedPrice}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="out-of-stock">Hết hàng</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={isActive ? 'status-badge status-active' : 'status-badge status-inactive'}
        >
          {isActive ? 'Đang bán' : 'Ngừng bán'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            data-testid="edit-button"
            className="btn-edit"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            data-testid="delete-button"
            className="btn-delete"
            onClick={() => onDelete && onDelete(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}