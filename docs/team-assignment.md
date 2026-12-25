# Phân công công việc — Nhóm DPK (Team 02)

Đề tài: **BTL-02 — VectorSpace: Hệ thống hỗ trợ giảng dạy và học tập môn Đại số tuyến tính**
Cập nhật: 25/12/2026

## 1. Thành viên & vai trò

| Mã | Họ tên | MSSV | Vai trò phụ trách | Trách nhiệm chéo |
|---|---|---|---|---|
| SV1 | Vũ Thành Đạt (nhóm trưởng) | 2551271133 | Khách + Sinh viên | Một phần giao diện dùng chung, responsive |
| SV2 | Dương Đức Phong | 2551271198 | Giảng viên | JavaScript / dữ liệu / mock API; review PR |
| SV3 | Nguyễn Đăng Đức Khiêm | 2551271170 | Quản trị viên | Tích hợp bố cục, điều hướng, dashboard; nhất quán toàn dự án, phát hành |

## 2. Phân công theo màn hình

### SV1 — Khách + Sinh viên

| Màn hình | Tệp |
|---|---|
| Trang chủ | `index.html` |
| Trang khóa học | `pages/courses.html` |
| Gallery Vector | `pages/vector-visual.html` |
| Học bài | `pages/lesson-view.html` |
| Làm bài tập (luyện ma trận) | `pages/matrix-practice.html` |
| Làm đề kiểm tra | `pages/exam-taking.html` |
| Bảng điểm của tôi | `pages/my-progress.html` |
| Flashcard | `pages/flashcards.html` |

Bổ sung: `pages/review.html`, `pages/student-*.html`, các trang dùng chung (`login`, `register`, `forgot-password`, `profile`, `settings`, `notifications`, `403`, `404`), `css/*`, `js/main.js`, `js/modules/auth.js`, `visitor.js`, `visitor-learning.js`, `motion-player.js`, `subspace-visual.js`, `student.js`, `js/lectures-data.js`, `assets/*`.
Nhánh: `feature/sv1-khach-sinh-vien` (PR #2).

### SV2 — Giảng viên

| Màn hình | Tệp |
|---|---|
| Soạn bài giảng | `pages/lesson-editor.html` |
| Quản lý bài tập & đề | `pages/assignment-manager.html` |
| Chấm bài | `pages/grading.html` |
| Thống kê lớp học | `pages/class-stats.html` |

Bổ sung: `pages/teacher-*.html`, `js/modules/teacher.js`, `js/modules/course-workflows.js`; mock API `db.json` + `js/api.js`; review PR của nhóm.
Nhánh: `feature/sv2-mock-api` (PR #1), `feature/sv2-giang-vien` (PR #3).

### SV3 — Quản trị viên + tích hợp

| Màn hình | Tệp |
|---|---|
| Quản lý tài khoản | `pages/admin-users.html` |
| Quản lý khóa học | `pages/admin-courses.html` |
| Bảng điều khiển admin | `pages/admin-dashboard.html` |

Bổ sung: `pages/admin-sport-config.html`, `pages/admin-user-management.html`, `js/modules/admin.js`; rà soát bố cục – điều hướng dùng chung (`js/main.js`), cập nhật README + bảng kiểm kê và phát hành (`dev → main`).
Nhánh: `feature/sv3-quan-tri` (PR #4).

## 3. Lát cắt dọc bắt buộc (mỗi sinh viên)

**Bản mô phỏng → HTML → CSS → JavaScript → Dữ liệu → Responsive → Nhánh Git → Commit → PR → Video OBS giảng giải**

Mỗi thành viên tự hoàn thành ít nhất một luồng end-to-end và giảng giải được luồng đó:

| Thành viên | Luồng end-to-end |
|---|---|
| SV1 | Khách: Trang chủ → chọn chuyên đề → Gallery 3D; Sinh viên: làm đề kiểm tra → xem điểm ở Bảng tiến độ |
| SV2 | Giảng viên: Soạn bài giảng → giao bài → chấm bài → xem thống kê lớp |
| SV3 | Quản trị viên: duyệt tài khoản → quản lý khoá học → xem báo cáo tổng hợp |

## 4. Quy trình Git & commit

- **Nhánh:** `main` (phát hành) / `dev` (tích hợp) / `feature/...` (tính năng).
- **Quy trình:** task → branch → code → commit → push → PR → review → merge dev → test → merge main.
- **Commit (Conventional Commits):** `feat:`, `fix:`, `style:`, `refactor:`, `docs:` — không dùng commit “update / done / final / fix code”, không spam commit.
- **Nhánh đã dùng:**

| Nhánh | Nội dung | PR | Trạng thái |
|---|---|---|---|
| `feature/sv2-mock-api` | Mock API: `db.json` + `js/api.js` | #1 | Đã merge `dev` |
| `feature/sv1-khach-sinh-vien` | Giao diện dùng chung, Khách, Sinh viên | #2 | Đã merge `dev` |
| `feature/sv2-giang-vien` | Màn hình & luồng Giảng viên | #3 | Đã merge `dev` |
| `feature/sv3-quan-tri` | Quản trị viên + tích hợp, tài liệu phát hành | #4 | Đã merge `dev` |

Sau PR #4, SV3 rà soát bố cục – điều hướng dùng chung, cập nhật bảng kiểm kê (`docs/screen-list.md`) và merge `dev` vào `main` để phát hành.

## 5. Kế hoạch kiểm thử & nộp bài

- Kiểm thử liên kết nội bộ, responsive, đa trình duyệt (Chrome, Firefox, Edge, Safari).
- Quay video OBS giảng giải từng luồng (mỗi thành viên ≥ 3 phút tương tác), chứng minh “làm lại được”.
- Cập nhật README + bảng kiểm kê màn hình trước khi merge `dev` → `main`.
- Bảng công việc Trello đã nhập trên hệ thống lớp học; bản xem nhanh: `trello-board.html` (không đưa vào repo mã nguồn).
