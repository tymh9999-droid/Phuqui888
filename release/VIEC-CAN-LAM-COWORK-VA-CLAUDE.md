# Danh sách việc sau bản v9 (14/12/2026)

## A. Cowork: triển khai và vận hành
Chi tiết từng bước nằm trong `HANDOFF-COWORK-v9.md`.

| # | Việc | Ưu tiên | Xong khi |
|---|---|---|---|
| 1 | Đổi giá Payhip v9Ark (và Gumroad nếu có) thành $9.99 | Cao | Trang Payhip hiện $9.99 |
| 2 | Kiểm tra bundle Rx6DB có gửi license key. Trang web đang ghi "kèm app Pro trọn đời" | Cao | Mua thử bundle và nhận được key |
| 3 | Đưa `note-trading.json` vào KV `LIC`, key `course:note-trading` | Cao | Đọc lại được giá trị |
| 4 | Deploy `tradewise-license.js` mới | Cao | `/course` trả về khóa học khi gửi key thật |
| 5 | Upload `TradeWise-App-subdomain-v9.zip` vào `summer-mouse-79d5` | Cao | App hiện 28 module, paywall $9.99 |
| 6 | Upload `TradeWise-Site-v46-FULL.zip` vào `tradewise` (toàn bộ website) | Cao | Trang chủ hiện Backtest và bảng giá $9.99 |
| 7 | Search Console: gửi lại sitemap, yêu cầu index `/` và `/backtest/`; chạy Rich Results Test | Trung bình | Không lỗi structured data |
| 8 | GA4: tạo key event cho lượt bấm `/backtest/` và nút Payhip | Trung bình | Thấy event trong Realtime |
| 9 | Theo dõi quota Twelve Data của `tradewise-data` | Trung bình | Có cảnh báo khi dùng trên 80% |
| 10 | Đưa app lên App Store và Google Play (bản Capacitor trong `mobile/`). Cần máy Mac và tài khoản developer | Thấp (Q3) | App được duyệt |

## B. Claude (duet): nội dung, sản phẩm, tăng trưởng

| # | Việc | Kết quả giao |
|---|---|---|
| 1 | Dịch toàn bộ khóa NOTE TRADING (28 module, khoảng 27.000 từ) sang **tiếng Việt**, rồi lần lượt ES, PT, ID | `course/note-trading.vi.json` + app chọn bản dịch theo ngôn ngữ |
| 2 | Backtest: thêm **quy tắc prop firm** (daily loss, trailing drawdown, báo fail trong phiên) | Cập nhật `engine.js` + test |
| 3 | Backtest: **chia 2 biểu đồ** (ví dụ 1h + 5m) chạy đồng bộ | Cập nhật `bt.js` |
| 4 | Thêm cặp forex chéo (EURJPY, GBPJPY, EURGBP…) có quy đổi P&L sang USD | `symbols.js` + `engine.js` + test |
| 5 | App: nhập lệnh qua **API đọc** của Binance/Bybit | Tính năng mới + hướng dẫn tạo key chỉ đọc |
| 6 | App: chứng chỉ hoàn thành khóa học + chuỗi ngày học | Màn hình Learn |
| 7 | SEO: 40 bài "How to backtest [chiến lược]" và "[tài sản] position size", mỗi bài dẫn về `/backtest/` | 40 trang trong `/learn/` |
| 8 | Chuỗi email 7 ngày cho người tải chương miễn phí (MailerLite) | 7 email + cài automation khi BOSS duyệt |
| 9 | Kịch bản 30 video ngắn: quay màn hình Backtest + 1 bài học | File kịch bản + lịch đăng |
| 10 | Mỗi tháng: báo cáo phễu (lượt truy cập → phiên Backtest → bấm Payhip → đơn) và đề xuất chỉnh | Báo cáo đầu tháng |
| 11 | Mỗi ngày: tính xác suất và quản lý rủi ro giao dịch cho BOSS | Theo yêu cầu |

## C. BOSS cần quyết
- Giữ Pro **$9.99 mỗi năm** (đang làm), hay đổi thành $9.99 **trọn đời**?
  - Trọn đời dễ bán hơn, nhưng mất doanh thu gia hạn.
  - Để đổi, chỉ cần sửa 1 dòng trong license worker và vài chữ trên web/app.
- Có mở chương trình **affiliate 30%** trên Payhip không? Nên mở từ quý 3/2027.
