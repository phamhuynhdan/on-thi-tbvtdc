# Ôn tập TBVTĐC — Web trắc nghiệm Thiết bị viễn thông đầu cuối

Web ôn thi trắc nghiệm theo phong cách Azota cho đề `Ôn tập TBVTDC (Có đáp án).pdf` (bản cập nhật mới nhất): **65 câu trắc nghiệm** (bỏ phần tự luận), đầy đủ đáp án và giải thích chi tiết.

## Cách mở

- **Trên điện thoại / máy tính (có mạng):** mở link `https://phamhuynhdan.github.io/on-thi-tbvtdc/` — **vào học ngay, không cần đăng nhập**.
- **Trực tiếp trên máy (không cần mạng):** mở file **`index.html`** bằng trình duyệt (Chrome / Edge / Cốc Cốc / Firefox). Không cần cài đặt, không cần chạy server.

## Tính năng

| Tính năng | Mô tả |
|---|---|
| 🕒 **Phòng thi thử** | Đồng hồ đếm ngược (15/30/45/60 phút hoặc không giới hạn), bảng câu hỏi, đánh dấu xem lại, chấm điểm thang 10 ngay khi nộp, tự động nộp khi hết giờ. |
| ⏸️ **Tự lưu bài đang làm** | Lỡ tải lại trang hoặc đóng tab vẫn làm tiếp được (bài được khôi phục, đồng hồ chạy tiếp theo giờ thực). |
| 📝 **Chọn cấu hình đề** | Làm tất cả hoặc 30/20/10 câu, lọc theo 1 trong 6 chủ đề, trộn thứ tự câu. |
| 🎯 **Luyện tập tức thì** | Chọn đáp án là biết đúng/sai ngay kèm giải thích, không giới hạn thời gian. Có thể luyện toàn bộ, theo chủ đề, theo danh sách đang lọc trong ngân hàng câu hỏi. |
| 🔁 **Ôn lại câu sai** | Tổng hợp các câu từng làm sai / bỏ trống để luyện lại; sau khi luyện xong có thể luyện tiếp đúng những câu còn sai. |
| 📖 **Ngân hàng câu hỏi** | Tra cứu 65 câu kèm đáp án đúng, giải thích, hình vẽ minh họa; tìm kiếm theo từ khóa (không dấu vẫn tìm được) và lọc theo chủ đề. |
| 🕘 **Lịch sử làm bài** | Lưu tối đa 60 bài gần nhất (điểm, số câu đúng/sai/bỏ trống, thời gian làm) — bấm vào để xem lại chi tiết từng câu, lọc Đúng / Sai / Bỏ trống. |
| 🌗 **Sáng / Tối** | Nút hình mặt trăng/mặt trời ở góc phải thanh trên cùng. |
| ⌨️ **Phím tắt** | Khi làm bài: `A` `B` `C` `D` hoặc `1`–`4` chọn đáp án, `←` `→` chuyển câu, `F` đánh dấu xem lại, `Esc` đóng hộp thoại. Khi luyện tập: `A`–`D` chọn, `Enter` / `→` sang câu tiếp. |

## 6 chủ đề

| Chủ đề | Số câu | Câu hỏi |
|---|---:|---|
| Thiết bị mạng | 32 | 1–28, 51–53, 58 |
| Camera & đầu ghi hình | 16 | 29–40, 54–57 |
| OSI & kiến thức cơ bản | 7 | 59–65 |
| Cáp mạng & chuẩn T568 | 5 | 46–50 |
| Điều chế tín hiệu | 3 | 43–45 (có hình vẽ) |
| Repeater & mở rộng mạng | 2 | 41–42 |

## Cấu trúc thư mục

```
web-on-thi/
├── index.html      # Khung giao diện
├── style.css       # Giao diện nền, trang chủ, modal
├── screens.css     # Giao diện phòng thi, kết quả, luyện tập, ngân hàng, lịch sử
├── questions.js    # Dữ liệu 65 câu hỏi + đáp án + giải thích + chủ đề
├── app.js          # Toàn bộ logic (thi, chấm điểm, lưu trữ, điều hướng)
├── assets/
│   ├── q43.png     # Hình câu 43 (điều chế AM/ASK)
│   ├── q44.png     # Hình câu 44 (điều chế FM/FSK)
│   └── q45.png     # Hình câu 45 (điều chế PM/PSK)
├── robots.txt      # Yêu cầu công cụ tìm kiếm không lập chỉ mục
├── .nojekyll       # Giữ nguyên tên file khi đưa lên GitHub Pages
└── README.md
```

## Ghi chú về dữ liệu

- Bài làm, lịch sử và tiến độ được lưu trong **localStorage** của trình duyệt (khóa `tbvtdc_*`), không có dữ liệu nào gửi lên mạng. Mỗi người dùng trên thiết bị/trình duyệt của mình sẽ có tiến độ riêng.
- Đổi trình duyệt / xóa dữ liệu duyệt web sẽ mất lịch sử. Muốn xóa toàn bộ dữ liệu ôn tập: vào **Lịch sử làm bài** → **Xóa lịch sử**, hoặc xóa dữ liệu trang web trong trình duyệt.
- Đáp án theo đáp án của bộ đề gốc `Ôn tập TBVTDC (Có đáp án).pdf`. Một số câu mang tính "key" theo giáo trình, đã ghi rõ trong phần giải thích: câu **6** (repeater tái tạo tín hiệu), **13** (bridge chia nhỏ LAN), **24** (bridge chạy CSMA/CD), **28** (hub không nối được các công nghệ Ethernet khác nhau), **32–33** (camera IP dùng cả CCD và CMOS — đáp án "Cả a và c"; camera Analog truyền thống dùng CCD), **54** (6 camera → đầu ghi 8 kênh), **58** (hub có 1 miền xung đột & 1 miền quảng bá), **65** (MAC — các phương án đều gõ nhầm "Cotrol"/"Conection").
- Câu 43–45 dùng hình vẽ gốc trích từ PDF; câu 43–45 không trộn đáp án để tránh lỗi với các phương án "Cả a, b, c…", chỉ trộn thứ tự câu.

## Cập nhật bản online (GitHub Pages)

- Trang online: `https://phamhuynhdan.github.io/on-thi-tbvtdc/` (nguồn: repo `phamhuynhdan/on-thi-tbvtdc`, nhánh `main`).
- Sau khi sửa file trong thư mục này, cập nhật bằng cách đẩy lại nội dung lên repo trên (hoặc nhờ trợ lý AI đẩy giúp). GitHub Pages thường mất 1–2 phút để nhận bản mới.
