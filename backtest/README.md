# PQ Replay — Backtest & Market Replay

Mở `backtest/index.html` qua web server (GitHub Pages, Vercel, hoặc `python3 -m http.server` rồi vào `http://localhost:8000/backtest/`).

## Dữ liệu (chỉ dữ liệu thật)
- **Binance** (crypto, miễn phí, không cần key): BTC, ETH, SOL, BNB, XRP, DOGE, PAXG (≈ vàng). Khung cơ sở 1m → 1D.
- **CSV**: futures (ES/MES, NQ/MNQ, YM, RTY, GC, CL, SI, NG, 6E), forex (EURUSD, GBPUSD, USDJPY, XAUUSD) hoặc tuỳ chỉnh tick/giá trị điểm.
  Tự nhận định dạng NinjaTrader, TradingView, MT4/MT5, Dukascopy, ISO 8601, Unix timestamp; chọn múi giờ của file.

## Tính năng
- Replay theo nến cơ sở, xem ở mọi khung lớn hơn (nến đang hình thành hiện dần), tốc độ 1x → 500x, lùi nến (undo), nhảy tới thời điểm / ngày kế.
- Lệnh Market / Limit / Stop, SL/TP theo ticks, điểm, giá hoặc $. Kéo SL/TP/lệnh chờ ngay trên chart, chọn giá bằng click, hoà vốn, đảo lệnh, đóng tất cả.
- Tính khối lượng theo % rủi ro. Phí theo hợp đồng mỗi chiều, trượt giá theo ticks.
- Mô phỏng khớp lệnh minh bạch: đường giá trong nến, xử lý gap, chế độ thận trọng.
- Luật quỹ Prop: Profit Target, Daily Loss, Max Loss (EOD / intraday trailing / cố định).
- Công cụ vẽ: trendline, ray, đường ngang/dọc, hộp, Fibonacci, vị thế Long/Short (R:R), đo, ghi chú, nam châm.
- Chỉ báo: EMA ×4, VWAP theo ngày, Volume.
- Thống kê: lãi/lỗ ròng, win rate, profit factor, kỳ vọng, R, SQN, max drawdown, chuỗi thắng/thua, MAE/MFE, theo giờ, theo thứ, lịch ngày, theo setup, đường equity.
- Nhật ký: tag setup, lỗi mắc phải, chấm sao, ghi chú, chụp chart cho từng lệnh. Xuất CSV.
- Lưu nhiều phiên (IndexedDB), tự lưu 20 giây/lần, xuất/nhập file `.json`.

## Kiểm thử
Engine khớp lệnh và bộ đọc CSV có bộ test (gap qua SL, SL & TP cùng nến, trượt giá, Limit gap, phí, luật quỹ, DST…).

Biểu đồ: TradingView Lightweight Charts™ (Apache-2.0, `vendor/LICENSE-lightweight-charts`).
