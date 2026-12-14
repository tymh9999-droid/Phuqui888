# TradeWise: kế hoạch 10.000 đơn năm 2027 và phân tích đối thủ

*Soạn ngày 14/12/2026. Các con số kênh và tỷ lệ chuyển đổi dưới đây là **giả định để lập kế hoạch**, chưa phải kết quả. Mỗi tháng cần đối chiếu với số thật trên GA4 và Payhip rồi chỉnh lại.*

## 1. Mục tiêu bằng con số

| Sản phẩm | Giá | Tỷ trọng đơn | Số đơn | Doanh thu |
|---|---|---|---|---|
| TradeWise Notebook Pro (1 năm) | $9.99 | 70% | 7.000 | ~$69.900 |
| Complete Edition (sách + Excel + Pro trọn đời) | $27 | 20% | 2.000 | ~$54.000 |
| Guide / Journal lẻ | $13.99–19.99 | 10% | 1.000 | ~$16.000 |
| **Tổng** | | | **10.000** | **~$140.000** (trước phí Payhip/PayPal) |

- Mỗi tháng cần **~830 đơn**, tức khoảng 28 đơn mỗi ngày.
- Giả định phễu:
  - Lượt truy cập → mở Backtest: 25%.
  - Người dùng Backtest → bấm "Get the app": 8%.
  - Người bấm → mua: 20%.
  - Tính ra cứ 100 lượt truy cập thì có khoảng 0,4 đơn app. Cộng thêm sách thì vào khoảng 0,6–0,8%.
- Như vậy cần **khoảng 110.000–140.000 lượt truy cập mỗi tháng** khi chạy ổn định. Có thể đạt trong 6–9 tháng nếu đi theo các kênh ở mục 4.
- Năm thứ hai: gia hạn Pro $9.99. Nếu 35% gia hạn thì có thêm khoảng 2.400 đơn mà không tốn chi phí tìm khách.

## 2. Đối thủ (giá công khai, kiểm tra tháng 12/2026)

| Đối thủ | Điểm mạnh | Điểm yếu với người mới | Giá vào cửa |
|---|---|---|---|
| TradingView | Biểu đồ tốt nhất, cộng đồng rất lớn | Replay trong ngày (intraday) chỉ có ở gói trả phí; không có nhật ký giao dịch | Gói trả phí tính theo tháng hoặc năm |
| FX Replay | Replay chuyên cho prop firm, nhiều tài sản | Gói miễn phí bị giới hạn phiên; người mới thấy phức tạp | Từ khoảng $18/tháng |
| TradeZella | Nhật ký mạnh, có backtest, có phần học | Không có gói miễn phí; giá cao | Từ khoảng $35/tháng |
| TraderSync | Nhập lệnh tự động từ nhiều sàn | Không có replay miễn phí | Từ khoảng $30/tháng |
| Tradervue | Có gói miễn phí, lâu năm | Giao diện cũ, không có backtest | $0, sau đó $29–49/tháng |
| Edgewonk | Phân tích tâm lý sâu | Ứng dụng desktop, khó học | Khoảng $197/năm |

**Khoảng trống TradeWise chiếm được:**
- Bộ 3 "Backtest miễn phí + nhật ký + khóa học" trong cùng một hệ thống.
- Giá dưới $1 mỗi tháng, trong khi đối thủ thu $15–99 mỗi tháng.
- Người mới (newbie) là nhóm nhạy cảm về giá nhất và cần lộ trình học nhất. Đây chính là thị trường mục tiêu.

**Việc cần làm để không thua về tính năng:**
1. **Nhập lệnh tự động qua API sàn.** TraderSync và TradeZella có tính năng này.
   - App mới có nhập file CSV.
   - Ưu tiên Binance và Bybit (API đọc), sau đó đến Tradovate.
2. **Replay đồng thời nhiều khung thời gian và nhiều biểu đồ.** FX Replay có tính năng này.
   - Hiện Backtest có 1 biểu đồ, đổi được khung thời gian.
   - Bản sau thêm chế độ chia 2 biểu đồ.
