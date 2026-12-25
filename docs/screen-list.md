# Bảng kiểm kê màn hình bắt buộc — VectorSpace (BTL-02)

> Nhóm DPK (Team 02) · Cập nhật: 25/12/2026 · Trạng thái: 15/15 màn hình vai trò và 8/8 màn hình dùng chung đã hoàn thành, đã merge vào `dev`.
> Ký hiệu CRUD: **C** = Create, **R** = Read, **U** = Update, **D** = Delete.

## 1. Màn hình theo vai trò

| Vai trò | Mục tiêu | Nhiệm vụ | Màn hình | Tệp | CRUD/Trạng thái | Người phụ trách | Trạng thái |
|---|---|---|---|---|---|---|---|
| Khách | Giới thiệu khóa | Xem bài giảng & minh họa vector công khai | Trang chủ | `index.html` | R | SV1 | Hoàn thành |
| Khách | Biết thông tin khóa & đăng ký | Xem danh sách khóa | Trang khóa học | `pages/courses.html` | R/C | SV1 | Hoàn thành |
| Khách | Xem học liệu mẫu | Duyệt minh họa không gian vector | Gallery Vector | `pages/vector-visual.html` | R | SV1 | Hoàn thành |
| Sinh viên | Học bài trực quan | Xem bài giảng kèm mô phỏng vector | Học bài | `pages/lesson-view.html` | R | SV1 | Hoàn thành |
| Sinh viên | Luyện tập ma trận | Làm bài tập có lời giải từng bước | Làm bài tập | `pages/matrix-practice.html` | R/C/U | SV1 | Hoàn thành |
| Sinh viên | Kiểm tra kiến thức | Làm đề kiểm tra | Làm đề kiểm tra | `pages/exam-taking.html` | R/C | SV1 | Hoàn thành |
| Sinh viên | Theo dõi tiến độ | Xem điểm, lịch sử, tiến độ | Bảng điểm của tôi | `pages/my-progress.html` | R | SV1 | Hoàn thành |
| Sinh viên | Ôn tập nhanh | Ôn với flashcards khái niệm | Flashcard | `pages/flashcards.html` | R | SV1 | Hoàn thành |
| Giảng viên | Dựng học liệu | Soạn bài giảng có mô phỏng | Soạn bài giảng | `pages/lesson-editor.html` | C/R/U/D | SV2 | Hoàn thành |
| Giảng viên | Giao bài/đề | Quản lý bài tập, đề | Quản lý bài tập & đề | `pages/assignment-manager.html` | C/R/U/D | SV2 | Hoàn thành |
| Giảng viên | Chấm & phản hồi | Chấm bài, nhận xét | Chấm bài | `pages/grading.html` | R/U | SV2 | Hoàn thành |
| Giảng viên | Xem thống kê lớp | Xem biểu đồ điểm, độ khó câu hỏi | Thống kê lớp học | `pages/class-stats.html` | R | SV2 | Hoàn thành |
| Quản trị viên | Quản lý tài khoản | Duyệt/hủy tài khoản | Quản lý tài khoản | `pages/admin-users.html` | C/R/U/D | SV3 | Hoàn thành |
| Quản trị viên | Quản lý khóa/chương | Tạo khóa, sắp xếp chương | Quản lý khóa học | `pages/admin-courses.html` | C/R/U/D | SV3 | Hoàn thành |
| Quản trị viên | Cấu hình & báo cáo | Cấu hình, xem báo cáo tổng | Bảng điều khiển admin | `pages/admin-dashboard.html` | R/U | SV3 | Hoàn thành |

## 2. Màn hình dùng chung

| Màn hình | Tệp | Vai trò sử dụng | Người phụ trách | Trạng thái |
|---|---|---|---|---|
| Đăng nhập | `pages/login.html` | Cả 3 vai trò | SV1 | Hoàn thành |
| Đăng ký | `pages/register.html` | Khách | SV1 | Hoàn thành |
| Quên mật khẩu | `pages/forgot-password.html` | Khách | SV1 | Hoàn thành |
| Hồ sơ cá nhân | `pages/profile.html` | Đã đăng nhập | SV1 | Hoàn thành |
| Cài đặt | `pages/settings.html` | Đã đăng nhập | SV1 | Hoàn thành |
| Thông báo | `pages/notifications.html` | Đã đăng nhập | SV1 | Hoàn thành |
| Không có quyền truy cập | `pages/403.html` | — | SV1 | Hoàn thành |
| Không tìm thấy trang | `pages/404.html` | — | SV1 | Hoàn thành |

## 3. Màn hình bổ sung (ngoài bảng kiểm kê)

