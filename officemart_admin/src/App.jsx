// HOAN_THIEN: dựng bố cục trang và khai báo các route theo đề (Mục 4.1, 4.2, 4.3).

import { Routes, Route, Navigate } from 'react-router-dom';
import sampleProducts from './data/sample.js';
import ProductTable from './components/ProductTable.jsx';

// Xoá đoạn return bên dưới khi bắt đầu làm bài.
function ProductListPage() {
  // Trong ảnh desktop.png, sản phẩm mới nhất (MON-0008) hiển thị trước:
  const sortedProducts = [...sampleProducts].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <>
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button type="button" data-testid="add-button" className="btn-add">
          Thêm sản phẩm
        </button>
      </div>
      <ProductTable products={sortedProducts} />
    </>
  );
}
export default function App() {
  return (
    <div className="app-layout">
      <header className="app-header">
        <div className="header-inner">OfficeMart Admin</div>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage />} />
        </Routes>
      </main>
    </div>
  );
}