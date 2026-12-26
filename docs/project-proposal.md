# Đề cương dự án — VectorSpace (BTL-02)

- **Tên đề tài:** BTL-02 — VectorSpace: Hệ thống hỗ trợ giảng dạy và học tập môn Đại số tuyến tính
- **Học phần:** CSE122
- **Nhóm:** Nhóm 02 — Team 02
- **Thành viên:** Vũ Thành Đạt (SV1), Dương Đức Phong (SV2), Nguyễn Đăng Đức Khiêm (SV3)

## 1. Bối cảnh & mục tiêu

Đại số tuyến tính có nhiều khái niệm trừu tượng (vector, ma trận, định thức, không gian con, ánh xạ tuyến tính, trị riêng) khiến sinh viên khó hình dung bản chất hình học. VectorSpace xây dựng một **phòng lab 3D trên nền web** để:

1. Trực quan hoá từng khái niệm bằng mô phỏng 3D tương tác (xoay 360°, đổi góc máy, tua các pha biến đổi).
2. Gắn mỗi chuyên đề với hoạt động thực hành, làm bài và chấm điểm thang 10.
3. Cho giảng viên công cụ soạn bài, giao bài, chấm bài và theo dõi tiến độ lớp.
4. Cho quản trị viên công cụ quản lý tài khoản, khoá học và cấu hình hệ thống.

## 2. Phạm vi

| Vai trò | Chức năng chính |
|---|---|
| Khách | Trang chủ giới thiệu, danh mục 7 chuyên đề (lọc theo học kỳ/từ khoá), gallery mô phỏng vector 3D, đăng ký |
| Sinh viên | Học bài kèm mô phỏng, luyện tập ma trận có lời giải từng bước, làm đề kiểm tra, xem bảng điểm/tiến độ, ôn bằng flashcards, ôn theo đề tự luyện |
| Giảng viên | Soạn bài giảng có mô phỏng, quản lý bài tập & ngân hàng đề, chấm bài và phản hồi, xem thống kê lớp và độ khó câu hỏi |
| Quản trị viên | Duyệt/vô hiệu hoá tài khoản, quản lý khoá/chương, cấu hình chuyên đề và cờ hệ thống, xem báo cáo tổng hợp |

- **7 chuyên đề:** Vector & Không gian Rn, Ma trận & Phép toán, Định thức & Thể tích, Hệ phương trình tuyến tính, Không gian con – Cơ sở & Số chiều, Ánh xạ tuyến tính, Trị riêng – Vector riêng & Chéo hoá.
- **14 mô phỏng 3D** (2 mô phỏng / chuyên đề).
- **Cấu trúc 2 tiết / tuần:** Tiết 1 — phân tích & mô phỏng; Tiết 2 — thực hành & chấm điểm.

## 3. Kiến trúc & công nghệ

- **Frontend:** HTML5 ngữ nghĩa, CSS3 thuần (3 tệp: `style.css`, `responsive.css`, `visitor-learning.css`), JavaScript thuần không cần build.
- **Đồ hoạ 3D:** Three.js r128 (CDN cdnjs).
- **Dữ liệu:** mô hình mock API — `db.json` (users, topics, simulations, lessonPlans, practiceSubmissions, tournaments, notifications, exams, forumPosts, systemFlags) được `js/api.js` nạp vào `localStorage`; có bộ dữ liệu dự phòng trong `js/api.js` cho trường hợp mở tệp trực tiếp (`file://`).
- **Không có backend/máy chủ:** mọi dữ liệu là dữ liệu mẫu, lưu cục bộ trên trình duyệt.

## 4. Cấu trúc thư mục

Xem mục “Cấu trúc thư mục” trong [README.md](../README.md).

## 5. Phân công & kế hoạch

Xem [team-assignment.md](team-assignment.md) và bảng công việc Trello đã nhập trên hệ thống lớp học.

## 6. Tiêu chí nghiệm thu

- Bảng kiểm kê màn hình bắt buộc: [screen-list.md](screen-list.md).
- Mỗi màn hình đạt Định nghĩa hoàn thành (mockup → HTML → CSS + responsive → JS → kiểm tra hợp lệ → dữ liệu mock → trạng thái rỗng/tải/lỗi → tiếp cận cơ bản → PR đã review, merge dev → video OBS → cập nhật README/bảng kiểm kê).
- Mỗi thành viên tự hoàn thành và giảng giải được ít nhất một luồng end-to-end.

## 7. Giới hạn & rủi ro

- Dữ liệu lưu trên `localStorage` của từng trình duyệt, không đồng bộ giữa các máy.
- Mô phỏng 3D dùng Three.js từ CDN nên cần mạng để hiển thị đầy đủ.
- Dữ liệu mẫu phục vụ học tập; không nhập thông tin cá nhân thật.
