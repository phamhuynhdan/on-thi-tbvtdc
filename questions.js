/* ============================================================
   Dữ liệu ôn tập: Thiết bị viễn thông đầu cuối (TBVTĐC)
   Nguồn: Ôn tập TBVTDC (Có đáp án).pdf — 65 câu trắc nghiệm
   (đã đối chiếu, cập nhật câu hỏi và đáp án mới nhất)
   ============================================================ */

const TOPICS = {
  device: {
    name: "Thiết bị mạng",
    desc: "Hub, Repeater, Bridge, Switch, Router, Modem & miền xung đột",
    icon: "network",
    color: "#4f46e5",
    soft: "#eef2ff"
  },
  camera: {
    name: "Camera & đầu ghi hình",
    desc: "Camera IP/Analog, CCD/CMOS, DVR/NVR, DSP, nguồn & cáp",
    icon: "camera",
    color: "#059669",
    soft: "#ecfdf5"
  },
  cable: {
    name: "Cáp mạng & chuẩn T568",
    desc: "Thứ tự màu dây T-568A/B, cáp thẳng và cáp chéo",
    icon: "cable",
    color: "#0891b2",
    soft: "#ecfeff"
  },
  modulation: {
    name: "Điều chế tín hiệu",
    desc: "Nhận dạng dạng sóng AM, FM, PM (ASK, FSK, PSK)",
    icon: "signal",
    color: "#ea580c",
    soft: "#fff7ed"
  },
  repeater: {
    name: "Repeater & mở rộng mạng",
    desc: "Bài toán tính số repeater cho 10Base5, 10Base2",
    icon: "calc",
    color: "#db2777",
    soft: "#fdf2f8"
  },
  basics: {
    name: "OSI & kiến thức cơ bản",
    desc: "7 tầng OSI, lệnh ipconfig, nghĩa của IP và MAC",
    icon: "layers",
    color: "#7c3aed",
    soft: "#f5f3ff"
  }
};

