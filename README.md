# VectorSpace — Phòng Lab Đại số Tuyến tính 3D

Hệ thống hỗ trợ giảng dạy và học tập môn **Đại số tuyến tính** (CSE122 — BTL-02), nhóm **DPK** (Team 02).

- **Demo trực tuyến:** https://vectorspace-3d-j8z5skfywac.qoder.website
- **Bảng kiểm kê màn hình:** [docs/screen-list.md](docs/screen-list.md)
- **Phân công nhóm:** [docs/team-assignment.md](docs/team-assignment.md)
- **Đề cương dự án:** [docs/project-proposal.md](docs/project-proposal.md)
- **Báo cáo sử dụng AI:** [docs/ai-usage-report.md](docs/ai-usage-report.md)

## Giới thiệu

VectorSpace biến 7 chuyên đề Đại số tuyến tính thành một phòng lab 3D tương tác. Mỗi chuyên đề được dạy theo cấu trúc **2 tiết / tuần**:

- **Tiết 1 — Phân tích & mô phỏng 3D:** xoay 360°, 3 góc máy nhanh, tua 3 pha biến đổi kèm vòng cung đo góc và phụ đề kỹ thuật.
- **Tiết 2 — Thực hành & chấm điểm:** thực hành biến đổi bằng bảng ma trận, bấm giờ, checklist từng bước và lưu điểm thang 10.

Hệ thống có 3 vai trò:

- **Khách:** xem trang chủ, danh mục 7 chuyên đề và gallery mô phỏng vector công khai.
- **Sinh viên:** học bài kèm mô phỏng, luyện tập ma trận, làm đề kiểm tra, xem tiến độ và ôn bằng flashcards.
- **Giảng viên:** soạn bài giảng, quản lý bài tập & đề, chấm bài, xem thống kê lớp học.
- **Quản trị viên:** quản lý tài khoản, khoá học và cấu hình, xem báo cáo tổng hợp.

## 7 chuyên đề

| # | Chuyên đề | Mã chuyên đề | Học kỳ |
|---|---|---|---|
| 1 | Vector & Không gian Rⁿ | `vectors` | HKI |
| 2 | Ma trận & Phép toán | `matrices` | HKI |
| 3 | Định thức & Thể tích | `determinants` | HKI |
| 4 | Hệ phương trình tuyến tính | `linear-systems` | HKI |
| 5 | Không gian con, Cơ sở & Số chiều | `subspaces` | HKII |
| 6 | Ánh xạ tuyến tính | `linear-maps` | HKII |
| 7 | Trị riêng, Vector riêng & Chéo hoá | `eigenvalues` | HKII |

Mỗi chuyên đề có 2 mô phỏng 3D (tổng cộng **14 mô phỏng**), bài giảng, câu hỏi luyện tập và đề kiểm tra.

## Công nghệ

- **HTML5** ngữ nghĩa, **CSS3** thuần (`css/style.css`, `css/responsive.css`, `css/visitor-learning.css`).
- **JavaScript** thuần (không cần bước build), **Three.js r128** (CDN cdnjs) cho mô phỏng 3D.
- **Mock API:** `db.json` + `js/api.js` — đọc dữ liệu vào `localStorage` (khoá `vectorspace_public_demo_db_v1`), có bản dự phòng ngoại tuyến khi không tải được `db.json`.
- Dữ liệu thực hành của luồng giảng viên (bài giảng, câu hỏi, bài tập, bài nộp) lưu trong `localStorage` (khoá `vectorspace_public_demo_workflows_v1`).

## Cấu trúc thư mục