| Màn hình | Tệp | Người phụ trách |
|---|---|---|
| Ôn tập theo đề tự luyện | `pages/review.html` | SV1 |
| Bảng học tập sinh viên | `pages/student-dashboard.html` | SV1 |
| Phòng Lab 3D (sinh viên) | `pages/student-lesson.html` | SV1 |
| Kiểm tra kiến thức (sinh viên) | `pages/student-exam.html`, `pages/student-exam-take.html` | SV1 |
| Tiến độ / Nhật ký luyện tập | `pages/student-progress.html`, `pages/student-training-log.html` | SV1 |
| Sân khấu mô phỏng (khách) | `pages/visitor-moves.html` | SV1 |
| Danh mục chuyên đề (bản khách) | `pages/visitor-sports.html` | SV1 |
| Tổng quan, giáo án, kịch bản 3D, chấm thực hành, đấu trường (giảng viên) | `pages/teacher-dashboard.html`, `teacher-lesson-plan.html`, `teacher-move-video.html`, `teacher-skill-grading.html`, `teacher-tournament.html` | SV2 |
| Cấu hình chuyên đề & bản đồ lab | `pages/admin-sport-config.html` | SV3 |
| Quản lý tài khoản & phân quyền (bản đầy đủ) | `pages/admin-user-management.html` | SV3 |

## 4. Bao phủ trạng thái bắt buộc

| Trạng thái | Nơi thể hiện trong sản phẩm |
|---|---|
| Đang tải | Dòng “Đang tải mô phỏng 3D...” (`pages/student-lesson.html`, `pages/matrix-practice.html`); các vùng kết quả dùng `role="status"` |
| Rỗng | “Không tìm thấy khoá chuyên đề phù hợp…” (`js/modules/visitor.js`), “Không có tài khoản phù hợp.” (`js/modules/admin.js`), “Chưa có thông báo mới nào.” (`js/modules/auth.js`), “Chưa có bài giảng.” / “Chưa có câu hỏi.” / “Chưa có bài nộp” (`js/modules/course-workflows.js`), “Chưa có buổi học nào được chấm điểm…” (`js/modules/student.js`) |
| Thành công | Toast xác nhận sau mỗi thao tác (`LinearUI.toast`), huy hiệu “Đã chấm · x/10”, “Hoàn thành”, “Đang hoạt động” |
| Lỗi | Thông báo nhập liệu cạnh ô nhập (`data-vector-error`, `data-space-error`), lỗi biểu mẫu đăng ký (`#register-error`), cảnh báo tệp JSON sai cấu trúc khi nhập `db.json` |
| Vô hiệu hóa | Nút đăng nhập bị `disabled` khi chưa chọn vai trò; tài khoản “Vô hiệu hóa” (`js/modules/admin.js`); câu hỏi đã lưu trữ không dùng để giao đề |
| Đang chờ | “Chờ duyệt” (hồ sơ tài khoản), “Chờ chấm” (bài nộp của sinh viên) |
| Bị từ chối | “Từ chối gợi ý AI” → chuyển sang chấm thủ công (`js/modules/teacher.js`); nút “Báo cáo” bài viết diễn đàn (`js/modules/auth.js`) |
| Hoàn thành | “Hoàn thành” buổi thực hành, “Đã chấm · x/10” |
| Đã hủy / Lưu trữ | “Lưu trữ câu hỏi” / “Khôi phục câu hỏi” trong ngân hàng câu hỏi (`js/modules/course-workflows.js`) |

## 5. Định nghĩa hoàn thành (Definition of Done)

Mỗi màn hình bắt buộc đều được rà theo danh sách sau:

- [x] Bản mô phỏng thiết kế (`design/`, ảnh `assets/*.webp`, biểu tượng `assets/*.svg`)
- [x] HTML ngữ nghĩa (header/main/footer, heading đúng cấp, `label` cho biểu mẫu, `aria-label`, `role="status"`)
- [x] CSS hoàn chỉnh + responsive (breakpoint 1180px / 820px / 560px trong `css/responsive.css`)
- [x] Tương tác JavaScript (`js/modules/*.js`)
- [x] Kiểm tra hợp lệ biểu mẫu (`required`, `min/max`, thông báo lỗi cạnh ô nhập)
- [x] Dữ liệu mock API / JSON (`db.json` + `js/api.js`)
- [x] Trạng thái rỗng + tải/lỗi khi hợp lý
- [x] Khả năng tiếp cận cơ bản
- [x] PR đã review, merge `dev` (theo quy trình nhánh trong `docs/team-assignment.md`)
- [ ] Video OBS giảng giải + chứng minh “làm lại được” — _nhóm bổ sung liên kết trước khi nộp_
- [x] README / bảng kiểm kê cập nhật

## 6. (Tùy chọn) Trải nghiệm khi AI thất bại

Tính năng gợi ý chấm điểm bằng AI ở `pages/teacher-skill-grading.html` (`js/modules/teacher.js`) có mô phỏng lỗi: khi AI không đủ dữ liệu hoặc lỗi, màn hình đưa ra các thao tác **Chỉnh sửa đầu vào**, **Thử lại phân tích**, **Từ chối gợi ý AI** và **Dùng chấm thủ công**; điểm cuối cùng luôn cho phép giảng viên chỉnh sửa trước khi chốt.

## 7. Bảo vệ / chỉnh sửa ngẫu nhiên

Các thay đổi nhỏ 5–10 phút cần làm lại được: thêm bộ lọc, đổi bảng thành thẻ, thêm trường + kiểm tra hợp lệ, xử lý dữ liệu rỗng, chỉnh responsive, thêm trạng thái. Mỗi thành viên nắm luồng end-to-end phụ trách để thực hiện trực tiếp khi giảng viên yêu cầu.
