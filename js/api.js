(function () {
  const STORAGE_KEY = "vectorspace_public_demo_db_v1";

  function resolveDbUrl() {
    const path = window.location.pathname.replace(/\\/g, "/");
    return path.includes("/pages/") ? "../db.json" : "db.json";
  }

  // Keep the offline fallback in sync with the synthetic db.json.
  function createFallbackSeed() {
    return {
      "meta": {
        "appName": "VectorSpace",
        "version": "1.0.0",
        "defaultLessonsPerWeek": 2,
        "updatedAt": "2026-12-24T08:00:00Z"
      },
      "users": [
        {
          "id": "demo-student",
          "email": "demo-student@example.invalid",
          "name": "SV1",
          "role": "student",
          "grade": "Lớp K26A",
          "avatar": "SV1",
          "bio": "Tài khoản sinh viên mẫu dùng để trải nghiệm mô phỏng 3D và thực hành đại số tuyến tính.",
          "joinedAt": "2026-09-01"
        },
        {
          "id": "demo-teacher",
          "email": "demo-teacher@example.invalid",
          "name": "SV2",
          "role": "teacher",
          "grade": "Bộ môn Toán Ứng dụng",
          "avatar": "SV2",
          "bio": "Tài khoản giảng viên mẫu phụ trách giáo án, chấm điểm thực hành và ngân hàng đề.",
          "joinedAt": "2026-08-15"
        },
        {
          "id": "demo-admin",
          "email": "demo-admin@example.invalid",
          "name": "SV3",
          "role": "admin",
          "grade": "Quản trị Hệ thống",
          "avatar": "SV3",
          "bio": "Tài khoản quản trị viên mẫu điều phối cấu hình chuyên đề và cờ hệ thống.",
          "joinedAt": "2026-08-01"
        },
        {
          "id": "demo-student-2",
          "email": "demo-student-2@example.invalid",
          "name": "SV4",
          "role": "student",
          "grade": "Lớp K26A",
          "avatar": "SV4",
          "bio": "Sinh viên mẫu luyện tập phép biến đổi ma trận và định thức.",
          "joinedAt": "2026-09-03"
        },
        {
          "id": "demo-student-3",
          "email": "demo-student-3@example.invalid",
          "name": "SV5",
          "role": "student",
          "grade": "Lớp K26B",
          "avatar": "SV5",
          "bio": "Sinh viên mẫu khám phá không gian con và trị riêng.",
          "joinedAt": "2026-09-05"
        }
      ],
      "topics": [
        {
          "id": "vectors",
          "order": 1,
          "name": "Vector & Không gian Rn",
          "shortName": "Vector & Rn",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 1 - 2",
          "level": "Học kỳ I • Nhập môn",
          "description": "Khám phá bản chất hình học của vector trong không gian nhiều chiều, quy tắc cộng hình bình hành, tích vô hướng và phép chiếu trực giao.",
          "theme": {
            "bgStart": "#064e3b",
            "bgMid": "#047857",
            "bgEnd": "#059669",
            "accent": "#34d399",
            "accentSoft": "rgba(52, 211, 153, 0.22)",
            "sceneBg": "#053b2d",
            "gridColor": "#10b981",
            "lightColor": "#6ee7b7"
          },
          "labMap": {
            "rangeX": [-5, 5],
            "rangeY": [-5, 5],
            "rangeZ": [-5, 5],
            "gridStep": 1,
            "tools": ["Thước đo góc 3D", "Lưới chiếu trực giao", "Bộ tách thành phần tọa độ"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Quan sát tổng hai vector theo quy tắc hình bình hành và hình chiếu vuông góc trên mặt phẳng không gian.",
            "concepts": ["Tổ hợp tuyến tính cơ bản", "Độ dài chuẩn Euclid", "Góc giữa hai vector qua tích vô hướng"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Tự dựng tọa độ vector trên vở ghi hoặc bảng ma trận mô phỏng, kiểm chứng phép chiếu và chấm điểm tức thì.",
            "checklist": [
              "Xác định chính xác tọa độ gốc O và hai vector đầu vào u, v",
              "Tính đúng tổng u + v và kiểm tra đường chéo hình bình hành",
              "Tính tích vô hướng u · v và xác định góc giữa hai vector",
              "Tìm vector hình chiếu trực giao lên mặt phẳng chiếu"
            ],
            "matrixPrompt": "Nhập tọa độ vector u = (2, 1, 0) và v = (1, 3, 1) để kiểm tra tổng u + v."
          }
        },
        {
          "id": "matrices",
          "order": 2,
          "name": "Ma trận & Phép toán",
          "shortName": "Ma trận",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 3 - 4",
          "level": "Học kỳ I • Cơ sở",
          "description": "Hiểu ma trận như một cỗ máy biến đổi không gian: nhân ma trận 3x3 xoay-co giãn lưới tọa độ và phép chuyển vị hoán đổi trục.",
          "theme": {
            "bgStart": "#14532d",
            "bgMid": "#15803d",
            "bgEnd": "#16a34a",
            "accent": "#4ade80",
            "accentSoft": "rgba(74, 222, 128, 0.22)",
            "sceneBg": "#0f3f22",
            "gridColor": "#22c55e",
            "lightColor": "#86efac"
          },
          "labMap": {
            "rangeX": [-6, 6],
            "rangeY": [-6, 6],
            "rangeZ": [-6, 6],
            "gridStep": 1,
            "tools": ["Bộ ghép hàng-cột", "Lưới biến đổi 3x3", "Gương chuyển vị A^T"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Theo dõi từng cột của ma trận 3x3 kéo các vector đơn vị e1, e2, e3 đến vị trí mới và phép chuyển vị đối xứng.",
            "concepts": ["Tích ma trận là hợp của biến đổi", "Tính không giao hoán AB ≠ BA", "Ma trận chuyển vị và đối xứng"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Thực hành nhân ma trận 3x3 từng phần tử hàng-cột và đối chiếu với lưới biến đổi 3D.",
            "checklist": [
              "Kiểm tra điều kiện kích thước tương thích khi nhân hai ma trận",
              "Tính chính xác từng phần tử c_ij bằng tích hàng i và cột j",
              "Viết đúng ma trận chuyển vị A^T bằng cách đổi hàng thành cột",
              "Kiểm chứng ảnh của ba vector cơ sở e1, e2, e3"
            ],
            "matrixPrompt": "Tính tích A·B với ma trận xoay-co giãn 3x3 và kiểm tra kết quả từng ô."
          }
        },
        {
          "id": "determinants",
          "order": 3,
          "name": "Định thức & Thể tích",
          "shortName": "Định thức",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 5 - 6",
          "level": "Học kỳ I • Nâng cao",
          "description": "Trực quan hóa định thức det(A) như hệ số phóng đại thể tích hình hộp định hướng và dấu hiệu suy biến xẹp không gian khi det(A) = 0.",
          "theme": {
            "bgStart": "#7c2d12",
            "bgMid": "#c2410c",
            "bgEnd": "#ea580c",
            "accent": "#fb923c",
            "accentSoft": "rgba(251, 146, 60, 0.24)",
            "sceneBg": "#5a1f0b",
            "gridColor": "#f97316",
            "lightColor": "#fdba74"
          },
          "labMap": {
            "rangeX": [-4, 4],
            "rangeY": [-4, 4],
            "rangeZ": [-4, 4],
            "gridStep": 1,
            "tools": ["Cảm biến thể tích det(A)", "Khối lập phương đơn vị", "Cảnh báo suy biến 0"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "So sánh thể tích khối lập phương đơn vị trước và sau phép biến đổi, đồng thời quan sát trạng thái xẹp phẳng khi det(A) = 0.",
            "concepts": ["Định thức là hệ số tỉ lệ thể tích", "Dấu định thức và hướng không gian", "Suy biến hạng khi det(A) = 0"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Tính định thức bậc 3 theo quy tắc Sarrus hoặc khai triển Laplace, đối chiếu điều kiện khả nghịch.",
            "checklist": [
              "Biến đổi sơ cấp hàng để đưa ma trận về dạng bậc thang",
              "Áp dụng đúng dấu khi đổi chỗ hai hàng hoặc nhân hằng số",
              "Tính giá trị định thức det(A) và diễn giải thể tích hình hộp",
              "Kết luận ma trận khả nghịch hay suy biến từ dấu của det(A)"
            ],
            "matrixPrompt": "Tính định thức ma trận 3x3 và xác định hệ số phóng đại thể tích."
          }
        },
        {
          "id": "linear-systems",
          "order": 4,
          "name": "Hệ phương trình tuyến tính",
          "shortName": "Hệ PTTT",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 7 - 8",
          "level": "Học kỳ I • Trọng tâm",
          "description": "Nhìn thấy nghiệm của hệ Ax = b dưới dạng giao điểm của 3 mặt phẳng trong không gian R3 hoặc giao tuyến vô số nghiệm.",
          "theme": {
            "bgStart": "#0c4a6e",
            "bgMid": "#0369a1",
            "bgEnd": "#0284c7",
            "accent": "#f59e0b",
            "accentSoft": "rgba(245, 158, 11, 0.24)",
            "sceneBg": "#08334d",
            "gridColor": "#38bdf8",
            "lightColor": "#fcd34d"
          },
          "labMap": {
            "rangeX": [-6, 6],
            "rangeY": [-6, 6],
            "rangeZ": [-6, 6],
            "gridStep": 1,
            "tools": ["Ba mặt phẳng giao cắt", "Định vị điểm nghiệm", "Bộ khử Gauss-Jordan"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Phân biệt rõ cấu trúc 3 mặt phẳng cắt tại một điểm duy nhất với chùm mặt phẳng cắt theo đường thẳng tự do.",
            "concepts": ["Biểu diễn ma trận mở rộng [A|b]", "Định lý Kronecker-Capelli", "Biến tự do và không gian nghiệm"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Giải hệ tuyến tính bằng phương pháp khử Gauss và biểu diễn nghiệm tổng quát dạng tham số.",
            "checklist": [
              "Lập đúng ma trận hệ số mở rộng [A|b]",
              "Thực hiện phép khử Gauss về dạng bậc thang rút gọn",
              "So sánh hạng r(A) và r([A|b]) để biện luận số nghiệm",
              "Thử lại nghiệm vào cả ba phương trình mặt phẳng"
            ],
            "matrixPrompt": "Giải hệ 3 ẩn bằng khử Gauss và nhập bộ nghiệm (x, y, z)."
          }
        },
        {
          "id": "subspaces",
          "order": 5,
          "name": "Không gian con, Cơ sở & Số chiều",
          "shortName": "Không gian con",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 9 - 10",
          "level": "Học kỳ II • Đại cương",
          "description": "Dựng bao tuyến tính span(u, v) thành mặt phẳng động đi qua gốc tọa độ và trực giao hóa bộ vector bằng thuật toán Gram-Schmidt.",
          "theme": {
            "bgStart": "#7f1d1d",
            "bgMid": "#b91c1c",
            "bgEnd": "#dc2626",
            "accent": "#f87171",
            "accentSoft": "rgba(248, 113, 113, 0.24)",
            "sceneBg": "#5c1313",
            "gridColor": "#ef4444",
            "lightColor": "#fca5a5"
          },
          "labMap": {
            "rangeX": [-5, 5],
            "rangeY": [-5, 5],
            "rangeZ": [-5, 5],
            "gridStep": 1,
            "tools": ["Mặt phẳng Span động", "Thước kiểm tra độc lập", "Bộ trực giao Gram-Schmidt"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Quan sát cách hai vector độc lập sinh ra mặt phẳng span(u, v) và từng bước dựng cơ sở trực chuẩn vuông góc.",
            "concepts": ["Độc lập tuyến tính & Phụ thuộc tuyến tính", "Cơ sở và số chiều dim(W)", "Trực giao hóa Gram-Schmidt"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Kiểm tra hệ sinh, tìm số chiều không gian con và thực hiện trực giao hóa 3 vector cơ sở.",
            "checklist": [
              "Kiểm tra điều kiện chứa vector không và đóng với tổ hợp tuyến tính",
              "Xác định các vector độc lập tuyến tính lập thành cơ sở",
              "Thực hiện trừ hình chiếu theo từng bước Gram-Schmidt",
              "Chuẩn hóa các vector trực giao về độ dài bằng 1"
            ],
            "matrixPrompt": "Trực giao hóa bộ hai vector u1, u2 bằng phép chiếu Gram-Schmidt."
          }
        },
        {
          "id": "linear-maps",
          "order": 6,
          "name": "Ánh xạ tuyến tính",
          "shortName": "Ánh xạ tuyến tính",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 11 - 12",
          "level": "Học kỳ II • Đại cương",
          "description": "Chiêm ngưỡng sự biến dạng mượt mà của hình cầu đơn vị thành elipsoid dưới tác động ma trận A và phép phản xạ qua mặt phẳng gương.",
          "theme": {
            "bgStart": "#115e59",
            "bgMid": "#0f766e",
            "bgEnd": "#0d9488",
            "accent": "#eab308",
            "accentSoft": "rgba(234, 179, 8, 0.24)",
            "sceneBg": "#0b3f3c",
            "gridColor": "#14b8a6",
            "lightColor": "#fde047"
          },
          "labMap": {
            "rangeX": [-5, 5],
            "rangeY": [-5, 5],
            "rangeZ": [-5, 5],
            "gridStep": 1,
            "tools": ["Lưới biến dạng liên tục", "Mặt phẳng gương R3", "Bộ phân tích Ker(f) & Im(f)"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Quan sát ánh xạ bảo toàn đường thẳng và gốc tọa độ khi nén hình cầu thành elipsoid hoặc đối xứng qua gương.",
            "concepts": ["Tính cộng tính và thuần nhất", "Nhân Ker(T) và Ảnh Im(T)", "Định lý hạng - số chiều"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Lập ma trận biểu diễn ánh xạ tuyến tính trong cơ sở chính tắc và tìm cơ sở của Ker(T), Im(T).",
            "checklist": [
              "Chứng minh T(u + v) = T(u) + T(v) và T(ku) = kT(u)",
              "Xác định ma trận biểu diễn ánh xạ theo ảnh của cơ sở",
              "Giải T(x) = 0 để tìm nhân Ker(T) và số chiều",
              "Kiểm chứng công thức dim(Ker) + dim(Im) = dim(V)"
            ],
            "matrixPrompt": "Lập ma trận ánh xạ phản xạ qua mặt phẳng x - y = 0 trong R3."
          }
        },
        {
          "id": "eigenvalues",
          "order": 7,
          "name": "Trị riêng, Vector riêng & Chéo hóa",
          "shortName": "Trị riêng & Chéo hóa",
          "lessonsPerWeek": 2,
          "weekLabel": "Tuần 13 - 14",
          "level": "Nâng cao / Đại cương",
          "description": "Phát hiện các trục bất biến chỉ co giãn chứ không đổi phương dưới phép biến đổi A và quỹ đạo hội tụ lũy thừa về trục trị riêng trội.",
          "theme": {
            "bgStart": "#831843",
            "bgMid": "#db2777",
            "bgEnd": "#7c3aed",
            "accent": "#f472b6",
            "accentSoft": "rgba(244, 114, 182, 0.25)",
            "sceneBg": "#4c0e2a",
            "gridColor": "#ec4899",
            "lightColor": "#c4b5fd"
          },
          "labMap": {
            "rangeX": [-5, 5],
            "rangeY": [-5, 5],
            "rangeZ": [-5, 5],
            "gridStep": 1,
            "tools": ["Trục bất biến riêng", "Bộ lặp lũy thừa A^k", "Phân rã P·D·P^-1"]
          },
          "session1": {
            "title": "Tiết 1: Phân tích cấu trúc & Mô phỏng 3D",
            "summary": "Cô lập trục vector riêng giữ nguyên phương khi nhân ma trận A và theo dõi dãy vector A^k v hội tụ về hướng trị riêng trội.",
            "concepts": ["Đa thức đặc trưng det(A - λI) = 0", "Không gian riêng ứng với từng λ", "Điều kiện chéo hóa A = PDP^-1"]
          },
          "session2": {
            "title": "Tiết 2: Thực hành biến đổi & Chấm điểm",
            "summary": "Tìm đa thức đặc trưng, xác định các trị riêng, vector riêng và lập ma trận chéo hóa P, D.",
            "checklist": [
              "Thiết lập và khai triển đúng phương trình đặc trưng det(A - λI) = 0",
              "Giải tìm đầy đủ các trị riêng thực λ1, λ2, λ3",
              "Giải hệ (A - λI)v = 0 tìm vector riêng độc lập tuyến tính",
              "Kiểm tra điều kiện chéo hóa và viết dạng A = P · D · P^-1"
            ],
            "matrixPrompt": "Tìm trị riêng và vector riêng của ma trận đối xứng 2x2 / 3x3."
          }
        }
      ],
      "simulations": [
        {
          "id": "sim-vec-1",
          "topicId": "vectors",
          "scenarioKey": "vec-parallelogram",
          "title": "Tổng hai vector theo quy tắc hình bình hành",
          "subtitle": "Quan sát u, v và đường chéo tổng u + v đồng phẳng trong không gian R3",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "w = u + v = (u₁ + v₁, u₂ + v₂, u₃ + v₃)",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Khởi tạo hai vector u = (2.4, 0.8, 0.6) và v = (0.7, 2.2, 1.0) xuất phát từ gốc tọa độ O.",
              "formulaNote": "u = (2.4, 0.8, 0.6), v = (0.7, 2.2, 1.0)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Tịnh tiến bản sao song song của vector v tới ngọn u để khép kín hình bình hành trong không gian 3D.",
              "formulaNote": "Tịnh tiến v → điểm ngọn u"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Vector tổng w = u + v là đường chéo chính xuất phát từ O, bảo toàn tính giao hoán u + v = v + u.",
              "formulaNote": "w = (3.1, 3.0, 1.6), |w| ≈ 4.60"
            }
          ]
        },
        {
          "id": "sim-vec-2",
          "topicId": "vectors",
          "scenarioKey": "vec-projection",
          "title": "Phép chiếu trực giao vector lên mặt phẳng 3D",
          "subtitle": "Phân tách vector thành phần song song và phần vuông góc với mặt phẳng đáy",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "v = proj_P(v) + v_⊥",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Đặt vector v = (2.6, 2.5, 1.6) phía trên mặt phẳng chiếu P (y = 0) với pháp tuyến n = (0, 1, 0).",
              "formulaNote": "v = (2.6, 2.5, 1.6), n = (0, 1, 0)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Hạ đường vuông góc từ đầu mút vector v xuống mặt phẳng P, tách thành phần pháp tuyến v_⊥.",
              "formulaNote": "v_⊥ = ((v · n) / |n|²) · n"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Hình chiếu proj_P(v) = (2.6, 0, 1.6) là xấp xỉ gần nhất với v nằm trong mặt phẳng P, vuông góc với sai số v_⊥.",
              "formulaNote": "proj_P(v) · v_⊥ = 0"
            }
          ]
        },
        {
          "id": "sim-mat-1",
          "topicId": "matrices",
          "scenarioKey": "mat-transform",
          "title": "Nhân ma trận 3x3 làm xoay và co giãn lưới không gian",
          "subtitle": "Theo dõi hệ trục cơ sở và lưới tọa độ biến đổi tuyến tính dưới tác động của A",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "T(x) = A · x",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Không gian ban đầu ở trạng thái ma trận đơn vị I₃ với ba vector cơ sở trực chuẩn e₁, e₂, e₃.",
              "formulaNote": "I₃ = diag(1, 1, 1)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Áp dụng phép xoay quanh trục Y kết hợp co giãn không đều trên trục X và Z, kéo toàn bộ lưới tuyến tính.",
              "formulaNote": "A = R_y(38°) · diag(1.4, 1.15, 0.8)"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Mọi đường thẳng song song vẫn giữ song song và cách đều nhau; gốc tọa độ O luôn bất động.",
              "formulaNote": "Các cột của A là ảnh của e₁, e₂, e₃"
            }
          ]
        },
        {
          "id": "sim-mat-2",
          "topicId": "matrices",
          "scenarioKey": "mat-transpose",
          "title": "Chuyển vị và hoán đổi trục cơ sở",
          "subtitle": "So sánh cấu trúc đối xứng qua đường chéo chính khi đổi hàng thành cột A^T",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "(Aᵀ)ᵢⱼ = Aⱼᵢ",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Hiển thị khung không gian bị kéo lệch bởi ma trận A có thành phần ngoài đường chéo không đối xứng.",
              "formulaNote": "A = [[1, 0.9, 0], [0, 1, 0], [0, 0, 1]]"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Lật ma trận qua đường chéo chính: hướng kéo trượt dọc trục X chuyển sang hướng trượt dọc trục Y.",
              "formulaNote": "A → Aᵀ (đổi hàng ↔ cột)"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Định thức và vết ma trận không đổi: det(Aᵀ) = det(A), tr(Aᵀ) = tr(A); với ma trận trực giao thì Aᵀ = A⁻¹.",
              "formulaNote": "det(Aᵀ) = det(A) = 1"
            }
          ]
        },
        {
          "id": "sim-det-1",
          "topicId": "determinants",
          "scenarioKey": "det-volume",
          "title": "Biến đổi khối lập phương đơn vị thành hình hộp det(A)",
          "subtitle": "Định thức đo chính xác hệ số phóng đại thể tích của khối lập phương đơn vị",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "V_mới = |det(A)| · V_đơn_vị",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Khối lập phương đơn vị dựng từ ba vector cơ sở e₁, e₂, e₃ có thể tích ban đầu V = 1.",
              "formulaNote": "V₀ = det(I₃) = 1.00"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Ba cạnh khối hộp kéo dài và nghiêng theo các cột của ma trận A, làm thể tích tăng dần liên tục.",
              "formulaNote": "A kéo giãn trục X×1.5, Y×1.3, Z×1.2 + trượt"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Thể tích hình hộp đạt V = |det(A)| = 2.34; định thức dương chứng tỏ hướng tam diện thuận được bảo toàn.",
              "formulaNote": "det(A) = +2.34 > 0 (Khả nghịch)"
            }
          ]
        },
        {
          "id": "sim-det-2",
          "topicId": "determinants",
          "scenarioKey": "det-singular",
          "title": "Nhận diện suy biến khi det(A) = 0 (xẹp mặt phẳng)",
          "subtitle": "Khi các cột phụ thuộc tuyến tính, khối hộp 3D bị ép phẳng với thể tích bằng 0",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "det(A) = 0 ⇔ rank(A) < 3",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Bắt đầu với khối lập phương đơn vị đầy đủ 3 chiều, các vector cột còn độc lập tuyến tính.",
              "formulaNote": "rank(I₃) = 3, V = 1.00"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Vector cột thứ ba tiến dần về tổ hợp tuyến tính của hai cột đầu, ép khối hộp mỏng dần lại.",
              "formulaNote": "c₃ → 0.6·c₁ + 0.5·c₂"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Toàn bộ không gian 3D xẹp xuống một mặt phẳng 2D có thể tích 0 — không thể đảo ngược nên A không khả nghịch.",
              "formulaNote": "det(A) = 0, rank(A) = 2 (Suy biến)"
            }
          ]
        },
        {
          "id": "sim-sys-1",
          "topicId": "linear-systems",
          "scenarioKey": "sys-unique",
          "title": "Giao điểm 3 mặt phẳng biểu diễn nghiệm duy nhất",
          "subtitle": "Ba phương trình độc lập cắt nhau chính xác tại một điểm nghiệm duy nhất P*",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "Ax = b ⇔ x* = A⁻¹b",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Dựng ba mặt phẳng tương ứng với ba phương trình tuyến tính x + y + z = 2, x - y + 0.5z = 0.5, 0.5x + y - z = 0.",
              "formulaNote": "Ba mặt phẳng Π₁, Π₂, Π₃ trong R³"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Mặt phẳng Π₁ và Π₂ cắt nhau tạo thành đường giao tuyến; mặt phẳng Π₃ tiến vào cắt ngang đường thẳng đó.",
              "formulaNote": "Π₁ ∩ Π₂ = đường thẳng d"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Tâm sáng vàng định vị điểm nghiệm duy nhất x* nơi cả ba mặt phẳng đồng quy (rank(A) = 3).",
              "formulaNote": "Nghiệm duy nhất P* ∈ Π₁ ∩ Π₂ ∩ Π₃"
            }
          ]
        },
        {
          "id": "sim-sys-2",
          "topicId": "linear-systems",
          "scenarioKey": "sys-infinite",
          "title": "Chùm mặt phẳng cắt theo đường thẳng (vô số nghiệm)",
          "subtitle": "Khi một phương trình là tổ hợp của hai phương trình kia, tập nghiệm là cả một đường thẳng",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "x = x₀ + t · v_d (t ∈ R)",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Hiển thị hai mặt phẳng độc lập Π₁ và Π₂ giao nhau theo một đường thẳng trục chung.",
              "formulaNote": "rank(A) = 2 < 3 (1 biến tự do)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Mặt phẳng thứ ba Π₃ xoay đúng vào trục giao tuyến vì phương trình thứ ba là tổ hợp tuyến tính của hai phương trình đầu.",
              "formulaNote": "Π₃ = α·Π₁ + β·Π₂"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Mọi điểm chạy dọc đường thẳng phát sáng màu hổ phách đều thỏa mãn cả hệ — hệ có vô số nghiệm phụ thuộc 1 tham số t.",
              "formulaNote": "Tập nghiệm = đường thẳng 1 chiều"
            }
          ]
        },
        {
          "id": "sim-sub-1",
          "topicId": "subspaces",
          "scenarioKey": "sub-span",
          "title": "Dựng span(u, v) thành mặt phẳng động",
          "subtitle": "Quét mọi tổ hợp tuyến tính αu + βv để thấy không gian con 2 chiều đi qua gốc O",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "span(u, v) = { αu + βv | α, β ∈ R }",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Hai vector độc lập u và v không cùng phương tạo thành khung sinh ban đầu đi qua gốc tọa độ O.",
              "formulaNote": "u = (2.2, 0.7, 0.4), v = (0.4, 1.3, 2.0)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Biến thiên hệ số α, β liên tục tạo ra lưới điểm dày đặc lan rộng trên mặt phẳng chứa u và v.",
              "formulaNote": "w(t) = α(t)·u + β(t)·v"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Tập hợp toàn bộ tổ hợp tuyến tính tạo thành không gian con W có số chiều dim(W) = 2 với cơ sở {u, v}.",
              "formulaNote": "dim(span(u, v)) = 2"
            }
          ]
        },
        {
          "id": "sim-sub-2",
          "topicId": "subspaces",
          "scenarioKey": "sub-gram-schmidt",
          "title": "Phép trực giao hóa Gram-Schmidt cho bộ 3 vector",
          "subtitle": "Biến bộ cơ sở xiên lệch thành bộ cơ sở trực chuẩn vuông góc từng đôi một",
          "difficulty": "Nâng cao",
          "duration": 12,
          "formula": "u₂ = v₂ - proj_{u₁}(v₂), eᵢ = uᵢ / |uᵢ|",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Bộ ba vector xiên v₁, v₂, v₃ độc lập tuyến tính nhưng các góc giữa chúng đều nhọn, chưa vuông góc.",
              "formulaNote": "Bộ cơ sở ban đầu {v₁, v₂, v₃}"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Giữ nguyên hướng v₁, trừ dần hình chiếu của v₂ lên v₁ và của v₃ lên mặt phẳng span(u₁, u₂).",
              "formulaNote": "Trừ hình chiếu từng bước"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Thu được bộ ba vector trực chuẩn e₁, e₂, e₃ đôi một vuông góc 90° và có độ dài chuẩn bằng 1.",
              "formulaNote": "eᵢ · eⱼ = δᵢⱼ (Cơ sở trực chuẩn)"
            }
          ]
        },
        {
          "id": "sim-map-1",
          "topicId": "linear-maps",
          "scenarioKey": "map-ellipsoid",
          "title": "Biến đổi hình cầu đơn vị thành elipsoid qua ma trận A",
          "subtitle": "Trực quan hóa các giá trị kỳ dị kéo dãn mặt cầu đơn vị thành elipsoid 3D",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "E = { A·x | ||x|| = 1 }",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Bắt đầu với mặt cầu đơn vị S² bán kính R = 1 tâm tại gốc tọa độ, cùng ba bán trục vuông góc.",
              "formulaNote": "||x||² = x² + y² + z² = 1"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Ánh xạ tuyến tính T(x) = Ax kéo giãn hình cầu mạnh theo trục chính và nén nhẹ theo trục phụ, đồng thời xoay nghiêng.",
              "formulaNote": "σ₁ = 1.85, σ₂ = 1.15, σ₃ = 0.65"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Ảnh của mặt cầu đơn vị luôn là một elipsoid có độ dài các bán trục chính bằng các giá trị kỳ dị của ma trận A.",
              "formulaNote": "Im(S²) = Elipsoid phân rã SVD"
            }
          ]
        },
        {
          "id": "sim-map-2",
          "topicId": "linear-maps",
          "scenarioKey": "map-reflection",
          "title": "Phản xạ qua mặt phẳng gương trong R3",
          "subtitle": "Phép biến đổi trực giao đảo hướng bảo toàn khoảng cách và góc qua mặt phẳng gương",
          "difficulty": "Cơ bản",
          "duration": 12,
          "formula": "H(v) = v - 2 · ((v · n) / |n|²) · n",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Đặt vector vật thể v phía trước mặt phẳng gương đối xứng qua gốc tọa độ với pháp tuyến đơn vị n.",
              "formulaNote": "Ma trận Householder H = I - 2nnᵀ"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Thành phần vuông góc với gương đảo dấu xuyên qua mặt gương trong khi thành phần nằm trên gương giữ nguyên.",
              "formulaNote": "v_⊥ → -v_⊥, v_∥ → v_∥"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Ảnh phản xạ bảo toàn hoàn toàn độ dài |H(v)| = |v|, có định thức det(H) = -1 và tính tự nghịch đảo H² = I.",
              "formulaNote": "det(H) = -1, H⁻¹ = H"
            }
          ]
        },
        {
          "id": "sim-eig-1",
          "topicId": "eigenvalues",
          "scenarioKey": "eig-invariant",
          "title": "Cô lập trục vector riêng giữ nguyên phương khi nhân A",
          "subtitle": "Trong khi các vector thường bị xoay lệch, vector riêng chỉ co giãn đúng dọc trục của nó",
          "difficulty": "Trung bình",
          "duration": 12,
          "formula": "A · v = λ · v",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Đặt song song một vector riêng v_eig trên trục bất biến và một vector thường w lệch khỏi trục riêng.",
              "formulaNote": "v_eig = (1, 1, 0), λ = 2.0"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Khi nhân ma trận A, vector thường w bị bẻ lệch hướng rõ rệt còn v_eig trượt thẳng trên chính đường thẳng của nó.",
              "formulaNote": "A·w đổi phương | A·v_eig ∥ v_eig"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Độ dài v_eig tăng đúng gấp λ = 2 lần mà không lệch góc nào (góc lệch 0°), khẳng định phương bất biến của ma trận.",
              "formulaNote": "∠ (v_eig, A·v_eig) = 0°"
            }
          ]
        },
        {
          "id": "sim-eig-2",
          "topicId": "eigenvalues",
          "scenarioKey": "eig-power",
          "title": "Quỹ đạo hội tụ lũy thừa ma trận theo trị riêng trội",
          "subtitle": "Nhân lặp A^k x kéo mọi vector khởi đầu xoay dần và hội tụ về hướng trị riêng lớn nhất",
          "difficulty": "Nâng cao",
          "duration": 12,
          "formula": "lim (A^k x / ||A^k x||) = v_max",
          "phases": [
            {
              "name": "Pha 1: Thiết lập đầu vào",
              "start": 0,
              "end": 0.33,
              "subtitle": "Khởi tạo vector thử x₀ ở hướng bất kỳ xa trục trị riêng trội λ₁ = 2.4 (so với λ₂ = 0.8).",
              "formulaNote": "x₀ = c₁v₁ + c₂v₂ (c₁ ≠ 0)"
            },
            {
              "name": "Pha 2: Biến đổi & Phát sinh",
              "start": 0.33,
              "end": 0.68,
              "subtitle": "Qua từng bước lặp nhân A và chuẩn hóa, thành phần theo λ₁ tăng áp đảo khiến quỹ đạo uốn sát về trục bất biến.",
              "formulaNote": "x_k = A·x_{k-1} / ||A·x_{k-1}||"
            },
            {
              "name": "Pha 3: Kết luận & Bất biến",
              "start": 0.68,
              "end": 1,
              "subtitle": "Dãy vector hội tụ chặt vào trục vector riêng trội v₁ — nguyên lý cốt lõi của thuật toán PageRank và phân tích phổ.",
              "formulaNote": "Tỉ số (λ₂/λ₁)^k → 0 khi k tăng"
            }
          ]
        }
      ],
      "lessonPlans": [
        {
          "id": "demo-plan-route",
          "topicId": "vectors",
          "week": 2,
          "grade": "Lớp K26A",
          "lessonsPerWeek": 2,
          "title": "Bản đồ kho báu bằng vector",
          "session1Title": "Tiết 1: Đọc bản đồ dịch chuyển",
          "session1Content": "Dự đoán điểm đến sau hai bước dịch chuyển rồi kiểm tra trên lưới 3D.",
          "session2Title": "Tiết 2: Đổi thứ tự các bước",
          "session2Content": "Thử hai lộ trình, so sánh điểm đến và giải thích vì sao chúng trùng nhau.",
          "teacherName": "SV2"
        },
        {
          "id": "demo-plan-grid",
          "topicId": "matrices",
          "week": 4,
          "grade": "Lớp K26B",
          "lessonsPerWeek": 2,
          "title": "Xưởng thiết kế lưới biến hình",
          "session1Title": "Tiết 1: Kéo giãn một lưới vuông",
          "session1Content": "Chọn hai hệ số và phác họa hình chữ nhật thu được.",
          "session2Title": "Tiết 2: Đảo thứ tự biến đổi",
          "session2Content": "So sánh phép xoay trước và sau phép co giãn.",
          "teacherName": "SV2"
        }
      ],
      "practiceSubmissions": [
        {
          "id": "demo-sub-projection",
          "studentId": "demo-student",
          "studentName": "SV1",
          "grade": "Lớp K26A",
          "topicId": "vectors",
          "topicName": "Vector & Không gian Rn",
          "simulationTitle": "Phép chiếu trực giao vector lên mặt phẳng 3D",
          "durationSeconds": 287,
          "checklistDone": 4,
          "checklistTotal": 4,
          "score": 9.7,
          "teacherScore": 9.3,
          "teacherNote": "Kiểm tra lại dấu của thành phần theo trục y.",
          "mode": "Bảng nhập ma trận",
          "date": "2026-12-16"
        },
        {
          "id": "demo-sub-intersection",
          "studentId": "demo-student",
          "studentName": "SV1",
          "grade": "Lớp K26A",
          "topicId": "linear-systems",
          "topicName": "Hệ phương trình tuyến tính",
          "simulationTitle": "Giao điểm 3 mặt phẳng biểu diễn nghiệm duy nhất",
          "durationSeconds": 346,
          "checklistDone": 3,
          "checklistTotal": 4,
          "score": 7.6,
          "teacherScore": null,
          "teacherNote": "",
          "mode": "Webcam soi vở ghi",
          "date": "2026-12-14"
        },
        {
          "id": "demo-sub-span",
          "studentId": "demo-student-2",
          "studentName": "SV4",
          "grade": "Lớp K26A",
          "topicId": "subspaces",
          "topicName": "Không gian con, Cơ sở & Số chiều",
          "simulationTitle": "Dựng span(u, v) thành mặt phẳng động",
          "durationSeconds": 263,
          "checklistDone": 4,
          "checklistTotal": 4,
          "score": 8.9,
          "teacherScore": 8.7,
          "teacherNote": "Thử thêm một tổ hợp có cả hai hệ số âm.",
          "mode": "Bảng nhập ma trận",
          "date": "2026-12-12"
        },
        {
          "id": "demo-sub-mirror",
          "studentId": "demo-student-3",
          "studentName": "SV5",
          "grade": "Lớp K26B",
          "topicId": "linear-maps",
          "topicName": "Ánh xạ tuyến tính",
          "simulationTitle": "Phản xạ qua mặt phẳng gương trong R3",
          "durationSeconds": 381,
          "checklistDone": 2,
          "checklistTotal": 4,
          "score": 6.4,
          "teacherScore": null,
          "teacherNote": "",
          "mode": "Webcam soi vở ghi",
          "date": "2026-12-11"
        }
      ],
      "tournaments": [
        {
          "id": "demo-tour-planes",
          "title": "Săn giao điểm 3D",
          "topicId": "linear-systems",
          "grade": "Lớp K26A",
          "startDate": "2027-01-11",
          "endDate": "2027-01-15",
          "status": "Đang mở đăng ký",
          "participants": 12,
          "description": "Dự đoán tập nghiệm của ba mặt phẳng trước khi chạy mô phỏng."
        },
        {
          "id": "demo-tour-mirror",
          "title": "Đường đua qua gương",
          "topicId": "linear-maps",
          "grade": "Lớp K26B",
          "startDate": "2027-02-02",
          "endDate": "2027-02-06",
          "status": "Sắp diễn ra",
          "participants": 0,
          "description": "Tìm ảnh của các điểm đánh dấu qua hai mặt phẳng gương."
        }
      ],
      "notifications": [
        {
          "id": "demo-notice-welcome",
          "title": "Bắt đầu buổi lab mẫu",
          "message": "Thử mô phỏng phép chiếu, rồi làm đề ngắn trong mục Kiểm tra.",
          "targetRole": "all",
          "date": "2026-12-17",
          "read": false
        },
        {
          "id": "demo-notice-feedback",
          "title": "Đã có nhận xét về phép chiếu",
          "message": "Mở Tiến độ học tập để đọc góp ý về thành phần theo trục y.",
          "targetRole": "student",
          "date": "2026-12-16",
          "read": true
        },
        {
          "id": "demo-notice-review",
          "title": "Bài giao điểm chờ chấm",
          "message": "Một bài xác định giao điểm ba mặt phẳng đang chờ nhận xét.",
          "targetRole": "teacher",
          "date": "2026-12-14",
          "read": false
        }
      ],
      "exams": [
        {
          "id": "demo-exam-projection",
          "title": "Thử nhanh: Hai thành phần của vector",
          "level": "Cơ bản",
          "chapter": "Chương 01",
          "topicId": "vectors",
          "minutes": 5,
          "questions": [
            {
              "q": "Hình chiếu vuông góc của (3, −2, 4) lên mặt phẳng y = 0 là gì?",
              "opts": [
                "(0, −2, 0)",
                "(3, 0, 4)",
                "(3, −2, 0)",
                "(0, 0, 4)"
              ],
              "ans": 1,
              "exp": "Giữ nguyên x và z, còn tọa độ y trở thành 0."
            },
            {
              "q": "Vector nào song song với pháp tuyến của mặt phẳng y = 0?",
              "opts": [
                "(1, 0, 0)",
                "(0, 0, 1)",
                "(0, −2, 0)",
                "(1, 0, 1)"
              ],
              "ans": 2,
              "exp": "Pháp tuyến song song với trục y."
            }
          ]
        }
      ],
      "forumPosts": [
        {
          "id": "demo-forum-mirror",
          "topicId": "linear-maps",
          "title": "Điểm trên mặt gương đi đâu?",
          "body": "Nếu một điểm nằm ngay trên mặt phẳng gương, mình có cần đổi dấu tọa độ nào không?",
          "authorId": "demo-student",
          "authorName": "SV1",
          "authorRole": "student",
          "createdAt": "2026-12-13",
          "reported": false,
          "replies": [
            {
              "id": "demo-reply-mirror",
              "authorId": "demo-teacher",
              "authorName": "SV2",
              "authorRole": "teacher",
              "body": "Không. Thành phần theo pháp tuyến bằng 0 nên điểm vẫn ở đúng chỗ cũ.",
              "createdAt": "2026-12-14"
            }
          ]
        },
        {
          "id": "demo-forum-review",
          "topicId": "vectors",
          "title": "Bài mẫu đang chờ kiểm duyệt",
          "body": "Bài thử để minh họa trạng thái báo cáo trong diễn đàn.",
          "authorId": "demo-student-2",
          "authorName": "SV4",
          "authorRole": "student",
          "createdAt": "2026-12-15",
          "reported": true,
          "replies": []
        }
      ],
      "systemFlags": {
        "examsEnabled": true,
        "musicEnabled": false
      }
    };
  }

  function sanitizeUser(user) {
    if (!user || typeof user !== "object") return user;
    const copy = Object.assign({}, user);
    delete copy.password;
    return copy;
  }

  function ensureIds(list, prefix) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) { return item && typeof item === "object"; }).map(function (item, idx) {
      if (!item.id) {
        return Object.assign({ id: prefix + "-" + (idx + 1) + "-" + Date.now() }, item);
      }
      return item;
    });
  }

  function migrateDemoLabels(db, seed) {
    const labels = new Map(seed.users.map(user => [user.id, user.name]));
    const previous = new Map();
    db.users.forEach(user => {
      if (!labels.has(user.id)) return;
      const label = labels.get(user.id);
      if (user.name !== label) previous.set(user.name, label);
      user.name = label;
      user.avatar = label;
    });
    const currentLabels = new Map([
      ['Lớp Demo-K26A', 'Lớp K26A'], ['Lớp Demo-K26B', 'Lớp K26B'],
      ['Bộ môn Toán Ứng dụng (Demo)', 'Bộ môn Toán Ứng dụng'], ['Quản trị Hệ thống (Demo)', 'Quản trị Hệ thống']
    ]);
    for (const collection of [db.users, db.lessonPlans, db.practiceSubmissions, db.tournaments]) {
      collection.forEach(entry => {
        if (currentLabels.has(entry.grade)) entry.grade = currentLabels.get(entry.grade);
      });
    }
    db.users.forEach(user => {
      if (user.bio === 'Hồ sơ mẫu được tạo trong chế độ Demo VectorSpace.') user.bio = 'Hồ sơ mẫu được tạo trong VectorSpace.';
    });
    db.lessonPlans.forEach(plan => { plan.teacherName = previous.get(plan.teacherName) || plan.teacherName; });
    if (previous.size) db.notifications.forEach(notification => {
      for (const field of ["title", "message"]) {
        if (typeof notification[field] !== "string") continue;
        for (const [name, label] of previous) {
          if (name) notification[field] = notification[field].replaceAll(name, label);
        }
      }
    });
    db.practiceSubmissions.forEach(entry => { entry.studentName = labels.get(entry.studentId) || entry.studentName; });
    db.forumPosts.forEach(post => {
      post.authorName = labels.get(post.authorId) || post.authorName;
      if (Array.isArray(post.replies)) post.replies.forEach(reply => { reply.authorName = labels.get(reply.authorId) || reply.authorName; });
    });
  }

  function migrateDb(raw) {
    const seed = createFallbackSeed();
    if (!raw || typeof raw !== "object") {
      return seed;
    }
    const merged = Object.assign({}, seed, raw);
    merged.meta = Object.assign({}, seed.meta, raw.meta || {});
    merged.users = ensureIds(Array.isArray(raw.users) && raw.users.length ? raw.users : seed.users, "u").map(sanitizeUser);
    const rawTopics = ensureIds(Array.isArray(raw.topics) && raw.topics.length ? raw.topics : seed.topics, "topic");
    merged.topics = rawTopics.map(function (t, idx) {
      const base = seed.topics.find(function (st) { return st.id === t.id; }) || seed.topics[idx % seed.topics.length];
      return Object.assign({}, base, t, {
        theme: Object.assign({}, base.theme, t.theme || {}),
        labMap: Object.assign({}, base.labMap, t.labMap || {}),
        session1: Object.assign({}, base.session1, t.session1 || {}),
        session2: Object.assign({}, base.session2, t.session2 || {})
      });
    });
    merged.simulations = ensureIds(Array.isArray(raw.simulations) && raw.simulations.length ? raw.simulations : seed.simulations, "sim");
    merged.lessonPlans = ensureIds(Array.isArray(raw.lessonPlans) ? raw.lessonPlans : seed.lessonPlans, "lp");
    merged.practiceSubmissions = ensureIds(Array.isArray(raw.practiceSubmissions) ? raw.practiceSubmissions : seed.practiceSubmissions, "sub");
    merged.tournaments = ensureIds(Array.isArray(raw.tournaments) ? raw.tournaments : seed.tournaments, "tour");
    merged.notifications = ensureIds(Array.isArray(raw.notifications) ? raw.notifications : seed.notifications, "noti");
    merged.exams = ensureIds(Array.isArray(raw.exams) ? raw.exams : seed.exams, "exam");
    merged.forumPosts = ensureIds(Array.isArray(raw.forumPosts) ? raw.forumPosts : seed.forumPosts, "fp");
    merged.systemFlags = Object.assign({ examsEnabled: true, musicEnabled: false }, raw.systemFlags || {});
    migrateDemoLabels(merged, seed);
    return merged;
  }

  let memoryDb = null;
  let initPromise = null;

  function loadSync() {
    if (memoryDb) return memoryDb;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        memoryDb = migrateDb(JSON.parse(raw));
        return memoryDb;
      } catch (err) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    memoryDb = migrateDb(createFallbackSeed());
    saveDb(memoryDb);
    return memoryDb;
  }

  function saveDb(db) {
    memoryDb = migrateDb(db);
    if (memoryDb.meta) {
      memoryDb.meta.updatedAt = new Date().toISOString();
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb));
    return memoryDb;
  }

  function init() {
    if (initPromise) return initPromise;
    initPromise = (async function () {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        try {
          memoryDb = migrateDb(JSON.parse(existing));
          saveDb(memoryDb);
          return memoryDb;
        } catch (err) {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
      try {
        const response = await fetch(resolveDbUrl(), { cache: "no-store" });
        if (response.ok) {
          const json = await response.json();
          return saveDb(migrateDb(json));
        }
      } catch (err) {
      }
      return saveDb(migrateDb(createFallbackSeed()));
    })();
    return initPromise;
  }

  function importJsonText(text) {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.users) || !Array.isArray(parsed.topics)) {
        return { ok: false, error: "Tệp JSON không đúng cấu trúc VectorSpace (thiếu users hoặc topics)." };
      }
      saveDb(migrateDb(parsed));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: "Tệp JSON bị lỗi cú pháp, không thể khôi phục." };
    }
  }

  function exportSubmissionsCsv(list, filename) {
    const rows = [["Ngày", "Sinh viên", "Lớp học phần", "Chuyên đề", "Hình thức", "Điểm hệ thống", "Điểm giảng viên", "Nhận xét"]];
    (list || []).forEach(function (s) {
      rows.push([
        s.date || "",
        s.studentName || "",
        s.grade || "",
        s.topicName || "",
        s.mode || "",
        s.score != null ? s.score : "",
        s.teacherScore != null ? s.teacherScore : "",
        s.teacherNote || ""
      ]);
    });
    const csv = "\uFEFF" + rows.map(function (r) {
      return r.map(function (cell) {
        return "\"" + String(cell).replace(/"/g, "\"\"") + "\"";
      }).join(",");
    }).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || "bang-diem-vectorspace.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function resetToSeed() {
    if (initPromise) await initPromise;
    localStorage.removeItem(STORAGE_KEY);
    memoryDb = null;
    initPromise = null;
    return init();
  }

  function exportJson() {
    const data = JSON.stringify(loadSync(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "db.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function getDb() {
    return loadSync();
  }

  function getTopics() {
    return loadSync().topics || [];
  }

  function getLectures() {
    const db = loadSync();
    if (Array.isArray(db.lectures) && db.lectures.length) return db.lectures;
    return Array.isArray(window.DSTT_LECTURES) ? window.DSTT_LECTURES : [];
  }

  function getLectureById(id) {
    const list = getLectures();
    return list.find(function (l) { return l.id === id; }) || list[0] || null;
  }

  function getTopicById(id) {
    const topics = getTopics();
    return topics.find(function (t) { return t.id === id; }) || topics[0];
  }

  function saveTopic(topicData) {
    const db = loadSync();
    const idx = db.topics.findIndex(function (t) { return t.id === topicData.id; });
    if (idx >= 0) {
      db.topics[idx] = Object.assign({}, db.topics[idx], topicData);
    } else {
      db.topics.push(topicData);
    }
    saveDb(db);
    return topicData;
  }

  function deleteTopic(id) {
    const db = loadSync();
    db.topics = db.topics.filter(function (t) { return t.id !== id; });
    saveDb(db);
  }

  function getSimulations(topicId) {
    const list = loadSync().simulations || [];
    if (!topicId) return list;
    return list.filter(function (s) { return s.topicId === topicId; });
  }

  function getSimulationById(id) {
    const list = loadSync().simulations || [];
    return list.find(function (s) { return s.id === id; }) || list[0];
  }

  function saveSimulation(sim) {
    const db = loadSync();
    const idx = db.simulations.findIndex(function (s) { return s.id === sim.id; });
    if (idx >= 0) {
      db.simulations[idx] = Object.assign({}, db.simulations[idx], sim);
    } else {
      db.simulations.push(sim);
    }
    saveDb(db);
    return sim;
  }

  function deleteSimulation(id) {
    const db = loadSync();
    db.simulations = db.simulations.filter(function (s) { return s.id !== id; });
    saveDb(db);
  }

  function getUsers() {
    return loadSync().users || [];
  }

  function saveUser(user) {
    const db = loadSync();
    const validRoles = ["student", "teacher", "admin"];
    const safeRole = validRoles.indexOf(user && user.role) !== -1 ? user.role : "student";
    const safeUser = sanitizeUser(Object.assign({}, user, { role: safeRole }));
    const idx = db.users.findIndex(function (u) { return u.id === safeUser.id; });
    if (idx >= 0) {
      db.users[idx] = sanitizeUser(Object.assign({}, db.users[idx], safeUser));
    } else {
      db.users.push(safeUser);
    }
    saveDb(db);
    return safeUser;
  }

  function deleteUser(id) {
    const db = loadSync();
    db.users = db.users.filter(function (u) { return u.id !== id; });
    saveDb(db);
  }

  function getLessonPlans() {
    return loadSync().lessonPlans || [];
  }

  function saveLessonPlan(plan) {
    const db = loadSync();
    const idx = db.lessonPlans.findIndex(function (p) { return p.id === plan.id; });
    if (idx >= 0) {
      db.lessonPlans[idx] = Object.assign({}, db.lessonPlans[idx], plan);
    } else {
      db.lessonPlans.push(plan);
    }
    saveDb(db);
    return plan;
  }

  function deleteLessonPlan(id) {
    const db = loadSync();
    db.lessonPlans = db.lessonPlans.filter(function (p) { return p.id !== id; });
    saveDb(db);
  }

  function getSubmissions(studentId) {
    const list = loadSync().practiceSubmissions || [];
    if (!studentId) return list;
    return list.filter(function (item) { return item.studentId === studentId; });
  }

  function addSubmission(submission) {
    const db = loadSync();
    db.practiceSubmissions.unshift(submission);
    saveDb(db);
    return submission;
  }

  function gradeSubmission(id, teacherScore, teacherNote) {
    const db = loadSync();
    const item = db.practiceSubmissions.find(function (s) { return s.id === id; });
    if (item) {
      item.teacherScore = teacherScore;
      item.teacherNote = teacherNote;
      saveDb(db);
    }
    return item;
  }

  function getTournaments() {
    return loadSync().tournaments || [];
  }

  function saveTournament(item) {
    const db = loadSync();
    const idx = db.tournaments.findIndex(function (t) { return t.id === item.id; });
    if (idx >= 0) {
      db.tournaments[idx] = Object.assign({}, db.tournaments[idx], item);
    } else {
      db.tournaments.unshift(item);
    }
    saveDb(db);
    return item;
  }

  function deleteTournament(id) {
    const db = loadSync();
    db.tournaments = db.tournaments.filter(function (t) { return t.id !== id; });
    saveDb(db);
  }

  function getNotifications(role) {
    const list = loadSync().notifications || [];
    if (!role || role === "admin") return list;
    return list.filter(function (n) { return n.targetRole === "all" || n.targetRole === role; });
  }

  function addNotification(noti) {
    const db = loadSync();
    db.notifications.unshift(noti);
    saveDb(db);
    return noti;
  }

  function markNotificationRead(id) {
    const db = loadSync();
    const item = db.notifications.find(function (n) { return n.id === id; });
    if (item) {
      item.read = true;
      saveDb(db);
    }
  }

  function getExams() {
    const db = loadSync();
    return db.exams || [];
  }

  function saveExam(exam) {
    const db = loadSync();
    db.exams = db.exams || [];
    const idx = db.exams.findIndex(function (e) { return e.id === exam.id; });
    if (idx >= 0) {
      db.exams[idx] = Object.assign({}, db.exams[idx], exam);
    } else {
      db.exams.unshift(exam);
    }
    saveDb(db);
    return exam;
  }

  function deleteExam(id) {
    const db = loadSync();
    db.exams = (db.exams || []).filter(function (e) { return e.id !== id; });
    saveDb(db);
  }

  function getSystemFlags() {
    const db = loadSync();
    return Object.assign({ examsEnabled: true, musicEnabled: false }, db.systemFlags || {});
  }

  function saveSystemFlags(flags) {
    const db = loadSync();
    db.systemFlags = Object.assign(getSystemFlags(), flags);
    saveDb(db);
    return db.systemFlags;
  }

  function getForumPosts() {
    return loadSync().forumPosts || [];
  }

  function saveForumPost(post) {
    const db = loadSync();
    db.forumPosts = db.forumPosts || [];
    const idx = db.forumPosts.findIndex(function (p) { return p.id === post.id; });
    if (idx >= 0) {
      db.forumPosts[idx] = Object.assign({}, db.forumPosts[idx], post);
    } else {
      db.forumPosts.unshift(post);
    }
    saveDb(db);
    return post;
  }

  function deleteForumPost(id) {
    const db = loadSync();
    db.forumPosts = (db.forumPosts || []).filter(function (p) { return p.id !== id; });
    saveDb(db);
  }

  function addForumReply(postId, reply) {
    const db = loadSync();
    const post = (db.forumPosts || []).find(function (p) { return p.id === postId; });
    if (!post) return null;
    post.replies = post.replies || [];
    post.replies.push(reply);
    saveDb(db);
    return reply;
  }

  function reportForumPost(postId) {
    const db = loadSync();
    const post = (db.forumPosts || []).find(function (p) { return p.id === postId; });
    if (!post) return null;
    post.reported = true;
    saveDb(db);
    return post;
  }

  window.LinearAPI = {
    init: init,
    getDb: getDb,
    saveDb: saveDb,
    resetToSeed: resetToSeed,
    exportJson: exportJson,
    importJsonText: importJsonText,
    exportSubmissionsCsv: exportSubmissionsCsv,
    getTopics: getTopics,
    getTopicById: getTopicById,
    getLectures: getLectures,
    getLectureById: getLectureById,
    saveTopic: saveTopic,
    deleteTopic: deleteTopic,
    getSimulations: getSimulations,
    getSimulationById: getSimulationById,
    saveSimulation: saveSimulation,
    deleteSimulation: deleteSimulation,
    getUsers: getUsers,
    saveUser: saveUser,
    deleteUser: deleteUser,
    getLessonPlans: getLessonPlans,
    saveLessonPlan: saveLessonPlan,
    deleteLessonPlan: deleteLessonPlan,
    getSubmissions: getSubmissions,
    addSubmission: addSubmission,
    gradeSubmission: gradeSubmission,
    getTournaments: getTournaments,
    saveTournament: saveTournament,
    deleteTournament: deleteTournament,
    getExams: getExams,
    saveExam: saveExam,
    deleteExam: deleteExam,
    getSystemFlags: getSystemFlags,
    saveSystemFlags: saveSystemFlags,
    getForumPosts: getForumPosts,
    saveForumPost: saveForumPost,
    deleteForumPost: deleteForumPost,
    addForumReply: addForumReply,
    reportForumPost: reportForumPost,
    getNotifications: getNotifications,
    addNotification: addNotification,
    markNotificationRead: markNotificationRead
  };
})();