const QUESTIONS = [
  /* ---------- THIẾT BỊ MẠNG (1–28) ---------- */
  {
    id: 1, topic: "device",
    q: "Thiết bị mạng nào hoạt động ở lớp vật lý của mô hình chuẩn OSI?",
    options: ["Hub", "Switch", "Bridge", "Router"],
    answer: 0,
    exp: "Hub (cùng với Repeater) hoạt động ở tầng Vật lý (lớp 1): chỉ nhận và phát lại tín hiệu bit, không đọc địa chỉ MAC/IP. Switch và Bridge ở lớp 2, Router ở lớp 3."
  },
  {
    id: 2, topic: "device",
    q: "Thiết bị nào hoạt động ở lớp liên kết dữ liệu trong mô hình chuẩn OSI?",
    options: ["Hub", "Repeater", "Router", "Bridge"],
    answer: 3,
    exp: "Bridge (và Switch) hoạt động ở lớp Liên kết dữ liệu (Data Link – lớp 2), xử lý khung dữ liệu (frame) dựa trên địa chỉ MAC. Hub/Repeater ở lớp 1, Router ở lớp 3."
  },
  {
    id: 3, topic: "device",
    q: "Thiết bị nào hoạt động ở lớp mạng trong mô hình chuẩn OSI?",
    options: ["Hub", "Repeater", "Router", "Bridge"],
    answer: 2,
    exp: "Router hoạt động ở lớp Mạng (Network – lớp 3): xử lý gói tin (packet), dùng địa chỉ IP và thực hiện định tuyến giữa các mạng."
  },
  {
    id: 4, topic: "device",
    q: "Thiết bị nào hoạt động ở lớp mạng trong mô hình chuẩn OSI?",
    options: ["Router", "Hub", "Repeater", "Cả a, b, c đều sai"],
    answer: 0,
    exp: "Chỉ Router hoạt động ở lớp mạng (lớp 3). Hub và Repeater thuộc lớp vật lý (lớp 1)."
  },
  {
    id: 5, topic: "device",
    q: "Thiết bị mạng nào hoạt động với các dữ liệu là các bit (0,1)?",
    options: ["Repeater", "Switch", "Router", "Bridge"],
    answer: 0,
    exp: "Repeater (cũng như Hub – repeater nhiều cổng) hoạt động ở tầng Vật lý (lớp 1) nên chỉ làm việc với tín hiệu/bit (0,1), không đọc địa chỉ MAC/IP. Switch/Bridge xử lý frame, Router xử lý packet."
  },
  {
    id: 6, topic: "device",
    q: "Trong hệ thống mạng thì repeater dùng để làm gì?",
    options: ["Tái tạo lại tín hiệu", "Khuếch đại tín hiệu", "Kết nối 2 đoạn mạng khác loại lại với nhau", "Cả a, b, c đều sai"],
    answer: 0,
    exp: "Repeater nhận tín hiệu đã bị suy hao, loại bỏ méo/nhiễu và tái tạo (khôi phục) tín hiệu ban đầu rồi phát tiếp, nhờ đó mở rộng chiều dài mạng. Nó không kết nối được 2 mạng khác loại (đó không phải chức năng của repeater)."
  },
  {
    id: 7, topic: "device",
    q: "Thiết bị mạng sẽ gửi dữ liệu ra tất cả các cổng kết nối khi nó nhận dữ liệu đó.",
    options: ["Hub", "Router", "Switch", "Bridge"],
    answer: 0,
    exp: "Hub là repeater nhiều cổng: nhận tín hiệu ở một cổng thì phát lại ra tất cả các cổng còn lại mà không lọc dữ liệu."
  },
  {
    id: 8, topic: "device",
    q: "Thiết bị mạng không gửi dữ liệu ra tất cả các cổng kết nối khi nó nhận dữ liệu đó.",
    options: ["Hub", "Repeater", "Switch", "Modem"],
    answer: 2,
    exp: "Switch đọc địa chỉ MAC đích trong frame, tra bảng MAC và chỉ chuyển ra đúng cổng chứa thiết bị đích (không phát tràn ra mọi cổng như Hub/Repeater)."
  },
  {
    id: 9, topic: "device",
    q: "Thiết bị mạng nào chỉ copy các dữ liệu đưa ra các cổng kết nối mà không tiến hành lọc dữ liệu?",
    options: ["Hub", "Router", "Switch", "Bridge"],
    answer: 0,
    exp: "Hub chỉ khuếch đại/tái tạo và copy tín hiệu ra tất cả các cổng, không có bảng MAC nên không lọc dữ liệu."
  },
  {
    id: 10, topic: "device",
    q: "Thiết bị mạng nào tiến hành lọc dữ liệu trước khi gửi ra cổng kết nối?",
    options: ["Hub", "Repeater", "Modem", "Bridge"],
    answer: 3,
    exp: "Bridge đọc frame, tra bảng địa chỉ MAC để quyết định: nếu máy đích cùng nhánh thì bỏ qua (lọc), nếu khác nhánh mới chuyển tiếp ra cổng tương ứng."
  },
  {
    id: 11, topic: "device",
    q: "Thiết bị mạng nào có chức năng điều chế và giải điều chế tín hiệu?",
    options: ["Hub", "Repeater", "Modem", "Bridge"],
    answer: 2,
    exp: "Modem = MOdulator + DEModulator: điều chế tín hiệu số thành tín hiệu tương tự để truyền trên đường điện thoại và giải điều chế ở đầu thu."
  },
  {
    id: 12, topic: "device",
    q: "Thiết bị mạng nào là Repeater có nhiều cổng?",
    options: ["Hub", "Repeater", "Switch", "Bridge"],
    answer: 0,
    exp: "Hub chính là một repeater có nhiều cổng (4–24 cổng): nhận tín hiệu ở một cổng và phát lại ra tất cả các cổng còn lại."
  },
  {
    id: 13, topic: "device",
    q: "Thiết bị mạng nào dùng để chia nhỏ đoạn mạng LAN?",
    options: ["Hub", "Repeater", "Modem", "Bridge"],
    answer: 3,
    exp: "Bridge chia nhỏ mạng LAN thành các đoạn (segment) nhỏ hơn; mỗi cổng Bridge tạo thành một miền xung đột (collision domain) riêng, giúp giảm đụng độ và tăng hiệu năng mạng."
  },
  {
    id: 14, topic: "device",
    q: "Thiết bị mạng nào dựa vào địa chỉ MAC để xác định đúng địa chỉ cần gửi dữ liệu?",
    options: ["Hub", "Repeater", "Bridge", "Cả a, b, c đều sai"],
    answer: 2,
    exp: "Bridge (và Switch) xây dựng bảng địa chỉ MAC – port để biết frame cần gửi tới địa chỉ nào và qua cổng nào."
  },
  {
    id: 15, topic: "device",
    q: "Bảng MAC chứa các thông số nào sau đây?",
    options: ["Địa chỉ MAC", "Số port", "Thời gian", "Cả a, b, c đều đúng"],
    answer: 3,
    exp: "Mỗi mục trong bảng MAC (forwarding/filtering database) gồm: địa chỉ MAC, số cổng (port) tương ứng và thời gian (age timer) để tự động xóa mục đã cũ."
  },
  {
    id: 16, topic: "device",
    q: "Thiết bị nào là Bridge có nhiều cổng?",
    options: ["Hub", "Switch", "Router", "Modem"],
    answer: 1,
    exp: "Switch là một Bridge nhiều cổng: hoạt động ở lớp 2, học địa chỉ MAC và chuyển frame có chọn lọc, mỗi cổng là một collision domain."
  },
  {
    id: 17, topic: "device",
    q: "Chức năng của Modem là gì?",
    options: ["Điều chế", "Giải điều chế", "a, b đều đúng", "a, b đều sai"],
    answer: 2,
    exp: "Modem thực hiện cả hai chức năng: điều chế (số → tương tự) ở phía gửi và giải điều chế (tương tự → số) ở phía nhận."
  },
  {
    id: 18, topic: "device",
    q: "Thiết bị mạng nào kết nối line điện thoại với máy tính?",
    options: ["Repeater", "Modem", "Bridge", "Hub"],
    answer: 1,
    exp: "Modem nối đường điện thoại với máy tính: chuyển tín hiệu số của máy tính thành tín hiệu tương tự để truyền qua line điện thoại và ngược lại."
  },
  {
    id: 19, topic: "device",
    q: "Thiết bị nào có thể cô lập miền collision nhưng không thể cô lập miền Broadcast?",
    options: ["Bridge", "Switch", "Router", "Cả a và b"],
    answer: 3,
    exp: "Cả Bridge và Switch đều tách được miền xung đột (mỗi cổng là một collision domain) nhưng vẫn để gói broadcast đi qua tất cả các cổng (chung một broadcast domain)."
  },
  {
    id: 20, topic: "device",
    q: "Thiết bị nào có thể cô lập miền collision và miền Broadcast?",
    options: ["Bridge", "Switch", "Router", "Modem"],
    answer: 2,
    exp: "Router không chuyển tiếp gói broadcast giữa các cổng (mặc định), nên mỗi cổng Router vừa là một collision domain vừa là một broadcast domain."
  },
  {
    id: 21, topic: "device",
    q: "Thiết bị mạng nào để kết nối mạng LAN và mạng WAN lại với nhau?",
    options: ["Bridge", "Repeater", "Router", "Modem"],
    answer: 2,
    exp: "Router là thiết bị kết nối các mạng khác nhau, điển hình là nối mạng LAN (nội bộ) với mạng WAN/Internet."
  },
  {
    id: 22, topic: "device",
    q: "Thiết bị nào hoạt động với các dữ liệu là gói (packet)?",
    options: ["Bridge", "Repeater", "Router", "Modem"],
    answer: 2,
    exp: "Router hoạt động ở lớp mạng (lớp 3) nên xử lý dữ liệu ở dạng gói tin (packet), dựa trên địa chỉ IP."
  },
  {
    id: 23, topic: "device",
    q: "Thiết bị nào sử dụng địa chỉ toàn cầu (IP) không sử dụng địa chỉ MAC?",
    options: ["Bridge", "Repeater", "Router", "Modem"],
    answer: 2,
    exp: "Router định tuyến gói tin dựa trên địa chỉ logic IP (địa chỉ toàn cầu), không dùng địa chỉ MAC vật lý để quyết định đường đi."
  },
  {
    id: 24, topic: "device",
    q: "Thiết bị nào chạy CSMA/CD trước khi gởi dữ liệu?",
    options: ["Bridge", "Repeater", "Router", "Modem"],
    answer: 0,
    exp: "Bridge khi cần chuyển frame ra một nhánh mạng (hoạt động bán song công) phải lắng nghe đường truyền và tranh chấp theo CSMA/CD trước khi gửi. Repeater chỉ phát lại tín hiệu, không chạy CSMA/CD."
  },
  {
    id: 25, topic: "device",
    q: "Chức năng nào sau đây là của Router?",
    options: ["Định tuyến", "Chia nhỏ mạng LAN", "Kết nối 2 đoạn mạng LAN", "Không có đáp án nào"],
    answer: 0,
    exp: "Chức năng đặc trưng của Router là định tuyến (routing): tìm đường đi tốt nhất cho gói tin qua bảng định tuyến và các giao thức như RIP, OSPF…"
  },
  {
    id: 26, topic: "device",
    q: "Các loại nào sau đây là của Switch?",
    options: ["Store – and – forward", "Plug - and – play", "Cut – through", "Cả a và c"],
    answer: 3,
    exp: "Switch có hai chế độ chuyển mạch chính: Store-and-forward (nhận đủ frame, kiểm tra CRC rồi mới chuyển) và Cut-through (đọc địa chỉ MAC đích rồi chuyển ngay). Plug-and-play không phải chế độ chuyển mạch."
  },
  {
    id: 27, topic: "device",
    q: "Thiết bị mạng nào sau đây hoạt động với chế độ song công (full duplex)?",
    options: ["Switch", "Hub", "Repeater", "Không có đáp án nào"],
    answer: 0,
    exp: "Switch hỗ trợ full duplex: truyền và nhận đồng thời trên mỗi cổng, không xảy ra xung đột. Hub và Repeater chỉ hoạt động bán song công (half duplex)."
  },
  {
    id: 28, topic: "device",
    q: "Thiết bị nào không thể kết nối các công nghệ Ethernet khác nhau lại với nhau?",
    options: ["Switch", "Hub", "Router", "Bridge"],
    answer: 1,
    exp: "Hub là repeater nhiều cổng, chỉ khuếch đại/tái tạo tín hiệu điện nên các đoạn mạng nối vào phải cùng một công nghệ Ethernet (cùng tốc độ/chuẩn tín hiệu). Bridge và Switch xử lý frame nên có thể kết nối các loại Ethernet khác nhau (10Base-T, 100Base-TX, cáp quang…)."
  },

  /* ---------- CAMERA & ĐẦU GHI HÌNH (29–40) ---------- */
  {
    id: 29, topic: "camera",
    q: "Công nghệ nào sau đây là công nghệ cảm biến ảnh của Camera?",
    options: ["CCD", "CMOS", "NANO", "Cả a, b"],
    answer: 3,
    exp: "CCD (Charge-Coupled Device) và CMOS (Complementary Metal-Oxide-Semiconductor) đều là các công nghệ cảm biến hình ảnh dùng trong camera."
  },
  {
    id: 30, topic: "camera",
    q: "Đối với hệ thống Camera IP thì sử dụng loại đầu thu nào?",
    options: ["DVR", "NVR", "VNR", "NRV"],
    answer: 1,
    exp: "Camera IP truyền tín hiệu số qua mạng nên dùng NVR (Network Video Recorder) để thu và ghi hình."
  },
  {
    id: 31, topic: "camera",
    q: "Đối với hệ thống Camera Analog thì sử dụng loại đầu thu nào?",
    options: ["DVR", "NVR", "VRD", "VDR"],
    answer: 0,
    exp: "Camera Analog xuất tín hiệu video tương tự nên dùng DVR (Digital Video Recorder) để thu, số hóa và ghi hình."
  },
  {
    id: 32, topic: "camera",
    q: "Công nghệ cảm biến ảnh nào sau đây sử dụng cho camera IP?",
    options: ["CCD", "CDC", "CMOS", "Cả a và c"],
    answer: 3,
    exp: "Theo đáp án của đề, camera IP có thể sử dụng cả hai công nghệ cảm biến ảnh CCD và CMOS (phương án d – Cả a và c); còn camera Analog truyền thống dùng CCD (xem câu 33)."
  },
  {
    id: 33, topic: "camera",
    q: "Công nghệ cảm biến ảnh nào sau đây sử dụng cho camera Analog truyền thống?",
    options: ["CCD", "CDC", "CMOS", "NANO"],
    answer: 0,
    exp: "Camera Analog truyền thống dùng cảm biến CCD (Charge-Coupled Device) — công nghệ cảm biến hình ảnh truyền thống cho camera tương tự."
  },
  {
    id: 34, topic: "camera",
    q: "Chức năng xử lí số tín hiệu (DSP) trong Camera IP là gì?",
    options: ["Xử lí ảnh", "Nén ảnh", "Mã hóa", "Cả a, b, c"],
    answer: 3,
    exp: "Trong camera IP, khối DSP/ISP đảm nhận xử lý ảnh, nén ảnh (H.264/H.265…) và mã hóa tín hiệu trước khi truyền qua mạng."
  },
  {
    id: 35, topic: "camera",
    q: "Chức năng xử lí số tín hiệu (DSP) trong Camera Analog là gì?",
    options: ["Xử lí ảnh", "Nén ảnh", "Mã hóa", "Kết nối với Web server"],
    answer: 0,
    exp: "Camera Analog chỉ xử lý ảnh rồi qua bộ D/A xuất video tương tự; việc nén ảnh, mã hóa và kết nối web server do DVR đảm nhận."
  },
  {
    id: 36, topic: "camera",
    q: "Chức năng của đầu thu DVR là gì?",
    options: ["Nén ảnh", "Mã hóa", "Kết nối với Web server", "Cả a, b, c"],
    answer: 3,
    exp: "DVR số hóa video từ camera analog, nén ảnh và mã hóa để lưu trữ, đồng thời có thể kết nối web server/mạng để xem từ xa."
  },
  {
    id: 37, topic: "camera",
    q: "Camera nào có bộ chuyển đổi tương tự sang số?",
    options: ["IP", "Analog", "Cả a, b đều đúng", "Cả a, b đều sai"],
    answer: 2,
    exp: "Cả camera IP và camera Analog đều có bộ chuyển đổi A/D (ADC) sau cảm biến ảnh để đưa tín hiệu vào DSP xử lý ở dạng số."
  },
  {
    id: 38, topic: "camera",
    q: "Camera nào có bộ chuyển đổi số sang tương tự?",
    options: ["IP", "Analog", "Digital", "Cả a, b, c sai"],
    answer: 1,
    exp: "Camera Analog sau khi xử lý số phải qua bộ D/A để xuất tín hiệu video tương tự (CVBS) đến DVR. Camera IP xuất tín hiệu số qua mạng nên không cần D/A."
  },
  {
    id: 39, topic: "camera",
    q: "Đầu thu DVR là viết tắt của các từ nào sau đây?",
    options: ["Digital Video Recorder", "Digital Video Record", "Dual Video Recorder", "Dual Video Record"],
    answer: 0,
    exp: "DVR = Digital Video Recorder (đầu ghi hình video kỹ thuật số)."
  },
  {
    id: 40, topic: "camera",
    q: "Đầu thu NVR là viết tắt của các từ nào sau đây?",
    options: ["Network Video Recorder", "Nation Video Record", "Nation Video Recorder", "Network Video Record"],
    answer: 0,
    exp: "NVR = Network Video Recorder (đầu ghi hình video qua mạng)."
  }
  ,
  /* ---------- REPEATER & MỞ RỘNG MẠNG (41–42) ---------- */
  {
    id: 41, topic: "repeater",
    q: "Chuẩn Ethernet 10Base 5, chiều dài tối đa của mạng là 500m. Bây giờ, muốn mở rộng chiều dài cáp mạng lên 2500m thì chúng ta phải sử dụng bao nhiêu repeater?",
    options: ["3", "4", "5", "6"],
    answer: 1,
    exp: "2500 : 500 = 5 đoạn cáp. Để nối 5 đoạn thành một mạng liên tục cần 5 − 1 = 4 repeater (đúng quy tắc 5-4-3: tối đa 5 đoạn, 4 repeater)."
  },
  {
    id: 42, topic: "repeater",
    q: "Chuẩn Ethernet 10Base 2, chiều dài tối đa của mạng là 185m. Bây giờ, muốn mở rộng chiều dài cáp mạng lên 925m thì chúng ta phải sử dụng bao nhiêu repeater?",
    options: ["4", "5", "6", "7"],
    answer: 0,
    exp: "925 : 185 = 5 đoạn cáp. Số repeater cần dùng = 5 − 1 = 4 repeater."
  },

  /* ---------- ĐIỀU CHẾ TÍN HIỆU (43–45) ---------- */
  {
    id: 43, topic: "modulation", img: "assets/q43.png",
    q: "Đây là dạng điều chế gì?",
    options: ["AM", "FM", "PM", "Cả a, b, c đều sai"],
    answer: 0,
    exp: "Bit 1 → có sóng mang, bit 0 → mất sóng mang (đường thẳng). Biên độ sóng mang thay đổi theo dữ liệu: đây là khóa dịch biên độ ASK/OOK — dạng số của điều chế biên độ AM."
  },
  {
    id: 44, topic: "modulation", img: "assets/q44.png",
    q: "Đây là dạng điều chế gì?",
    options: ["AM", "FM", "PM", "Không có đáp án nào"],
    answer: 1,
    exp: "Biên độ sóng mang không đổi nhưng tần số thay đổi theo dữ liệu: bit 1 có tần số thấp, bit 0 có tần số cao (dày hơn). Đây là khóa dịch tần số FSK — dạng số của điều chế tần số FM."
  },
  {
    id: 45, topic: "modulation", img: "assets/q45.png",
    q: "Đây là dạng điều chế gì?",
    options: ["AM", "FM", "PM", "Không có đáp án nào"],
    answer: 2,
    exp: "Biên độ và tần số giữ nguyên, nhưng pha sóng mang bị đảo tại các chuyển bit (thấy rõ vị trí gấp khúc đổi pha). Đây là khóa dịch pha PSK — dạng số của điều chế pha PM."
  }
  ,
  /* ---------- CÁP MẠNG & CHUẨN T568 (46–50) ---------- */
  {
    id: 46, topic: "cable",
    q: "Theo thứ tự dây cáp mạng thì đây là chuẩn gì? 1. Trắng/Cam, 2. Cam, 3. Trắng/Lục, 4. Lục, 5. Trắng/Lam, 6. Lam, 7. Trắng/Nâu, 8. Nâu.",
    options: ["T-568A", "T-568B", "Cả a, b đúng", "Cả a, b sai"],
    answer: 3,
    exp: "T-568B có thứ tự: Trắng/Cam, Cam, Trắng/Lục, Lam, Trắng/Lam, Lục, Trắng/Nâu, Nâu. Ở đây cặp Lam – Lục bị đảo (4. Lục, 6. Lam) nên không phải T-568A hay T-568B."
  },
  {
    id: 47, topic: "cable",
    q: "Theo thứ tự dây cáp mạng thì đây là chuẩn gì? 1. Trắng/Cam, 2. Cam, 3. Trắng/Lục, 4. Lam, 5. Trắng/Lam, 6. Lục, 7. Trắng/Nâu, 8. Nâu.",
    options: ["T-568A", "T-568B", "Cả a, b đúng", "Cả a, b sai"],
    answer: 1,
    exp: "Đúng thứ tự chuẩn T-568B: 1 Trắng/Cam, 2 Cam, 3 Trắng/Lục, 4 Lam, 5 Trắng/Lam, 6 Lục, 7 Trắng/Nâu, 8 Nâu."
  },
  {
    id: 48, topic: "cable",
    q: "Những thiết bị được kết nối theo loại cáp thẳng?",
    options: ["Switch – Switch", "Switch – Router", "Router – Router", "Switch – Hub"],
    answer: 1,
    exp: "Cáp thẳng (straight-through) nối hai thiết bị khác nhóm chức năng (PC–Switch, Switch–Router, Hub–PC…). Switch–Switch, Router–Router và Switch–Hub cần cáp chéo (crossover)."
  },
  {
    id: 49, topic: "cable",
    q: "Những thiết bị được kết nối theo loại cáp chéo?",
    options: ["Switch – Switch", "Router – Router", "Switch – Hub", "Cả a, b, c"],
    answer: 3,
    exp: "Cáp chéo dùng nối các thiết bị cùng nhóm: Switch–Switch, Router–Router, Switch–Hub (cả 3 trường hợp đều đúng)."
  },
  {
    id: 50, topic: "cable",
    q: "Những thiết bị được kết nối theo loại cáp thẳng?",
    options: ["Switch – Máy tính", "Switch – Router", "Hub – Máy tính", "Cả a, b, c"],
    answer: 3,
    exp: "Cả ba trường hợp Switch–Máy tính, Switch–Router và Hub–Máy tính đều dùng cáp thẳng."
  },

  /* ---------- THIẾT BỊ MẠNG tiếp (51–53, 58) ---------- */
  {
    id: 51, topic: "device",
    q: "Switch hoạt động ở chế độ nào mà Hub không có?",
    options: ["Đơn công", "Bán song công", "Song công", "Cả a, b, c"],
    answer: 2,
    exp: "Switch hoạt động ở chế độ song công (full duplex): truyền và nhận đồng thời trên mỗi cổng nối tới thiết bị đầu cuối. Hub và Repeater chỉ hoạt động bán song công (half duplex) nên không có chế độ này."
  },
  {
    id: 52, topic: "device",
    q: "Switch ghi nhận địa chỉ MAC bằng cách nào?",
    options: ["Phần cứng", "Phần mềm", "Cả a, b đúng", "Cả a, b sai"],
    answer: 0,
    exp: "Switch dùng phần cứng chuyên dụng (chip ASIC, bộ nhớ CAM) để học và tra bảng MAC, cho tốc độ xử lý rất cao."
  },
  {
    id: 53, topic: "device",
    q: "Bridge ghi nhận địa chỉ MAC bằng cách nào?",
    options: ["Phần cứng", "Phần mềm", "Cả a, b đúng", "Cả a, b sai"],
    answer: 1,
    exp: "Bridge truyền thống xử lý và xây dựng bảng địa chỉ MAC bằng phần mềm nên tốc độ chậm hơn switch."
  },

  /* ---------- CAMERA tiếp (54–57) ---------- */
  {
    id: 54, topic: "camera",
    q: "Để kết nối hệ thống camera gia đình gồm có 6 camera thì đầu ghi hình bao nhiêu kênh có thể được sử dụng?",
    options: ["4", "8", "16", "Cả b và c"],
    answer: 3,
    exp: "Hệ thống có 6 camera nên cần đầu ghi có từ 6 kênh trở lên. Đầu ghi 4 kênh không đủ; cả đầu ghi 8 kênh và 16 kênh đều có thể sử dụng (đáp án D: Cả b và c)."
  },
  {
    id: 55, topic: "camera",
    q: "Để kết nối hệ thống camera tương tự thì chúng ta sử dụng loại cáp gì?",
    options: ["Cáp mạng", "Cáp xoắn đôi", "Cáp đồng trục", "Cả a, b, c"],
    answer: 2,
    exp: "Camera Analog truyền tín hiệu video tương tự qua cáp đồng trục (coaxial, đầu nối BNC) về DVR."
  },
  {
    id: 56, topic: "camera",
    q: "Nguồn một chiều sử dụng trong hệ thống camera tương tự có điện áp bao nhiêu volt?",
    options: ["5V", "9V", "12V", "15V"],
    answer: 2,
    exp: "Hệ thống camera tương tự dùng nguồn một chiều 12V DC."
  },
  {
    id: 57, topic: "camera",
    q: "Đầu ghi hình DVR kết nối với router bằng cách nào?",
    options: ["Cáp mạng", "HDMI", "Cáp đồng trục", "Cả a, b, c"],
    answer: 0,
    exp: "DVR dùng cổng LAN (RJ45) nối với router bằng cáp mạng. HDMI chỉ dùng để xuất hình ảnh ra màn hình/TV, còn cáp đồng trục dùng nối camera analog với DVR."
  },

  /* ---------- THIẾT BỊ MẠNG tiếp (58) ---------- */
  {
    id: 58, topic: "device",
    q: "Thiết bị mạng nào chỉ có 1 miền xung đột (collision domain) và miền quảng bá (broadcast domain)?",
    options: ["Hub", "Bridge", "Switch", "Router"],
    answer: 0,
    exp: "Hub chỉ có 1 collision domain và 1 broadcast domain chung cho tất cả các cổng: tín hiệu nhận ở một cổng được phát ra mọi cổng còn lại."
  },

  /* ---------- OSI & KIẾN THỨC CƠ BẢN (59–65) ---------- */
  {
    id: 59, topic: "basics",
    q: "Mô hình OSI gồm có bao nhiêu lớp (layer)?",
    options: ["6", "7", "8", "9"],
    answer: 1,
    exp: "Mô hình OSI có 7 lớp: Vật lý, Liên kết dữ liệu, Mạng, Giao vận, Phiên, Trình diễn, Ứng dụng."
  },
  {
    id: 60, topic: "basics",
    q: "Lớp vật lý là lớp thứ mấy trong mô hình chuẩn OSI?",
    options: ["1", "2", "3", "4"],
    answer: 0,
    exp: "Lớp Vật lý (Physical) là lớp thứ 1 (thấp nhất) trong mô hình OSI."
  },
  {
    id: 61, topic: "basics",
    q: "Lớp liên kết dữ liệu là lớp thứ mấy trong mô hình chuẩn OSI?",
    options: ["1", "2", "3", "4"],
    answer: 1,
    exp: "Lớp Liên kết dữ liệu (Data Link) là lớp thứ 2 trong mô hình OSI."
  },
  {
    id: 62, topic: "basics",
    q: "Lớp mạng là lớp thứ mấy trong mô hình chuẩn OSI?",
    options: ["1", "2", "3", "4"],
    answer: 2,
    exp: "Lớp Mạng (Network) là lớp thứ 3 trong mô hình OSI."
  },
  {
    id: 63, topic: "basics",
    q: "Để kiểm tra địa chỉ IP của mạng trên máy tính, trong Command Prompt (CMD) chúng ta đánh lệnh gì?",
    options: ["ipcongif", "ipconfig", "ipcongig", "ipconfif"],
    answer: 1,
    exp: "Lệnh đúng là ipconfig (các phương án còn lại đều gõ sai chính tả)."
  },
  {
    id: 64, topic: "basics",
    q: "Địa chỉ IP: 192.168.1.1 thì chữ IP viết tắt của từ gì?",
    options: ["Internet Pro", "Internet Protocol", "Internet Print", "Internet Proton"],
    answer: 1,
    exp: "IP = Internet Protocol (giao thức Internet) — địa chỉ IP là địa chỉ logic của thiết bị trong mạng."
  },
  {
    id: 65, topic: "basics",
    q: "Địa chỉ MAC của thiết bị máy tính là viết tắt của từ nào sau đây?",
    options: ["Media Access Cotrol Address", "Media Access Conection Address", "Media Access Cotroller Address", "Media Access Cotrolled Address"],
    answer: 0,
    exp: "MAC = Media Access Control Address (địa chỉ điều khiển truy cập phương tiện), dài 48 bit, gắn với card mạng. Các phương án đều bị gõ nhầm chữ “Control” (Cotrol / Conection / Cotroller / Cotrolled); phương án a đúng nghĩa nhất."
  }
];
