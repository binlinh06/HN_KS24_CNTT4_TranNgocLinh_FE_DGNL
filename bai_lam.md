# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 01
- **Họ tên:*Trần Ngọc Linh*
- **Lớp:*HN_KS24_CNTT04*
- **Link repository:*https://github.com/binlinh06/HN_KS24_CNTT4_TranNgocLinh_FE_DGNL*
- **Hệ điều hành (Windows/macOS):*Windows*
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):*a6429b3*
- **Phiên bản Node.js (gõ `node -v`):*v22.18.0*

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục officemart_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy server mock ở chế độ chậm bằng lệnh: npm run api:cham (chế độ này làm request có từ khoá bắt đầu bằng "ban" trễ 2,5 giây, còn từ khoá khác trễ 0,1 giây).
2. Mở trang http://localhost:5173/products, gõ từ khoá "ban" vào ô tìm kiếm (search-input) và dừng gõ khoảng 0,5 giây để request 1 (GET /api/products?q=ban) được gửi đi.
3. Ngay sau đó (khi request 1 vẫn đang chờ phản hồi), xoá hoặc sửa nhanh ô tìm kiếm thành "chuot" rồi dừng gõ để request 2 (GET /api/products?q=chuot) được gửi đi.

```

Kết quả hiển thị:

```text
Ban đầu bảng sản phẩm hiện danh sách "Chuột..." (do request 2 chỉ trễ 0,1 giây nên trả về trước), nhưng khoảng 1,5 - 2 giây sau bảng tự động bị nhảy lại thành danh sách các sản phẩm "Bàn phím..." / "Bàn làm việc..." (kết quả của request 1 trả về muộn), không khớp với chữ "chuot" đang nằm trong ô tìm kiếm.

```

Kết quả đúng:

```text
Bảng sản phẩm phải giữ nguyên danh sách các sản phẩm khớp với từ khoá mới nhất trong ô tìm kiếm là "chuot", và kết quả trả về muộn của request cũ ("ban") phải bị huỷ bỏ, không được ghi đè lên giao diện.

```

#### b) Vì sao hook hiển thị sai

Trong useProductSearch_ai.js, useEffect không có hàm cleanup dùng AbortController để huỷ request cũ khi các tham số (q, category, status, page) thay đổi, gây ra lỗi tranh chấp thứ tự trả về (Race Condition). Khi request cũ (q=ban, độ trễ 2,5s) gửi đi trước nhưng hoàn tất sau request mới (q=chuot, độ trễ 0,1s), hàm setData(res.data.data) của request cũ vẫn chạy sau cùng và ghi đè dữ liệu cũ lên dữ liệu mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Hướng dẫn sửa lỗi Race Condition trong useProductSearch_ai.js bằng AbortController khi tham số tìm kiếm thay đổi | Tạo AbortController trong useEffect, truyền signal: controller.signal vào api.get('/products'), bỏ qua lỗi axios.isCancel(err) và gọi controller.abort() trong hàm cleanup (src/hooks/useProductSearch.js) | Sửa (giữ logic AbortController, sửa phần lấy lỗi thành err.response?.data?.message và thêm hàm reload) | Mã AI gốc chỉ lấy err.message nên không hiện đúng thông báo lỗi tiếng Việt từ server trả về và thiếu hàm reload() để gắn cho nút Thử lại (retry-button) | Chạy npm run api:cham, mở trang /products, gõ "ban" chờ 0,5s rồi đổi nhanh sang "chuot". Kiểm tra tab Network (F12) thấy request q=ban bị huỷ (canceled), bảng hiển thị đúng các sản phẩm "Chuột" |
| 2 | Hướng dẫn viết debounce 400ms cho ô tìm kiếm kết hợp đồng bộ URL bằng useSearchParams trong ProductListPage.jsx | Tạo state searchInput cho ô tìm kiếm và dùng useEffect đặt setTimeout 400ms để gọi setSearchParams cập nhật q lên URL kèm page: 1 (src/pages/ProductListPage.jsx) | Sửa (thêm điều kiện if (searchInput.trim() === urlQ) return; trước khi đặt setTimeout) | Nếu không kiểm tra searchInput.trim() === urlQ thì khi mở trực tiếp URL ở trang 2 (/products?q=chuot&page=2) hoặc bấm nút Back/Forward của trình duyệt, sau 400ms trang sẽ bị tự động nhảy về trang 1 | 1) Gõ liền chữ "ban" vào ô tìm kiếm: tab Network chỉ gửi đúng 1 request sau khi ngừng gõ 400ms. 2) Mở thẳng URL /products?q=chuot&page=2 và bấm Back/Forward: ô tìm kiếm hiện "chuot" và giữ đúng trang 2 |

## Ghi chú (không tính điểm)

(Trường hợp biên em đã xử lý và cách xử lý, ví dụ từ khoá chỉ có khoảng trắng, page=-3, page=999 – xoá dòng này)