```text
project-root/
├── README.md
├── docs/
│   ├── project-proposal.md     # đề cương dự án
│   ├── screen-list.md          # bảng kiểm kê màn hình bắt buộc
│   ├── team-assignment.md      # phân công công việc
│   └── ai-usage-report.md      # báo cáo sử dụng AI
├── design/
│   ├── figma-link.txt          # liên kết bản mô phỏng thiết kế
│   └── mockups/                # danh mục mockup từng màn hình
├── pages/                      # các màn hình (mỗi màn hình một tệp HTML)
├── assets/                     # ảnh minh hoạ, biểu tượng SVG và đề tự luyện PDF
├── css/                        # style.css, responsive.css, visitor-learning.css
├── js/
│   ├── api.js                  # mock API đọc db.json
│   ├── main.js                 # khung dùng chung: header, footer, điều hướng, tiện ích
│   ├── lectures-data.js        # học liệu bài giảng mẫu
│   └── modules/                # auth, visitor, student, teacher, admin, ...
├── db.json                     # dữ liệu mẫu (mock API)
└── index.html                  # trang chủ (Khách)
```

## Chạy thử trên máy

Khuyến nghị cách 1:

1. Chạy máy chủ tĩnh tại thư mục gốc dự án rồi mở trình duyệt:

   ```bash
   python -m http.server 4173
   # mở http://127.0.0.1:4173/
   ```

   (hoặc dùng tiện ích Live Server trong VS Code).

2. Mở trực tiếp `index.html`. Khi chạy bằng `file://`, trình duyệt chặn đọc `db.json` nên trang tự dùng bộ dữ liệu dự phòng có sẵn trong `js/api.js`.

**Tài khoản demo:** vào `pages/login.html`, bấm **Sinh viên / Giảng viên / Quản trị viên** để đăng nhập nhanh (dữ liệu mẫu, không gửi lên máy chủ), hoặc vào chế độ khách từ trang chủ.

## Phân công & quy trình làm việc

| Thành viên | Vai trò phụ trách | Trách nhiệm chéo |
|---|---|---|
| **SV1 — Vũ Thành Đạt** (nhóm trưởng) | Khách + Sinh viên | Một phần giao diện dùng chung, responsive |
| **SV2 — Dương Đức Phong** | Giảng viên | JavaScript / dữ liệu / mock API; review PR |
| **SV3 — Nguyễn Đăng Đức Khiêm** | Quản trị viên | Tích hợp bố cục, điều hướng, dashboard; nhất quán toàn dự án, phát hành |

- Nhánh: `main` (phát hành) / `dev` (tích hợp) / `feature/...` (tính năng).
- Quy trình: `task → branch → code → commit → push → PR → review → merge dev → test → merge main`.
- Commit theo Conventional Commits: `feat:`, `fix:`, `style:`, `refactor:`, `docs:`.
- Chi tiết phân công: [docs/team-assignment.md](docs/team-assignment.md).
- Lịch sử nhánh & phát hành:

| Nhánh | Nội dung | PR → `dev` | Người thực hiện |
|---|---|---|---|
| `feature/sv2-mock-api` | Mock API: `db.json` + `js/api.js` | #1 | SV2 Dương Đức Phong |
| `feature/sv1-khach-sinh-vien` | Giao diện dùng chung, Khách, Sinh viên | #2 | SV1 Vũ Thành Đạt |
| `feature/sv2-giang-vien` | Màn hình & luồng Giảng viên | #3 | SV2 Dương Đức Phong |
| `feature/sv3-quan-tri` | Quản trị viên + tích hợp, tài liệu phát hành | #4 | SV3 Nguyễn Đăng Đức Khiêm |

- Phát hành: `dev` được merge vào `main` sau khi rà soát toàn bộ màn hình (bảng kiểm kê 15/15 + 8/8 dùng chung), kiểm tra liên kết nội bộ và responsive.

## Kiểm thử

- Đã kiểm tra toàn bộ tham chiếu nội bộ trong 52 tệp HTML/JS (liên kết trang, CSS, JS, ảnh, PDF): 332 tham chiếu, 0 tham chiếu hỏng.
- Giao diện responsive với các breakpoint 1180px / 820px / 560px trong `css/responsive.css` (và các breakpoint bổ sung trong `css/style.css`).
- Kiểm thử đa trình duyệt (Chrome, Firefox, Edge, Safari): _cập nhật kết quả trước khi nộp_.
- Video OBS giảng giải của từng thành viên: _cập nhật liên kết trước khi nộp_.

## Giấy phép

Đồ án học phần CSE122 — Nhóm DPK (Team 02).
