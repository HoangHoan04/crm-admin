# crm-admin

Trang quản trị CRM cho nhân viên văn phòng và quản lý bán hàng. Viết theo cấu trúc của `picksport-admin`:
React 19 · Vite · TypeScript · Tailwind 4 + shadcn/ui · TanStack Query · React Router 7 · Zustand.

Gọi API của `crm-api` (`/api/admin/...`).


> Việc cần làm tay trước khi chạy thật (dùng chung cả 3 repo): xem `VIEC_CAN_LAM_TAY.md` trong repo crm-api.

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
| Chăm sóc khách hàng › Phiếu yêu cầu | Tiếp nhận (hiện SLA áp dụng), danh sách lọc Đang mở / Của tôi / Chưa giao / Quá hạn; chi tiết có trao đổi (trả lời khách, ghi chú nội bộ, ghi lời khách), Giao, Đổi ưu tiên, Chờ khách, Giải quyết, Đóng, Đánh giá, Mở lại hoặc tạo phiếu liên kết; thanh SLA phản hồi và giải quyết |
| Chăm sóc khách hàng › Cam kết SLA, Lịch làm việc | Thời hạn theo mức ưu tiên; giờ làm theo thứ trong tuần và ngày nghỉ (Tết, Giỗ Tổ nhập tay hằng năm) |
| Dữ liệu cá nhân | Sự đồng ý theo kênh (ghi nhận có nguồn, nội dung, bằng chứng; rút; lịch sử), chiến dịch gửi tin (thêm người nhận, gửi qua cổng kiểm tra, kết quả theo lý do chặn), nhật ký gửi tin và gửi lẻ có kiểm tra trước, danh sách không quảng cáo (thêm, nhập hàng loạt), giới hạn gửi có ngày hiệu lực, yêu cầu dữ liệu (đồng hồ hạn 2 ngày làm việc và hạn hoàn thành, gia hạn một lần, tải bản sao, hoàn thành/từ chối) |
| Kênh bán › Quầy | Bán tại quầy (mở ca, giỏ hàng tính tiền theo bảng giá, thu nhiều hình thức, tiền thối, nộp/rút tiền, trả hàng theo hóa đơn gốc, đóng ca đếm mù), hóa đơn quầy, ca bán (số hệ thống, chênh lệch, duyệt), quầy bán |
| Kênh bán › Sàn | Gian hàng (ghép mã, mã chờ ghép, tính tồn đẩy lên sàn), đơn sàn (chờ ghép mã, cần giao, đang hoàn, quá hạn chưa được trả; lịch sử trạng thái; kho nhận hàng hoàn), đối soát (dán bảng sàn trả tiền, kết quả từng đơn) |
| Kênh bán › Nhà phân phối | Nhà phân phối (cấp, cấp trên, chặn/cảnh báo vượt tồn), điểm bán theo thời gian, tồn và tốc độ bán ra theo kỳ, ghi tồn/kiểm kê; đơn bán ra (lấy đơn, xác nhận kiểm tồn, giao, điểm bán trả, đánh dấu ngoài địa bàn/vượt tồn) |
| Hàng hóa & giá | Hàng hóa, bảng giá (theo khách/loại khách/chung, bậc số lượng, giá sàn, duyệt), điều khoản thanh toán, ma trận duyệt chiết khấu |
| Khách hàng | Danh sách, thêm/sửa có cảnh báo trùng, chi tiết có liên hệ, cơ hội, hạn mức nợ, báo giá, đơn hàng, phiếu chăm sóc, dữ liệu cá nhân, bàn giao, lịch sử |
| Bán hàng › Bể cơ hội chung, Thiết lập tiềm năng | Nhận cơ hội bị bỏ quên; quy tắc chia, chấm điểm, biểu mẫu web kèm mã nhúng |
| Chăm sóc khách hàng › Bảo hành | Số sê-ri, hạn bảo hành, phiếu bảo hành |
| Tổng đài | Bàn gọi (tra số, hồ sơ khách tự hiện, ghi kết quả), nhật ký, danh sách gọi ra, chỉ số, thiết lập máy lẻ |
| Tiếp thị tự động | Kịch bản nhiều bước, so sánh mẫu tin A/B, ghi công chiến dịch |
| Kênh bán › Thưởng nhà phân phối | Chính sách, kiểm chứng đơn bán ra, chốt thưởng tháng |
| Khách hàng › Gộp hồ sơ | Đề nghị và duyệt gộp hồ sơ trùng |
| Cổng nhà phân phối | Tài khoản gắn nhà phân phối đăng nhập vào giao diện riêng: đơn bán ra, tồn kho, đặt hàng công ty, đơn mua và hóa đơn |
| Danh mục | Nguồn tiềm năng, giai đoạn cơ hội, lý do, loại khách hàng, khu vực |
| Nhân sự, Phân quyền, Cài đặt | Giữ từ picksport-admin |

Bán tại quầy chạy được khi mất mạng: danh mục và giá lưu sẵn trong trình duyệt, hóa đơn xếp hàng trong
`src/utils/posOffline.ts` rồi tự gửi khi có mạng (`clientRef` chống trùng). Chưa gửi hết thì không đóng ca được.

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
