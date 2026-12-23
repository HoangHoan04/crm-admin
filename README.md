# crm-admin

Trang quản trị CRM cho nhân viên văn phòng và quản lý bán hàng. Viết theo cấu trúc của `picksport-admin`:
React 19 · Vite · TypeScript · Tailwind 4 + shadcn/ui · TanStack Query · React Router 7 · Zustand.

Gọi API của `crm-api` (`/api/admin/...`).

## Chạy trên máy

```bash
cp .env.example .env     # VITE_API_BASE_URL trỏ tới crm-api, mặc định http://localhost:4041
npm install
npm run dev              # http://localhost:5173
```

Đăng nhập bằng tài khoản tạo từ `yarn seed:admin` bên crm-api.

## Màn hình đã có

| Menu | Màn hình |
|---|---|
| Tổng quan | Tiềm năng mới, quá hạn liên hệ, cơ hội đang mở, gia quyền đến hết quý, pipeline theo giai đoạn, cơ hội sắp chốt |
| Bán hàng › Tiềm năng | Danh sách có lọc quá hạn liên hệ; thêm/sửa có cảnh báo trùng; chi tiết với Giao, Đã liên hệ, Đủ điều kiện, Nuôi dưỡng, Loại, Chuyển đổi |
| Bán hàng › Cơ hội | Danh sách; bảng kéo thả theo giai đoạn; chi tiết với Chuyển giai đoạn, Đổi ngày chốt, Chốt thắng/thua, Mở lại, lịch sử giai đoạn |
| Bán hàng › Dự báo doanh số | Theo tháng dự kiến chốt: đã thắng, cam kết, khả năng cao, gia quyền, pipeline |
| Bán hàng › Báo giá | Nhập dòng hàng, giá tự lấy theo bảng giá, tính tiền và mức duyệt ngay khi nhập; gửi duyệt, duyệt/trả lại, gửi khách, chấp nhận/từ chối, gia hạn, phiên bản mới, in; lọc "Chờ tôi duyệt" |
| Bán hàng › Đơn hàng | Tạo thẳng hoặc từ báo giá; xác nhận có kiểm tra hạn mức nợ, mở tạm giữ, ghi nhận giao hàng, hủy/đóng phần còn lại |
| Hàng hóa & giá | Hàng hóa, bảng giá (theo khách/loại khách/chung, bậc số lượng, giá sàn, duyệt), điều khoản thanh toán, ma trận duyệt chiết khấu |
| Khách hàng | Danh sách, thêm/sửa có cảnh báo trùng, chi tiết có liên hệ, cơ hội, hạn mức nợ, báo giá, đơn hàng, bàn giao, lịch sử |
| Danh mục | Nguồn tiềm năng, giai đoạn cơ hội, lý do, loại khách hàng, khu vực |
| Nhân sự, Phân quyền, Cài đặt | Giữ từ picksport-admin |

## Cấu trúc

```
src/
├── common/constants/routes.ts   # cây menu + đường dẫn (ROUTES)
├── common/enums/crm.ts          # trạng thái, nhãn, màu của CRM
├── components/crm/              # PromptDialog, DuplicateAlert, CrmTag, định dạng tiền/ngày
├── components/layout/           # BaseView, TableCustom, FormCustom, FilterCustom… (từ picksport)
├── dto/crm.dto.ts               # kiểu dữ liệu khớp crm-api
├── hooks/_crud.ts               # bộ hook CRUD dùng chung (phân trang, chi tiết, tạo, sửa, bật/tắt, xóa)
├── hooks/{catalog,customer,lead,opportunity}.ts
├── pages/main/{sales,customer,catalog,...}
├── routes/index.tsx
└── services/endpoint.ts         # toàn bộ đường dẫn API
```

Danh mục dùng chung một bộ trang trong `pages/main/catalog/_shared`, mỗi danh mục chỉ khai báo cấu hình
trong `configs.tsx`.

## Ghi chú

Bản gốc picksport-admin có lỗi thay chữ hàng loạt làm mất chữ `asChild` (và `hasChildren` thành `h ren`)
trong các file `components/ui`, `AppSidebar`, `FilterCustom`… nên không build được. Repo này đã sửa lại.
