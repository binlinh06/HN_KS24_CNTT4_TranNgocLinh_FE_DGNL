import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // Tạo AbortController cho lần gọi API hiện tại
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError('');

      try {
        const res = await api.get('/products', {
          params: { q, category, status, page, limit },
          signal: controller.signal,
        });

        // Chỉ cập nhật state nếu request này chưa bị huỷ
        if (!controller.signal.aborted) {
          setData(res.data.data || []);
          setTotal(res.data.total ?? 0);
        }
      } catch (err) {
        // Nếu lỗi là do chính ta chủ động huỷ request cũ thì bỏ qua
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }
        const serverMsg =
          err.response?.data?.message ?? err.message ?? 'Không thể tải danh sách sản phẩm';
        setError(serverMsg);
      } finally {
        // Chỉ tắt trạng thái loading nếu request này không bị huỷ
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    // Cleanup function: tự động huỷ request cũ khi q, category, status, page thay đổi hoặc unmount
    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadCount]);

  // Hàm gọi lại API khi bấm nút "Thử lại" (retry-button) hoặc sau khi xoá sản phẩm
  function reload() {
    setReloadCount((c) => c + 1);
  }

  return { data, total, loading, error, reload };
}