<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
  <img src=".github/assets/logo.svg" alt="THOHO CRM" height="72">
</picture>

# THOHO CRM Admin

Trang quản trị của phân hệ **CRM** trong bộ THOHO ERP, dành cho nhân viên văn phòng, chăm sóc khách hàng, kế toán công nợ, thu ngân và quản lý bán hàng. Trang này cũng có cổng riêng cho nhà phân phối.

Viết bằng React 19, Vite 8, TypeScript, Tailwind 4, shadcn/ui, TanStack Query, React Router 7 và Zustand. Giao diện tiếng Việt.

- Máy chủ: [thoho-crm-api](https://github.com/HoangHoan04/crm-api)
- Ứng dụng cho nhân viên đi thị trường: [thoho-crm-mobile](https://github.com/HoangHoan04/crm-mobile)

## Màn hình

| Menu                                              | Màn hình                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tổng quan                                         | Tiềm năng mới, quá hạn liên hệ, cơ hội đang mở, gia quyền đến hết quý, pipeline theo giai đoạn, cơ hội sắp chốt                                                                                                                                                                                                                                                                                                    |
| Bán hàng › Tiềm năng                              | Danh sách có lọc quá hạn liên hệ; thêm/sửa có cảnh báo trùng; chi tiết với Giao, Đã liên hệ, Đủ điều kiện, Nuôi dưỡng, Loại, Chuyển đổi                                                                                                                                                                                                                                                                            |
| Bán hàng › Cơ hội                                 | Danh sách; bảng kéo thả theo giai đoạn; chi tiết với Chuyển giai đoạn, Đổi ngày chốt, Chốt thắng/thua, Mở lại, lịch sử giai đoạn                                                                                                                                                                                                                                                                                   |
| Bán hàng › Dự báo doanh số                        | Theo tháng dự kiến chốt: đã thắng, cam kết, khả năng cao, gia quyền, pipeline                                                                                                                                                                                                                                                                                                                                      |
| Bán hàng › Báo giá                                | Nhập dòng hàng, giá tự lấy theo bảng giá, tính tiền và mức duyệt ngay khi nhập; gửi duyệt, duyệt/trả lại, gửi khách, chấp nhận/từ chối, gia hạn, phiên bản mới, in; lọc "Chờ tôi duyệt"                                                                                                                                                                                                                            |
| Bán hàng › Đơn hàng                               | Tạo thẳng hoặc từ báo giá; xác nhận có kiểm tra hạn mức nợ, mở tạm giữ, ghi nhận giao hàng, hủy/đóng phần còn lại                                                                                                                                                                                                                                                                                                  |
| Chăm sóc khách hàng › Phiếu yêu cầu               | Tiếp nhận (hiện SLA áp dụng), danh sách lọc Đang mở / Của tôi / Chưa giao / Quá hạn; chi tiết có trao đổi (trả lời khách, ghi chú nội bộ, ghi lời khách), Giao, Đổi ưu tiên, Chờ khách, Giải quyết, Đóng, Đánh giá, Mở lại hoặc tạo phiếu liên kết; thanh SLA phản hồi và giải quyết                                                                                                                               |
| Chăm sóc khách hàng › Cam kết SLA, Lịch làm việc  | Thời hạn theo mức ưu tiên; giờ làm theo thứ trong tuần và ngày nghỉ (Tết, Giỗ Tổ nhập tay hằng năm)                                                                                                                                                                                                                                                                                                                |
| Dữ liệu cá nhân                                   | Sự đồng ý theo kênh (ghi nhận có nguồn, nội dung, bằng chứng; rút; lịch sử), chiến dịch gửi tin (thêm người nhận, gửi qua cổng kiểm tra, kết quả theo lý do chặn), nhật ký gửi tin và gửi lẻ có kiểm tra trước, danh sách không quảng cáo (thêm, nhập hàng loạt), giới hạn gửi có ngày hiệu lực, yêu cầu dữ liệu (đồng hồ hạn 2 ngày làm việc và hạn hoàn thành, gia hạn một lần, tải bản sao, hoàn thành/từ chối) |
| Kênh bán › Quầy                                   | Bán tại quầy (mở ca, giỏ hàng tính tiền theo bảng giá, thu nhiều hình thức, tiền thối, nộp/rút tiền, trả hàng theo hóa đơn gốc, đóng ca đếm mù), hóa đơn quầy, ca bán (số hệ thống, chênh lệch, duyệt), quầy bán                                                                                                                                                                                                   |
| Kênh bán › Sàn                                    | Gian hàng (ghép mã, mã chờ ghép, kết nối với sàn, kéo đơn, đẩy tồn), đơn sàn (chờ ghép mã, cần giao, đang hoàn, quá hạn chưa được trả; lịch sử trạng thái; kho nhận hàng hoàn), đối soát (dán bảng sàn trả tiền, kết quả từng đơn)                                                                                                                                                                                 |
| Kênh bán › Nhà phân phối                          | Nhà phân phối (cấp, cấp trên, chặn/cảnh báo vượt tồn), điểm bán theo thời gian, tồn và tốc độ bán ra theo kỳ, ghi tồn/kiểm kê; đơn bán ra (lấy đơn, xác nhận kiểm tồn, giao, điểm bán trả, đánh dấu ngoài địa bàn/vượt tồn)                                                                                                                                                                                        |
| Hàng hóa & giá                                    | Hàng hóa, bảng giá (theo khách/loại khách/chung, bậc số lượng, giá sàn, duyệt), điều khoản thanh toán, ma trận duyệt chiết khấu                                                                                                                                                                                                                                                                                    |
| Khách hàng                                        | Danh sách, thêm/sửa có cảnh báo trùng, chi tiết có liên hệ, cơ hội, hạn mức nợ, báo giá, đơn hàng, phiếu chăm sóc, dữ liệu cá nhân, bàn giao, lịch sử                                                                                                                                                                                                                                                              |
| Bán hàng › Bể cơ hội chung, Thiết lập tiềm năng   | Nhận cơ hội bị bỏ quên; quy tắc chia, chấm điểm, biểu mẫu web kèm mã nhúng                                                                                                                                                                                                                                                                                                                                         |
| Chăm sóc khách hàng › Bảo hành                    | Số sê-ri, hạn bảo hành, phiếu bảo hành                                                                                                                                                                                                                                                                                                                                                                             |
| Tổng đài                                          | Bàn gọi (tra số, hồ sơ khách tự hiện, ghi kết quả), nhật ký, danh sách gọi ra, chỉ số, thiết lập máy lẻ                                                                                                                                                                                                                                                                                                            |
| Tiếp thị tự động                                  | Kịch bản nhiều bước, so sánh mẫu tin A/B, ghi công chiến dịch                                                                                                                                                                                                                                                                                                                                                      |
| Kênh bán › Thưởng nhà phân phối                   | Chính sách, kiểm chứng đơn bán ra, chốt thưởng tháng                                                                                                                                                                                                                                                                                                                                                               |
| Khách hàng › Gộp hồ sơ                            | Đề nghị và duyệt gộp hồ sơ trùng                                                                                                                                                                                                                                                                                                                                                                                   |
| Bán hàng › Đơn định kỳ, Dự đoán mua lại           | Lịch đặt lặp lại, tạm dừng, bỏ qua kỳ tới; khách sắp hết hàng kèm nút tạo đơn                                                                                                                                                                                                                                                                                                                                      |
| Chăm sóc khách hàng › Hộp thư chung, Kênh chat    | Hội thoại Facebook, Zalo, chat website; giao, gắn khách, tạo tiềm năng                                                                                                                                                                                                                                                                                                                                             |
| Chăm sóc khách hàng › Kho kiến thức, Khảo sát NPS | Bài hướng dẫn, câu trả lời mẫu; khảo sát và phản hồi                                                                                                                                                                                                                                                                                                                                                               |
| Hàng hóa & giá › Khuyến mại                       | Chương trình, mã giảm giá, kết quả                                                                                                                                                                                                                                                                                                                                                                                 |
| Tổng đài › Chất lượng cuộc gọi                    | Điểm theo nhân viên, tiêu chí yếu nhất, lời khuyên                                                                                                                                                                                                                                                                                                                                                                 |
| Chăm sóc & đi tuyến › Hạng thành viên, Lịch       | Hạng theo doanh số; nối lịch Google, Outlook                                                                                                                                                                                                                                                                                                                                                                       |
| Cài đặt › Thông tin công ty, Trợ lý AI            | Thông tin hiện với khách; bật từng tính năng AI                                                                                                                                                                                                                                                                                                                                                                    |
| Cổng khách hàng                                   | Tài khoản gắn khách hàng đăng nhập vào giao diện riêng: đơn hàng, đặt lại, hóa đơn và mã trả tiền, bảo hành, yêu cầu hỗ trợ                                                                                                                                                                                                                                                                                        |
| Cổng nhà phân phối                                | Tài khoản gắn nhà phân phối đăng nhập vào giao diện riêng: đơn bán ra, tồn kho, đặt hàng công ty, đơn mua và hóa đơn                                                                                                                                                                                                                                                                                               |
| Tài chính & công nợ                               | Hợp đồng, hóa đơn, mã VietQR, điều chỉnh và thay thế hóa đơn, phát hành hóa đơn điện tử, phiếu thu, giao dịch ngân hàng, xuất bút toán, trả hàng, tuổi nợ                                                                                                                                                                                                                                                          |
| Chăm sóc & đi tuyến                               | Việc cần làm, tuyến, viếng thăm, phân nhóm RFM, tích điểm                                                                                                                                                                                                                                                                                                                                                          |
| Chỉ tiêu & hoa hồng                               | Nhóm bán, chỉ tiêu, hoa hồng                                                                                                                                                                                                                                                                                                                                                                                       |
| Báo cáo                                           | Báo cáo tổng hợp, xuất dữ liệu                                                                                                                                                                                                                                                                                                                                                                                     |
| Danh mục                                          | Nguồn tiềm năng, giai đoạn cơ hội, lý do, loại khách hàng, khu vực                                                                                                                                                                                                                                                                                                                                                 |
| Nhân sự, Phân quyền, Cài đặt                      | Nhân viên và bàn giao công việc, vai trò, thiết lập hệ thống                                                                                                                                                                                                                                                                                                                                                       |

**Bán tại quầy khi mất mạng**: danh mục và giá lưu sẵn trong trình duyệt, hóa đơn xếp hàng rồi tự gửi khi có mạng, không tạo trùng. Còn hóa đơn chưa gửi thì chưa đóng ca được.

## Chạy trên máy

Cần Node.js 22 và `thoho-crm-api` đang chạy ở `http://localhost:4041`.

```bash
cp .env.example .env     # VITE_API_BASE_URL trỏ tới thoho-crm-api
npm install
npm run dev
```

Mở <http://localhost:3056>. Đăng nhập bằng tài khoản tạo từ `yarn seed:admin` bên thoho-crm-api.

| Lệnh                | Việc                                 |
| ------------------- | ------------------------------------ |
| `npm run build`     | Kiểm tra kiểu và đóng gói vào `dist` |
| `npm run preview`   | Chạy thử bản đóng gói                |
| `npm run typecheck` | Kiểm tra kiểu                        |
| `npm run lint`      | Kiểm tra mã nguồn                    |

## Chạy bằng Docker

```bash
docker compose up -d --build
```

Trang chạy sau nginx ở cổng `PORT` (mặc định 3056). `VITE_API_BASE_URL` được ghi thẳng vào bản đóng gói, nên phải đặt đúng trong `.env` **trước khi build** và build lại mỗi khi đổi.

Việc cần làm tay trước khi chạy thật, dùng chung cho cả ba repo CRM: xem [VIEC_CAN_LAM_TAY.md](https://github.com/HoangHoan04/crm-api/blob/main/VIEC_CAN_LAM_TAY.md).

## Cấu trúc

```
src/
├── common/constants/routes.ts   # cây menu và đường dẫn
├── common/enums/crm.ts          # trạng thái, nhãn, màu
├── components/crm/              # thành phần riêng của CRM: cảnh báo trùng, nhãn, định dạng tiền và ngày
├── components/layout/           # khung trang, bảng, biểu mẫu, bộ lọc dùng chung
├── dto/                         # kiểu dữ liệu khớp thoho-crm-api
├── hooks/                       # truy vấn và thao tác theo nghiệp vụ, _crud.ts dùng chung
├── pages/main/                  # trang nghiệp vụ, mỗi nhóm một thư mục
├── pages/portal/                # cổng nhà phân phối
├── routes/                      # khai báo route
├── services/endpoint.ts         # toàn bộ đường dẫn API
└── utils/posOffline.ts          # hàng đợi hóa đơn quầy khi mất mạng
```

Các danh mục đơn giản dùng chung một bộ trang trong `pages/main/catalog/_shared`, mỗi danh mục chỉ khai báo cấu hình trong `configs.tsx`.

## Các phân hệ khác trong bộ THOHO ERP

- Core Platform: [thoho-core-api](https://github.com/HoangHoan04/coreplatform-api), [thoho-core-admin](https://github.com/HoangHoan04/coreplatform-admin)
- HRM: [thoho-hrm-api](https://github.com/HoangHoan04/hrm-api), [thoho-hrm-admin](https://github.com/HoangHoan04/hrm-admin), [thoho-hrm-mobile](https://github.com/HoangHoan04/hrm-mobile)
- WMS: [thoho-wms-api](https://github.com/HoangHoan04/wms-api), [thoho-wms-admin](https://github.com/HoangHoan04/wms-admin)
