import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

const SKU_REGEX = /^[A-Z]{3}-\d{4}$/;

export default function ProductFormPage() {
  const { id } = useParams(); // Nếu có id là chế độ Sửa, không có là Thêm mới
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [notFound, setNotFound] = useState(false);

  // 1. Tải danh sách danh mục từ GET /api/categories
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => {
        setCategories(res.data || []);
      })
      .catch(() => {});
  }, []);

  // 2. Nếu là chế độ Sửa (/products/:id/edit), tải thông tin sản phẩm
  useEffect(() => {
    if (!isEditMode) return;
    setLoadingProduct(true);
    setNotFound(false);

    api
      .get(`/products/${id}`)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name ?? '',
          sku: p.sku ?? '',
          category: p.category ?? '',
          price: p.price !== undefined ? String(p.price) : '',
          stock: p.stock !== undefined ? String(p.stock) : '',
          status: p.status ?? 'active',
        });
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setNotFound(true);
        }
      })
      .finally(() => {
        setLoadingProduct(false);
      });
  }, [id, isEditMode]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  // 3. Kiểm tra dữ liệu theo bảng quy tắc Mục 4.2.2
  function validateForm() {
    const newErrors = {};

    // name: Bắt buộc, 3 đến 100 ký tự sau khi bỏ khoảng trắng ở đầu và cuối
    const trimmedName = form.name.trim();
    if (!trimmedName || trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
    }

    // sku: Bắt buộc, đúng dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)
    if (!form.sku || !SKU_REGEX.test(form.sku)) {
      newErrors.sku = 'SKU phải đúng định dạng ABC-1234 (ví dụ: KEY-0001)';
    }

    // category: Bắt buộc chọn
    if (!form.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // price: Số lớn hơn 0
    const priceStr = String(form.price).trim();
    const priceNum = Number(priceStr);
    if (priceStr === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Giá phải là số lớn hơn 0';
    }

    // stock: Số nguyên, không âm
    const stockStr = String(form.stock).trim();
    const stockNum = Number(stockStr);
    if (stockStr === '' || !Number.isInteger(stockNum) || stockNum < 0) {
      newErrors.stock = 'Tồn kho phải là số nguyên không âm';
    }

    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return; // Chặn gửi trùng khi bấm nhiều lần liên tiếp

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return; // Có lỗi thì không gọi API
    }

    setErrors({});
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEditMode) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 404) {
        setNotFound(true);
      } else if (status === 409 || status === 400) {
        const field = data?.field || 'sku';
        setErrors((prev) => ({
          ...prev,
          [field]: data?.message || 'Dữ liệu không hợp lệ',
        }));
      }
    } finally {
      setSaving(false);
    }
  }

  if (loadingProduct) {
    return (
      <div data-testid="loading" className="state-box">
        Đang tải thông tin sản phẩm...
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="state-box error-box">
        <p data-testid="error-message">Không tìm thấy sản phẩm</p>
        <button
          type="button"
          className="btn-cancel"
          onClick={() => navigate('/products')}
        >
          Quay lại danh sách
        </button>
      </div>
    );
  }

  return (
    <div className="form-container">
      <h1>{isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>

      <form data-testid="product-form" onSubmit={handleSubmit} noValidate>
        {/* Trường 1: Tên sản phẩm */}
        <div className="form-group">
          <label htmlFor="name">Tên sản phẩm</label>
          <input
            id="name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && (
            <p data-testid="field-error-name" className="field-error">
              {errors.name}
            </p>
          )}
        </div>

        {/* Trường 2: Mã SKU */}
        <div className="form-group">
          <label htmlFor="sku">SKU</label>
          <input
            id="sku"
            name="sku"
            type="text"
            placeholder="VD: KEY-0001"
            value={form.sku}
            onChange={handleChange}
          />
          {errors.sku && (
            <p data-testid="field-error-sku" className="field-error">
              {errors.sku}
            </p>
          )}
        </div>

        {/* Trường 3: Danh mục */}
        <div className="form-group">
          <label htmlFor="category">Danh mục</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <p data-testid="field-error-category" className="field-error">
              {errors.category}
            </p>
          )}
        </div>

        {/* Trường 4: Giá */}
        <div className="form-group">
          <label htmlFor="price">Giá</label>
          <input
            id="price"
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
          />
          {errors.price && (
            <p data-testid="field-error-price" className="field-error">
              {errors.price}
            </p>
          )}
        </div>

        {/* Trường 5: Tồn kho */}
        <div className="form-group">
          <label htmlFor="stock">Tồn kho</label>
          <input
            id="stock"
            name="stock"
            type="number"
            value={form.stock}
            onChange={handleChange}
          />
          {errors.stock && (
            <p data-testid="field-error-stock" className="field-error">
              {errors.stock}
            </p>
          )}
        </div>

        {/* Trường 6: Trạng thái */}
        <div className="form-group">
          <label htmlFor="status">Trạng thái</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {errors.status && (
            <p data-testid="field-error-status" className="field-error">
              {errors.status}
            </p>
          )}
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => navigate('/products')}
          >
            Huỷ
          </button>
          <button
            type="submit"
            data-testid="submit-button"
            className="btn-submit"
            disabled={saving}
          >
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </div>
  );
}