3. **Mô phỏng quy tắc prop firm trong Backtest.** Thêm daily loss và trailing drawdown giống FX Replay.
   - App đã có phần Prop firm. Cần đưa vào Backtest để báo "fail challenge" ngay trong phiên.
4. **Chứng chỉ hoàn thành khóa học và chuỗi ngày học.** Làm để giữ chân người dùng. Hiện chưa có đối thủ nào làm tốt.
5. **Tiếng Việt và 13 ngôn ngữ khác.** Đây là lợi thế, vì đa số đối thủ chỉ có tiếng Anh.
   - Ưu tiên dịch toàn bộ khóa học sang tiếng Việt trước, sau đó đến Tây Ban Nha, Bồ Đào Nha và Indonesia.

## 3. Người mới gặp vấn đề gì, và TradeWise giải quyết thế nào

| Vấn đề | Bằng chứng | Giải pháp TradeWise | Nội dung kéo khách |
|---|---|---|---|
| Trade chiến lược chưa test | Hầu hết newbie học setup từ video và vào lệnh thật ngay | Backtest miễn phí 100 lệnh | "Tôi backtest chiến lược X 100 lần, đây là kết quả" |
| Rủi ro quá lớn mỗi lệnh | Rủi ro 5% mỗi lệnh: chuỗi thua 8 lệnh mất khoảng 1/3 tài khoản | Máy tính size + bảng drawdown 13.9 trong khóa học | Video "1% vs 5% rủi ro sau 500 lệnh" |
| Lặp lại lỗi | Không ghi chép thì không thấy chi phí của lỗi | Nhãn lỗi + "Cost of mistakes" trong app | "Lỗi dời stop lỗ làm tôi mất $X" |
| Học lộn xộn | Mỗi người dạy một kiểu | Khóa NOTE TRADING 28 module theo thứ tự | Chuỗi 28 bài ngắn trên TikTok/Shorts |
| Thi prop firm thất bại | Phần lớn tài khoản thi không qua | Bảng quy tắc prop firm (Appendix B) + tab Prop | "Cách tính size để không vỡ trailing drawdown" |

## 4. Kênh và lịch 12 tháng

| Quý | Kênh chính | Việc cụ thể | Mục tiêu cuối quý |
|---|---|---|---|
| Q1/2027 | SEO + nội dung ngắn | 40 bài "how to backtest [chiến lược]", "[tài sản] position size". Mỗi ngày 1 video TikTok/Shorts quay màn hình Backtest | 25k lượt truy cập/tháng, 150 đơn/tháng |
| Q2/2027 | Email + cộng đồng | Chuỗi email 7 ngày cho người tải chương miễn phí; nhóm Facebook/Discord "100 lệnh backtest"; thử thách 30 ngày | 60k lượt truy cập/tháng, 500 đơn/tháng |
| Q3/2027 | Đối tác + kho ứng dụng | Affiliate 30% cho người làm nội dung trading; đưa app lên App Store / Google Play | 100k lượt truy cập/tháng, 900 đơn/tháng |
| Q4/2027 | Quảng cáo trả phí (khi đã có lãi) | Meta/TikTok Ads nhắm người xem nội dung prop firm và crypto; retarget người đã dùng Backtest | 140k lượt truy cập/tháng, 1.300 đơn/tháng |

**Chỉ số theo dõi hằng tuần:**
- Số phiên Backtest được bắt đầu.
- Tỷ lệ phiên có từ 10 lệnh trở lên.
- Số lượt bấm "Send to Notebook".
- Số lượt bấm nút Payhip.
- Số đơn và tỷ lệ hoàn tiền.

## 5. Quy tắc nội dung (giữ uy tín lâu dài)
- Không hứa lợi nhuận. Không đăng ảnh lãi giả. Không tạo đánh giá giả.
- Mọi kết quả backtest đều ghi rõ là "giả định, không đảm bảo kết quả tương lai".
- Khi so sánh với đối thủ, ghi rõ nguồn và ngày kiểm tra giá.
