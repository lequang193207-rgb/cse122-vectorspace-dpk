(function () {
  function initStudentDashboard() {
    const statsEl = document.getElementById("student-stats-strip");
    if (!statsEl) return;
    const user = window.LinearAuth.requireRole(["student", "admin"]);
    if (!user) return;

    const greetEl = document.getElementById("student-greeting");
    if (greetEl) {
      greetEl.textContent = "Xin chào, " + user.name + " (" + user.grade + ")";
    }

    const subs = window.LinearAPI.getSubmissions(user.id);
    const avg = subs.length
      ? (subs.reduce(function (acc, s) { return acc + Number(s.teacherScore !== null ? s.teacherScore : s.score); }, 0) / subs.length).toFixed(1)
      : "0.0";
    const totalMins = Math.round(subs.reduce(function (acc, s) { return acc + (s.durationSeconds || 0); }, 0) / 60);
    const topics = window.LinearAPI.getTopics();

    statsEl.innerHTML =
      "<div class=\"stat-box\"><div class=\"stat-value\">" + subs.length + "</div><div class=\"stat-label\">Buổi thực hành đã hoàn thành</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + avg + " / 10</div><div class=\"stat-label\">Điểm trung bình tích lũy</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + totalMins + " phút</div><div class=\"stat-label\">Tổng thời lượng phòng lab</div></div>" +
      "<div class=\"stat-box\"><div class=\"stat-value\">" + topics.length + " × 2 tiết</div><div class=\"stat-label\">Lộ trình chuẩn 2 tiết / tuần</div></div>";

    if (window.LinearVisitor) {
      window.LinearVisitor.renderTopicCards("student-topics-grid", "student-lesson.html");
    }

    const tourHost = document.getElementById("student-tournaments-list");
    if (tourHost) {
      const tours = window.LinearAPI.getTournaments();
      tourHost.innerHTML = tours.map(function (t) {
        return "<div class=\"card\">" +
          "<div class=\"flex-between mb-12\"><span class=\"badge badge-warn\">" + t.status + "</span><span class=\"text-soft\" style=\"font-size:0.82rem;\">" + t.startDate + " → " + t.endDate + "</span></div>" +
          "<h4 class=\"mb-12\">" + t.title + "</h4>" +
          "<p class=\"text-muted\" style=\"font-size:0.88rem;\">" + t.description + "</p>" +
        "</div>";
      }).join("");
    }
  }

  const EXAM_BANK = [
    {
      id: "exam-1",
      title: "Đề 1 · Nền tảng Ma trận & Khử Gauss",
      level: "Cơ bản",
      chapter: "Chương 02",
      topicId: "matrices",
      minutes: 10,
      questions: [
        { q: "Điều kiện để thực hiện phép nhân hai ma trận A (m×n) và B (p×q) là gì?", opts: ["n = p", "m = q", "m = p và n = q", "A và B đều vuông"], ans: 0, exp: "Số cột của ma trận đứng trước A phải bằng số hàng của ma trận đứng sau B (n = p)." },
        { q: "Phép biến đổi sơ cấp hàng nào KHÔNG làm thay đổi tập nghiệm của hệ Ax = b?", opts: ["Đổi chỗ hai hàng", "Cộng bội một hàng vào hàng khác", "Nhân một hàng với số thực k ≠ 0", "Cả ba phép trên"], ans: 3, exp: "Cả ba phép biến đổi sơ cấp hàng đều tạo ra hệ phương trình tương đương có cùng tập nghiệm." },
        { q: "Với mọi ma trận A, khẳng định nào đúng về ma trận chuyển vị Aᵀ?", opts: ["(Aᵀ)ᵀ = A", "(AB)ᵀ = AᵀBᵀ", "det(Aᵀ) = −det(A)", "tr(Aᵀ) = 0"], ans: 0, exp: "Chuyển vị hai lần luôn trả về ma trận ban đầu; chú ý (AB)ᵀ = BᵀAᵀ." },
        { q: "Nếu sau khử Gauss thu được một hàng [0  0  0 | 5] thì hệ phương trình:", opts: ["Có nghiệm duy nhất", "Vô nghiệm", "Vô số nghiệm", "Có đúng 5 nghiệm"], ans: 1, exp: "Phương trình 0·x + 0·y + 0·z = 5 vô lý nên hệ vô nghiệm." },
        { q: "Hạng của ma trận đơn vị I₃ bằng bao nhiêu?", opts: ["0", "1", "2", "3"], ans: 3, exp: "Ma trận đơn vị I₃ có 3 hàng độc lập tuyến tính (3 pivot khác 0) nên rank(I₃) = 3." }
      ]
    },
    {
      id: "exam-2",
      title: "Đề 2 · Định thức, Diện tích & Khả nghịch",
      level: "Cơ bản",
      chapter: "Chương 03",
      topicId: "determinants",
      minutes: 10,
      questions: [
        { q: "Định thức của ma trận 2×2 A = [[3, 1], [2, 4]] bằng:", opts: ["10", "14", "8", "12"], ans: 0, exp: "det(A) = 3·4 − 1·2 = 12 − 2 = 10." },
        { q: "Trong không gian R³, |det(A)| biểu diễn đại lượng hình học nào?", opts: ["Chu vi khối hộp", "Hệ số phóng đại thể tích khối lập phương đơn vị", "Góc xoay quanh trục Z", "Độ dài vector cột đầu tiên"], ans: 1, exp: "|det(A)| chính là thể tích hình hộp tạo bởi 3 vector cột của A." },
        { q: "Khi det(A) = 0, điều nào sau đây chắc chắn đúng?", opts: ["A khả nghịch", "rank(A) = n", "Các cột của A phụ thuộc tuyến tính", "Hệ Ax = 0 chỉ có nghiệm tầm thường"], ans: 2, exp: "det(A) = 0 kéo theo ma trận suy biến, không khả nghịch và các cột phụ thuộc tuyến tính." },
        { q: "Nếu đổi chỗ hai hàng của ma trận vuông A thì det(A) thay đổi thế nào?", opts: ["Không đổi", "Đổi dấu thành −det(A)", "Tăng gấp đôi", "Bằng 0"], ans: 1, exp: "Hoán vị hai hàng làm định thức đổi dấu." },
        { q: "Với hai ma trận vuông cùng cấp A, B, công thức đúng là:", opts: ["det(A + B) = det(A) + det(B)", "det(AB) = det(A)·det(B)", "det(2A) = 2·det(A)", "det(A⁻¹) = −det(A)"], ans: 1, exp: "Định thức của tích bằng tích các định thức: det(AB) = det(A)·det(B)." }
      ]
    },
    {
      id: "exam-3",
      title: "Đề 3 · Không gian Vector, Cơ sở & Số chiều",
      level: "Trung bình",
      chapter: "Chương 05",
      topicId: "subspaces",
      minutes: 12,
      questions: [
        { q: "Tập hợp nào sau đây LÀ không gian con của R³?", opts: ["Mặt phẳng x + y + z = 1", "Mặt phẳng x + 2y − z = 0", "Tập các điểm có x ≥ 0", "Mặt cầu x² + y² + z² = 1"], ans: 1, exp: "Chỉ mặt phẳng đi qua gốc tọa độ (chứa vector 0) và đóng với tổ hợp tuyến tính mới là không gian con." },
        { q: "Số chiều dim(span(u, v)) với u = (1, 0, 0) và v = (2, 0, 0) bằng:", opts: ["0", "1", "2", "3"], ans: 1, exp: "Vì v = 2u (cùng phương, phụ thuộc tuyến tính) nên span(u, v) chỉ là đường thẳng 1 chiều." },
        { q: "Một cơ sở của không gian R³ luôn gồm đúng bao nhiêu vector?", opts: ["2 vector", "3 vector độc lập tuyến tính", "4 vector bất kỳ", "Vô số vector"], ans: 1, exp: "Vì dim(R³) = 3 nên mọi cơ sở của R³ đều có đúng 3 vector độc lập tuyến tính." },
        { q: "Nếu hệ 4 vector nằm trong R³ thì hệ đó:", opts: ["Luôn độc lập tuyến tính", "Luôn phụ thuộc tuyến tính", "Luôn tạo thành cơ sở của R³", "Chỉ có thể sinh ra đường thẳng"], ans: 1, exp: "Trong không gian số chiều n = 3, bất kỳ tập nào có nhiều hơn 3 vector đều phụ thuộc tuyến tính." },
        { q: "Hệ vector {v₁, v₂} là cơ sở của không gian con W khi và chỉ khi:", opts: ["Chỉ cần sinh ra W", "Chỉ cần trực giao", "Độc lập tuyến tính và sinh ra W", "Có độ dài bằng 1"], ans: 2, exp: "Định nghĩa cơ sở đòi hỏi đủ hai tính chất: độc lập tuyến tính và là hệ sinh của W." }
      ]
    },
    {
      id: "exam-4",
      title: "Đề 4 · Trị riêng, Vector riêng & Chéo hóa",
      level: "Trung bình",
      chapter: "Chương 07",
      topicId: "eigenvalues",
      minutes: 15,
      questions: [
        { q: "Với ánh xạ tuyến tính T: R⁴ → R³, nếu dim(Ker(T)) = 1 thì dim(Im(T)) bằng:", opts: ["1", "2", "3", "4"], ans: 2, exp: "Theo định lý Hạng – Số chiều: dim(Ker) + dim(Im) = 4 ⇒ dim(Im) = 4 − 1 = 3." },
        { q: "Vector khác không v là vector riêng của ma trận A ứng với trị riêng λ khi:", opts: ["A·v = λ·v", "A·v = v + λ", "det(A) = λ", "v·λ = 0"], ans: 0, exp: "Vector riêng giữ nguyên phương dưới phép biến đổi A: A·v = λ·v." },
        { q: "Phương trình đặc trưng để tìm trị riêng của ma trận vuông A là:", opts: ["det(A + λI) = 0", "det(A − λI) = 0", "tr(A − λI) = 0", "A − λI = 0"], ans: 1, exp: "(A − λI)v = 0 có nghiệm khác 0 khi và chỉ khi det(A − λI) = 0." },
        { q: "Ma trận chéo D = diag(2, 5, −1) có các trị riêng là:", opts: ["0, 0, 0", "2, 5, −1", "1, 1, 1", "−10"], ans: 1, exp: "Trị riêng của ma trận chéo (hoặc tam giác) chính là các phần tử trên đường chéo chính." },
        { q: "Ảnh của mặt cầu đơn vị S² dưới một ánh xạ tuyến tính khả nghịch trong R³ có hình dạng:", opts: ["Khối lập phương", "Elipsoid", "Mặt phẳng vô hạn", "Đoạn thẳng"], ans: 1, exp: "Theo phân rã giá trị kỳ dị SVD, ảnh của mặt cầu đơn vị luôn là một elipsoid." }
      ]
    },
    {
      id: "exam-5",
      title: "Đề 5 · Vector Rⁿ, Trực giao & Gram-Schmidt",
      level: "Nâng cao",
      chapter: "Chương 01",
      topicId: "vectors",
      minutes: 12,
      questions: [
        { q: "Hai vector u = (1, 2, −1) và v = (2, −1, 0) có góc giữa chúng bằng:", opts: ["0°", "45°", "60°", "90°"], ans: 3, exp: "Tích vô hướng u · v = 1·2 + 2·(−1) + (−1)·0 = 0 nên u vuông góc với v (90°)." },
        { q: "Trong thuật toán Gram-Schmidt, bước dựng u₂ từ v₂ và u₁ là:", opts: ["u₂ = v₂ + u₁", "u₂ = v₂ − proj_{u₁}(v₂)", "u₂ = v₂ × u₁", "u₂ = v₂ / |u₁|"], ans: 1, exp: "Ta trừ đi hình chiếu của v₂ lên u₁ để phần còn lại vuông góc với u₁." },
        { q: "Tính chất đặc trưng của ma trận trực giao Q là:", opts: ["Qᵀ = Q⁻¹", "Q² = 0", "det(Q) = 0", "Q = −Qᵀ"], ans: 0, exp: "Các cột trực chuẩn dẫn tới QᵀQ = I, suy ra Qᵀ = Q⁻¹ và |det(Q)| = 1." },
        { q: "Sai số v − proj_P(v) trong phép chiếu trực giao lên mặt phẳng P có tính chất:", opts: ["Song song với P", "Vuông góc với mọi vector thuộc P", "Luôn bằng 0", "Bằng 2·proj_P(v)"], ans: 1, exp: "Thành phần sai số luôn vuông góc với mặt phẳng chiếu P để khoảng cách đạt cực tiểu." },
        { q: "Phép phản xạ Householder H qua mặt phẳng gương trong R³ có định thức:", opts: ["det(H) = 1", "det(H) = −1", "det(H) = 0", "det(H) = 2"], ans: 1, exp: "Phép phản xạ bảo toàn độ dài nhưng đảo hướng không gian nên det(H) = −1." }
      ]
    },
    {
      id: "exam-6",
      title: "Đề 6 · Tổng hợp Đại số Tuyến tính Toàn khóa",
      level: "Tổng hợp",
      chapter: "Toàn khóa (Ch. 01–07)",
      topicId: "linear-systems",
      minutes: 25,
      questions: [
        { q: "Phát biểu nào sau đây KHÔNG tương đương với 'Ma trận vuông A cấp n khả nghịch'?", opts: ["det(A) ≠ 0", "rank(A) = n", "λ = 0 là một trị riêng của A", "Hệ Ax = b luôn có nghiệm duy nhất"], ans: 2, exp: "Nếu λ = 0 là trị riêng thì det(A) = 0, tức A suy biến chứ không khả nghịch." },
        { q: "Tổng các trị riêng (kể cả bội) của ma trận vuông A luôn bằng:", opts: ["det(A)", "Vết tr(A)", "rank(A)", "Số cột của A"], ans: 1, exp: "Tổng các trị riêng bằng vết tr(A), còn tích các trị riêng bằng định thức det(A)." },
        { q: "Nếu ba mặt phẳng trong R³ cùng chứa một đường thẳng giao tuyến thì hạng của ma trận hệ số bằng:", opts: ["3", "2", "1", "0"], ans: 1, exp: "Tập nghiệm là đường thẳng (1 biến tự do) nên rank(A) = 3 − 1 = 2." },
        { q: "Ma trận đối xứng thực A (Aᵀ = A) luôn có tính chất nổi bật nào?", opts: ["Không có trị riêng thực", "Luôn chéo hóa trực giao được với mọi trị riêng thực", "Luôn có det(A) = 0", "Luôn là ma trận đơn vị"], ans: 1, exp: "Theo định lý phổ, mọi ma trận đối xứng thực đều có trị riêng thực và chéo hóa trực giao được." },
        { q: "Trong phương pháp lũy thừa A^k x₀, dãy vector chuẩn hóa hội tụ về hướng nào?", opts: ["Vector không", "Vector riêng ứng với trị riêng có trị tuyệt đối lớn nhất", "Vector pháp tuyến mặt phẳng x = 0", "Vector riêng ứng với trị riêng nhỏ nhất"], ans: 1, exp: "Thành phần theo trị riêng trội λ₁ tăng nhanh vượt trội so với các thành phần còn lại." }
      ]
    },
    {
      id: "exam-7",
      title: "Đề 7 · Ánh xạ tuyến tính, Ker(T) & Im(T)",
      level: "Trung bình",
      chapter: "Chương 06",
      topicId: "linear-maps",
      minutes: 12,
      questions: [
        { q: "Điều kiện để ánh xạ T: V → W là ánh xạ tuyến tính là gì?", opts: ["T(u + v) = T(u) + T(v) và T(ku) = kT(u)", "T(0) = 1", "T(u·v) = T(u)·T(v)", "T bảo toàn độ dài"], ans: 0, exp: "Ánh xạ tuyến tính bảo toàn phép cộng vector và phép nhân vô hướng." },
        { q: "Hạt nhân Ker(T) của ánh xạ tuyến tính T là tập hợp nào?", opts: ["{ v ∈ V | T(v) = 0 }", "{ w ∈ W | w = T(v) }", "Các cột của ma trận A", "Tập các trị riêng của T"], ans: 0, exp: "Ker(T) gồm tất cả các vector bị ánh xạ T biến về vector không." },
        { q: "Ánh xạ tuyến tính T là đơn ánh khi và chỉ khi:", opts: ["Ker(T) = {0}", "Im(T) = {0}", "dim(Ker(T)) = 1", "det(A) = 0"], ans: 0, exp: "T đơn ánh khi và chỉ khi hạt nhân chỉ chứa duy nhất vector không." },
        { q: "Với ánh xạ chiếu vuông góc lên mặt phẳng Oxy trong R³, dim(Ker(T)) bằng:", opts: ["0", "1", "2", "3"], ans: 1, exp: "Trục Oz bị chiếu về 0 nên Ker(T) là đường thẳng 1 chiều (dim = 1)." },
        { q: "Phép quay góc θ quanh gốc tọa độ trong R² có định thức bằng:", opts: ["0", "−1", "1", "cos(θ)"], ans: 2, exp: "Ma trận quay trực giao bảo toàn diện tích và hướng nên det = cos²θ + sin²θ = 1." }
      ]
    }
  ];

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function initExamCenter() {
    const pillsHost = document.getElementById("exam-filter-pills");
    const gridHost = document.getElementById("exam-cards-grid");
    const topicFilterEl = document.getElementById("exam-topic-filter");
    if (!pillsHost || !gridHost) return;
    const user = window.LinearAuth.requireRole(["student", "teacher", "admin"]);
    if (!user) return;

    const flags = window.LinearAPI.getSystemFlags ? window.LinearAPI.getSystemFlags() : { examsEnabled: true };
    if (!flags.examsEnabled) {
      pillsHost.innerHTML = "";
      gridHost.innerHTML = "<div class=\"card\" style=\"grid-column:1/-1;\"><h3>Cổng Kiểm tra kiến thức đang tạm đóng</h3><p class=\"text-soft mt-12\">Quản trị viên hiện đang tắt chế độ Kiểm tra kiến thức. Vui lòng quay lại sau hoặc tiếp tục ôn tập tại Phòng Lab 3D.</p></div>";
      return;
    }

    if (topicFilterEl) {
      const topics = window.LinearAPI.getTopics();
      topicFilterEl.innerHTML = "<option value=\"all\">Tất cả 7 chuyên đề</option>" +
        topics.map(function (t) { return "<option value=\"" + t.id + "\">" + t.order + ". " + t.name + "</option>"; }).join("");
    }

    const customExams = window.LinearAPI.getExams ? window.LinearAPI.getExams() : [];
    const allExams = customExams.concat(EXAM_BANK);
    const levels = ["Tất cả", "Cơ bản", "Trung bình", "Nâng cao", "Tổng hợp"];
    let activeLevel = "Tất cả";

    function render() {
      const topicVal = topicFilterEl ? topicFilterEl.value : "all";
      const byTopic = topicVal === "all" ? allExams : allExams.filter(function (e) { return e.topicId === topicVal; });

      pillsHost.innerHTML = levels.map(function (lv) {
        const count = lv === "Tất cả" ? byTopic.length : byTopic.filter(function (e) { return e.level === lv; }).length;
        const cls = lv === activeLevel ? "prompt-pill active" : "prompt-pill";
        return "<button type=\"button\" class=\"" + cls + "\" data-exam-lv=\"" + lv + "\">" + lv + " (" + count + ")</button>";
      }).join("");

      pillsHost.querySelectorAll("[data-exam-lv]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          activeLevel = btn.getAttribute("data-exam-lv");
          render();
        });
      });

      const list = activeLevel === "Tất cả"
        ? byTopic
        : byTopic.filter(function (e) { return e.level === activeLevel; });

      if (!list.length) {
        gridHost.innerHTML = "<div class=\"card\" style=\"grid-column:1/-1;\"><p class=\"text-soft\">Không có đề kiểm tra khớp chuyên đề và mức độ đã chọn.</p></div>";
        return;
      }

      gridHost.innerHTML = list.map(function (ex) {
        return "<article class=\"exam-card\">" +
          "<div>" +
            "<div class=\"flex-row mb-12\"><span class=\"badge\">" + ex.minutes + " phút</span><span class=\"badge badge-warn\">" + ex.level + "</span><span class=\"text-soft\" style=\"font-size:0.8rem;\">" + ex.chapter + "</span></div>" +
            "<h3 class=\"mb-12\">" + ex.title + "</h3>" +
            "<p class=\"text-soft\" style=\"font-size:0.86rem;\">" + ex.questions.length + " câu hỏi (trộn ngẫu nhiên) • Thang điểm 10</p>" +
          "</div>" +
          "<div><a class=\"btn btn-primary btn-sm\" href=\"exam-taking.html?id=" + encodeURIComponent(ex.id) + "\">Bắt đầu làm bài ↗</a></div>" +
        "</article>";
      }).join("");
    }

    if (topicFilterEl) topicFilterEl.addEventListener("change", render);
    render();
  }

  function initExamTakePage() {
    const host = document.getElementById("exam-take-host");
    if (!host) return;
    const user = window.LinearAuth.requireRole(["student", "teacher", "admin"]);
    if (!user) return;

    const customExams = window.LinearAPI.getExams ? window.LinearAPI.getExams() : [];
    const allExams = customExams.concat(EXAM_BANK);
    const examId = window.LinearUI.getQueryParam("id");
    const rawExam = allExams.find(function (e) { return e.id === examId; }) || allExams[0];
    const shuffledQuestions = shuffleArray(rawExam.questions).map(function (qItem) {
      const taggedOpts = qItem.opts.map(function (text, idx) {
        return { text: text, isCorrect: idx === qItem.ans };
      });
      const mixedOpts = shuffleArray(taggedOpts);
      const newAns = mixedOpts.findIndex(function (o) { return o.isCorrect; });
      return {
        q: qItem.q,
        opts: mixedOpts.map(function (o) { return o.text; }),
        ans: newAns,
        exp: qItem.exp
      };
    });
    const exam = Object.assign({}, rawExam, { questions: shuffledQuestions });

    let remainSec = exam.minutes * 60;
    const startSec = remainSec;
    let submitted = false;

    const qHtml = exam.questions.map(function (item, qIdx) {
      const optsHtml = item.opts.map(function (opt, oIdx) {
        return "<label class=\"exam-option-label\" data-q=\"" + qIdx + "\" data-o=\"" + oIdx + "\">" +
          "<input type=\"radio\" name=\"exam-q-" + qIdx + "\" value=\"" + oIdx + "\">" +
          "<span>" + opt + "</span>" +
        "</label>";
      }).join("");
      return "<div class=\"exam-question-card\" data-qcard=\"" + qIdx + "\">" +
        "<div><strong>Câu " + (qIdx + 1) + ":</strong> " + item.q + "</div>" +
        "<div class=\"exam-options-grid\">" + optsHtml + "</div>" +
        "<div class=\"exam-explain-note\" data-exp=\"" + qIdx + "\" style=\"display:none;\"></div>" +
      "</div>";
    }).join("");

    host.innerHTML =
      "<div class=\"exam-runner-panel\">" +
        "<div class=\"flex-between mb-16 role-art role-student\">" +
          "<div><span class=\"badge badge-warn\">" + exam.level + " • " + exam.chapter + "</span><h1 class=\"mt-12\" style=\"font-size:1.55rem;\">" + exam.title + "</h1></div>" +
          "<div class=\"flex-row\">" +
            "<span id=\"exam-timer-badge\" class=\"badge badge-success\" style=\"font-size:0.9rem;\">Còn lại: " + window.LinearUI.formatDuration(remainSec) + "</span>" +
            "<a class=\"btn btn-glass btn-sm\" href=\"student-exam.html\">← Danh sách đề</a>" +
          "</div>" +
        "</div>" +
        "<form id=\"exam-submit-form\">" +
          qHtml +
          "<div id=\"exam-score-banner\" class=\"glass-card mb-16\" style=\"display:none;\"></div>" +
          "<div class=\"flex-row\">" +
            "<button type=\"submit\" id=\"exam-submit-btn\" class=\"btn btn-primary\">Nộp bài & Chấm điểm thang 10</button>" +
            "<a class=\"btn btn-glass\" href=\"student-exam.html\">Chọn đề khác</a>" +
          "</div>" +
        "</form>" +
      "</div>";

    const timerBadge = document.getElementById("exam-timer-badge");
    const countdownId = setInterval(function () {
      remainSec = Math.max(0, remainSec - 1);
      if (timerBadge) timerBadge.textContent = "Còn lại: " + window.LinearUI.formatDuration(remainSec);
      if (remainSec === 0 && !submitted) {
        document.getElementById("exam-submit-form").dispatchEvent(new Event("submit"));
      }
    }, 1000);

    document.getElementById("exam-submit-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitted) return;
      submitted = true;
      clearInterval(countdownId);

      let correct = 0;
      const questionResults = [];
      exam.questions.forEach(function (item, qIdx) {
        const checked = host.querySelector("input[name=\"exam-q-" + qIdx + "\"]:checked");
        const picked = checked ? Number(checked.value) : -1;
        const isCorrect = picked === item.ans;
        if (isCorrect) correct += 1;
        questionResults.push({ index: qIdx, prompt: item.q, answered: picked !== -1, correct: isCorrect });

        host.querySelectorAll("label[data-q=\"" + qIdx + "\"]").forEach(function (lbl) {
          const oIdx = Number(lbl.getAttribute("data-o"));
          if (oIdx === item.ans) lbl.classList.add("is-correct");
          else if (oIdx === picked) lbl.classList.add("is-wrong");
        });

        const expEl = host.querySelector("[data-exp=\"" + qIdx + "\"]");
        if (expEl) {
          expEl.style.display = "block";
          expEl.textContent = (picked === item.ans ? "Chính xác! " : "Giải thích: ") + item.exp;
        }
      });

      const score = Number(((correct / exam.questions.length) * 10).toFixed(1));
      const spent = Math.max(15, startSec - remainSec);

      window.LinearAPI.addSubmission({
        id: "sub-" + Date.now(),
        studentId: user.id,
        studentName: user.name,
        grade: user.grade || "Lớp K20-CNTT1",
        topicId: exam.topicId,
        topicName: exam.title,
        simulationTitle: "Kiểm tra kiến thức (" + exam.level + ")",
        durationSeconds: spent,
        checklistDone: correct,
        checklistTotal: exam.questions.length,
        score: score,
        teacherScore: null,
        teacherNote: "Đúng " + correct + "/" + exam.questions.length + " câu hỏi kiểm tra.",
        mode: "Kiểm tra kiến thức",
        examId: exam.id,
        questionResults: questionResults,
        date: new Date().toISOString().slice(0, 10)
      });

      const banner = document.getElementById("exam-score-banner");
      if (banner) {
        banner.style.display = "block";
        banner.innerHTML =
          "<div class=\"flex-between\">" +
            "<div><strong>Kết quả: " + score + " / 10 điểm (" + correct + "/" + exam.questions.length + " câu đúng)</strong><div class=\"text-soft\" style=\"font-size:0.84rem;\">Điểm đã tự động lưu vào Tiến độ học tập của bạn.</div></div>" +
            "<a class=\"btn btn-primary btn-sm\" href=\"student-progress.html\">Xem bảng điểm →</a>" +
          "</div>";
      }
      const subBtn = document.getElementById("exam-submit-btn");
      if (subBtn) subBtn.disabled = true;
      window.LinearUI.toast("Đã chấm điểm " + score + "/10 và lưu vào Tiến độ học tập!");
    });
  }

  function initStudentLesson() {
    const shell = document.getElementById("student-world-shell");
    if (!shell) return;
    const user = window.LinearAuth.requireRole(["student", "teacher", "admin"]);
    if (!user) return;

    let activeTopic = null;
    let activeSim = null;
    let seconds = 0;
    let timerId = null;
    let mediaStream = null;
    let practiceMode = "Bảng nhập ma trận";

    const timeDisplay = document.getElementById("lab-stopwatch-time");
    const timerBtn = document.getElementById("lab-timer-toggle");
    const timerResetBtn = document.getElementById("lab-timer-reset");
    const camBtn = document.getElementById("lab-webcam-toggle");
    const camStage = document.getElementById("lab-camera-stage");
    const videoEl = document.getElementById("lab-webcam-video");
    const matrixBoard = document.getElementById("lab-matrix-board");
    const checklistHost = document.getElementById("lab-checklist-items");
    const promptEl = document.getElementById("lab-matrix-prompt");
    const detOutput = document.getElementById("lab-matrix-result");
    const mapHost = document.getElementById("lab-svg-map-host");
    const toolsHost = document.getElementById("lab-map-tools");
    const resultBox = document.getElementById("lab-grade-result");

    function updateStopwatch() {
      if (timeDisplay) timeDisplay.textContent = window.LinearUI.formatDuration(seconds);
    }

    function startTimer() {
      if (timerId) return;
      timerId = setInterval(function () {
        seconds += 1;
        updateStopwatch();
      }, 1000);
      if (timerBtn) timerBtn.textContent = "Tạm dừng đồng hồ";
    }

    function stopTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
      if (timerBtn) timerBtn.textContent = "Bắt đầu bấm giờ";
    }

    if (timerBtn) {
      timerBtn.addEventListener("click", function () {
        if (timerId) stopTimer();
        else startTimer();
      });
    }

    if (timerResetBtn) {
      timerResetBtn.addEventListener("click", function () {
        stopTimer();
        seconds = 0;
        updateStopwatch();
      });
    }

    const MATRIX_PRESETS = {
      identity: [1, 0, 0, 0, 1, 0, 0, 0, 1],
      rotate90: [0, -1, 0, 1, 0, 0, 0, 0, 1],
      shear: [1, 1, 0, 0, 1, 0.5, 0, 0, 1],
      reflect: [-1, 0, 0, 0, 1, 0, 0, 0, 1],
      scale: [1.5, 0, 0, 0, 1.5, 0, 0, 0, 1.5],
      singular: [1, 2, 3, 2, 4, 6, 1, 1, 2]
    };

    let gaussSteps = [];
    let gaussIdx = 0;

    function cloneMat(m) {
      return m.map(function (row) { return row.slice(); });
    }

    function computeGaussSteps(cells) {
      const m = [
        [cells[0], cells[1], cells[2]],
        [cells[3], cells[4], cells[5]],
        [cells[6], cells[7], cells[8]]
      ];
      const steps = [];
      let sign = 1;
      const record = (note, rows = []) => steps.push({mat: cloneMat(m), note, rows, sign});
      record("Ma trận đầu vào A");
      let r = 0;
      const tolerance = Math.max(...cells.map(Math.abs)) * 1e-12;
      for (let col = 0; col < 3 && r < 3; col += 1) {
        let pivot = r;
        for (let i = r + 1; i < 3; i += 1) {
          if (Math.abs(m[i][col]) > Math.abs(m[pivot][col])) pivot = i;
        }
        if (Math.abs(m[pivot][col]) <= tolerance) continue;
        if (pivot !== r) {
          [m[r], m[pivot]] = [m[pivot], m[r]];
          sign *= -1;
          record(`Đổi hàng ${r + 1} ↔ ${pivot + 1}: định thức đổi dấu.`, [r, pivot]);
        }
        for (let i = r + 1; i < 3; i += 1) {
          if (m[i][col] === 0) continue;
          const factor = m[i][col] / m[r][col];
          for (let j = col + 1; j < 3; j += 1) m[i][j] -= factor * m[r][j];
          m[i][col] = 0;
          record(`R${i + 1} ← R${i + 1} − (${Number(factor.toPrecision(6))})·R${r + 1}: định thức không đổi.`, [i]);
        }
        r += 1;
      }
      const det = r === 3 ? sign * m[0][0] * m[1][1] * m[2][2] : 0;
      record(`Dạng bậc thang U có ${r} trụ ⇒ hạng(A) = ${r}. det(A) ≈ ${Number(det.toPrecision(8))}${r === 3 ? ` = ${sign} × tích đường chéo của U.` : ' (suy biến theo ngưỡng tính). '}`);
      return steps;
    }

    function renderGaussStep() {
      const box = document.getElementById("lab-gauss-box");
      if (!box || !gaussSteps.length) return;
      const st = gaussSteps[gaussIdx];
      const rowsHtml = st.mat.map(function (row, rIdx) {
        const cls = st.rows.includes(rIdx) ? "is-highlight" : "";
        return "<tr class=\"" + cls + "\">" + row.map(function (v) {
          const clean = Number(v.toPrecision(6));
          return "<td>" + clean + "</td>";
        }).join("") + "</tr>";
      }).join("");
      box.innerHTML =
        "<div class=\"flex-between\">" +
          "<strong style=\"font-size:0.84rem;\">Khử Gauss từng bước (" + (gaussIdx + 1) + "/" + gaussSteps.length + ")</strong>" +
          "<div class=\"flex-row\">" +
            "<button type=\"button\" class=\"btn btn-glass btn-sm\" id=\"gauss-prev\">← Lùi</button>" +
            "<button type=\"button\" class=\"btn btn-accent btn-sm\" id=\"gauss-next\">Tiến →</button>" +
          "</div>" +
        "</div>" +
        "<div class=\"mt-12\" style=\"font-size:0.82rem;color:var(--world-accent);\">" + st.note + " Dấu hiệu chỉnh: " + (st.sign > 0 ? "+1" : "−1") + "</div>" +
        "<table class=\"gauss-matrix-table\"><tbody>" + rowsHtml + "</tbody></table>";

      box.querySelector("#gauss-prev").addEventListener("click", function () {
        gaussIdx = Math.max(0, gaussIdx - 1);
        renderGaussStep();
      });
      box.querySelector("#gauss-next").addEventListener("click", function () {
        gaussIdx = Math.min(gaussSteps.length - 1, gaussIdx + 1);
        renderGaussStep();
      });
    }

    function solveInverse3(cells) {
      const aug = [
        [cells[0], cells[1], cells[2], 1, 0, 0],
        [cells[3], cells[4], cells[5], 0, 1, 0],
        [cells[6], cells[7], cells[8], 0, 0, 1]
      ];
      const logs = ["Bước 1: Lập ma trận mở rộng [A | I₃]."];
      for (let col = 0; col < 3; col += 1) {
        let piv = col;
        for (let r = col + 1; r < 3; r += 1) {
          if (Math.abs(aug[r][col]) > Math.abs(aug[piv][col])) piv = r;
        }
        if (Math.abs(aug[piv][col]) < 1e-8) {
          return { ok: false, logs: ["det(A) = 0 ⇒ Ma trận suy biến, không tồn tại ma trận nghịch đảo A⁻¹."] };
        }
        if (piv !== col) {
          const tmp = aug[col];
          aug[col] = aug[piv];
          aug[piv] = tmp;
          logs.push("Hoán vị R" + (col + 1) + " ↔ R" + (piv + 1));
        }
        const div = aug[col][col];
        for (let j = 0; j < 6; j += 1) aug[col][j] /= div;
        logs.push("Chuẩn hóa trụ R" + (col + 1) + " ÷ " + div.toFixed(2));
        for (let r = 0; r < 3; r += 1) {
          if (r === col) continue;
          const f = aug[r][col];
          if (Math.abs(f) > 1e-7) {
            for (let j = 0; j < 6; j += 1) aug[r][j] -= f * aug[col][j];
            logs.push("Khử cột " + (col + 1) + ": R" + (r + 1) + " ← R" + (r + 1) + " − (" + f.toFixed(2) + ")·R" + (col + 1));
          }
        }
      }
      const inv = aug.map(function (row) { return row.slice(3, 6); });
      return { ok: true, mat: inv, logs: logs };
    }

    function solveSystem3(cells, bVec) {
      const aug = [
        [cells[0], cells[1], cells[2], bVec[0]],
        [cells[3], cells[4], cells[5], bVec[1]],
        [cells[6], cells[7], cells[8], bVec[2]]
      ];
      const logs = ["Bước 1: Lập ma trận mở rộng [A | b] với b = (" + bVec.join(", ") + ")."];
      let r = 0;
      for (let col = 0; col < 3 && r < 3; col += 1) {
        let piv = r;
        for (let i = r + 1; i < 3; i += 1) {
          if (Math.abs(aug[i][col]) > Math.abs(aug[piv][col])) piv = i;
        }
        if (Math.abs(aug[piv][col]) < 1e-8) continue;
        if (piv !== r) {
          const tmp = aug[r];
          aug[r] = aug[piv];
          aug[piv] = tmp;
          logs.push("Đổi hàng R" + (r + 1) + " ↔ R" + (piv + 1));
        }
        const div = aug[r][col];
        for (let j = col; j < 4; j += 1) aug[r][j] /= div;
        for (let i = 0; i < 3; i += 1) {
          if (i === r) continue;
          const f = aug[i][col];
          if (Math.abs(f) > 1e-7) {
            for (let j = col; j < 4; j += 1) aug[i][j] -= f * aug[r][j];
            logs.push("Khử Gauss-Jordan: R" + (i + 1) + " ← R" + (i + 1) + " − (" + f.toFixed(2) + ")·R" + (r + 1));
          }
        }
        r += 1;
      }
      for (let i = 0; i < 3; i += 1) {
        const allZero = Math.abs(aug[i][0]) < 1e-6 && Math.abs(aug[i][1]) < 1e-6 && Math.abs(aug[i][2]) < 1e-6;
        if (allZero && Math.abs(aug[i][3]) > 1e-5) {
          logs.push("Phát hiện hàng vô lý [0 0 0 | " + aug[i][3].toFixed(2) + "] ⇒ Hệ vô nghiệm.");
          return { status: "Hệ vô nghiệm", logs: logs };
        }
      }
      if (r < 3) {
        logs.push("Số ẩn trụ rank(A) = " + r + " < 3 ⇒ Hệ có vô số nghiệm (phụ thuộc " + (3 - r) + " biến tự do).");
        return { status: "Vô số nghiệm", logs: logs };
      }
      const sol = [aug[0][3], aug[1][3], aug[2][3]];
      logs.push("Nghiệm duy nhất: x = " + sol[0].toFixed(2) + ", y = " + sol[1].toFixed(2) + ", z = " + sol[2].toFixed(2) + ".");
      return { status: "Nghiệm duy nhất (" + sol.map(function (n) { return n.toFixed(2); }).join("; ") + ")", logs: logs };
    }

    function solveEigen2x2(cells) {
      const a = cells[0], b = cells[1], c = cells[3], d = cells[4];
      const tr = a + d;
      const det = a * d - b * c;
      const delta = tr * tr - 4 * det;
      const logs = [
        "Xét khối 2×2 góc trên trái A₂ = [[" + a + ", " + b + "], [" + c + ", " + d + "]].",
        "Đa thức đặc trưng: λ² − (" + tr.toFixed(2) + ")λ + (" + det.toFixed(2) + ") = 0.",
        "Biệt thức Δ = tr² − 4·det = " + delta.toFixed(2) + "."
      ];
      if (delta < -1e-7) {
        const re = tr / 2;
        const im = Math.sqrt(-delta) / 2;
        logs.push("Δ < 0 ⇒ Hai trị riêng phức liên hợp: λ = " + re.toFixed(2) + " ± " + im.toFixed(2) + "i.");
        return logs;
      }
      const l1 = (tr + Math.sqrt(Math.max(0, delta))) / 2;
      const l2 = (tr - Math.sqrt(Math.max(0, delta))) / 2;
      const v1 = Math.abs(b) > 1e-6 ? [b, l1 - a] : Math.abs(c) > 1e-6 ? [l1 - d, c] : [1, 0];
      const v2 = Math.abs(b) > 1e-6 ? [b, l2 - a] : Math.abs(c) > 1e-6 ? [l2 - d, c] : [0, 1];
      logs.push("λ₁ = " + l1.toFixed(2) + " ⇒ Vector riêng v₁ = (" + v1[0].toFixed(2) + ", " + v1[1].toFixed(2) + ").");
      logs.push("λ₂ = " + l2.toFixed(2) + " ⇒ Vector riêng v₂ = (" + v2[0].toFixed(2) + ", " + v2[1].toFixed(2) + ").");
      return logs;
    }

    let solverVecB = [1, 2, 1];
    let solverMatB = [1, 0, 1, 0, 2, 0, 1, 0, 1];

    function renderSolverExtra(cells) {
      const solverSel = document.getElementById("lab-solver-mode");
      const extraBox = document.getElementById("lab-solver-extra");
      if (!solverSel || !extraBox) return;
      const mode = solverSel.value;
      if (mode === "gauss") {
        extraBox.innerHTML = "";
        return;
      }
      if (mode === "inverse") {
        const res = solveInverse3(cells);
        let matHtml = "";
        if (res.ok) {
          matHtml = "<table class=\"gauss-matrix-table\"><tbody>" + res.mat.map(function (row) {
            return "<tr>" + row.map(function (v) { return "<td>" + Number((Math.abs(v) < 1e-6 ? 0 : v).toFixed(2)) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table>";
        }
        extraBox.innerHTML = "<div class=\"gauss-step-box\"><strong>Ma trận nghịch đảo A⁻¹ (Gauss-Jordan)</strong>" + matHtml +
          "<ul class=\"ai-explain-list\">" + res.logs.slice(0, 6).map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
        return;
      }
      if (mode === "system") {
        const res = solveSystem3(cells, solverVecB);
        extraBox.innerHTML = "<div class=\"gauss-step-box\"><strong>Giải hệ Ax = b (nhập vector vế phải b)</strong>" +
          "<div class=\"vec-input-row\" style=\"max-width:240px;margin:8px 0;\">" +
            "<input class=\"mini-num-input\" data-sol-b=\"0\" type=\"number\" step=\"0.5\" value=\"" + solverVecB[0] + "\" aria-label=\"b1\">" +
            "<input class=\"mini-num-input\" data-sol-b=\"1\" type=\"number\" step=\"0.5\" value=\"" + solverVecB[1] + "\" aria-label=\"b2\">" +
            "<input class=\"mini-num-input\" data-sol-b=\"2\" type=\"number\" step=\"0.5\" value=\"" + solverVecB[2] + "\" aria-label=\"b3\">" +
          "</div>" +
          "<div class=\"mt-12\" style=\"color:var(--world-accent);font-weight:700;\">" + res.status + "</div>" +
          "<ul class=\"ai-explain-list\">" + res.logs.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
        extraBox.querySelectorAll("[data-sol-b]").forEach(function (inp) {
          inp.addEventListener("change", function () {
            solverVecB[Number(inp.getAttribute("data-sol-b"))] = Number(inp.value) || 0;
            renderSolverExtra(cells);
          });
        });
        return;
      }
      if (mode === "multiply") {
        const b = solverMatB;
        const prod = [];
        for (let r = 0; r < 3; r += 1) {
          const row = [];
          for (let c = 0; c < 3; c += 1) {
            row.push(cells[r * 3] * b[c] + cells[r * 3 + 1] * b[3 + c] + cells[r * 3 + 2] * b[6 + c]);
          }
          prod.push(row);
        }
        const bInputs = "<div class=\"live-mat3-grid\" style=\"max-width:220px;margin:8px 0;\">" + b.map(function (v, idx) {
          return "<input class=\"mini-num-input\" data-sol-mb=\"" + idx + "\" type=\"number\" step=\"0.5\" value=\"" + v + "\">";
        }).join("") + "</div>";
        const tbl = "<table class=\"gauss-matrix-table\"><tbody>" + prod.map(function (row) {
          return "<tr>" + row.map(function (v) { return "<td>" + v.toFixed(2) + "</td>"; }).join("") + "</tr>";
        }).join("") + "</tbody></table>";
        extraBox.innerHTML = "<div class=\"gauss-step-box\"><strong>Nhân ma trận A × B (chỉnh ma trận B bên dưới)</strong>" + bInputs +
          "<div style=\"font-size:0.8rem;color:var(--world-accent);font-weight:600;\">Kết quả C = A × B:</div>" + tbl +
          "<div class=\"text-soft\" style=\"font-size:0.8rem;\">Công thức từng ô: c_ij = a_i1·b_1j + a_i2·b_2j + a_i3·b_3j.</div></div>";
        extraBox.querySelectorAll("[data-sol-mb]").forEach(function (inp) {
          inp.addEventListener("change", function () {
            solverMatB[Number(inp.getAttribute("data-sol-mb"))] = Number(inp.value) || 0;
            renderSolverExtra(cells);
          });
        });
        return;
      }
      if (mode === "vector") {
        const u = [cells[0], cells[1], cells[2]];
        const v = [cells[3], cells[4], cells[5]];
        const sum = [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
        const diff = [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
        const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
        const nu = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]);
        const nv = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]);
        const deg = nu > 1e-6 && nv > 1e-6 ? Math.round((Math.acos(Math.max(-1, Math.min(1, dot / (nu * nv)))) * 180) / Math.PI) : 0;
        extraBox.innerHTML = "<div class=\"gauss-step-box\"><strong>Phép toán Vector (lấy u = hàng 1, v = hàng 2)</strong>" +
          "<ul class=\"ai-explain-list\">" +
            "<li><strong>Cộng u + v:</strong> (" + sum.map(function (n) { return n.toFixed(2); }).join(", ") + ")</li>" +
            "<li><strong>Trừ u − v:</strong> (" + diff.map(function (n) { return n.toFixed(2); }).join(", ") + ")</li>" +
            "<li><strong>Tích vô hướng u · v:</strong> " + dot.toFixed(2) + " • |u| = " + nu.toFixed(2) + ", |v| = " + nv.toFixed(2) + " • Góc = " + deg + "°</li>" +
          "</ul></div>";
        return;
      }
      const eigLogs = solveEigen2x2(cells);
      extraBox.innerHTML = "<div class=\"gauss-step-box\"><strong>Trị riêng & Vector riêng (khối 2×2)</strong>" +
        "<ul class=\"ai-explain-list\">" + eigLogs.map(function (l) { return "<li>" + l + "</li>"; }).join("") + "</ul></div>";
    }

    function computeMatrixSummary() {
      const cells = Array.from(document.querySelectorAll(".matrix-cell")).map(function (inp) {
        return Number(inp.value) || 0;
      });
      if (cells.length < 9) return;
      const a = cells[0], b = cells[1], c = cells[2];
      const d = cells[3], e = cells[4], f = cells[5];
      const g = cells[6], h = cells[7], i = cells[8];
      const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
      const trace = a + e + i;
      gaussSteps = computeGaussSteps(cells);
      gaussIdx = 0;
      if (detOutput) {
        detOutput.textContent = "det(A) = " + det.toFixed(2) + " • Vết tr(A) = " + trace.toFixed(2) + (Math.abs(det) < 0.001 ? " (Suy biến)" : " (Khả nghịch)");
      }
      renderGaussStep();
      renderSolverExtra(cells);
    }

    const solverModeEl = document.getElementById("lab-solver-mode");
    if (solverModeEl) {
      solverModeEl.addEventListener("change", computeMatrixSummary);
    }

    document.querySelectorAll(".matrix-cell").forEach(function (inp) {
      inp.addEventListener("input", computeMatrixSummary);
    });

    document.querySelectorAll("[data-matrix-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-matrix-preset");
        const vals = MATRIX_PRESETS[key];
        if (!vals) return;
        const inputs = document.querySelectorAll(".matrix-cell");
        vals.forEach(function (v, idx) {
          if (inputs[idx]) inputs[idx].value = v;
        });
        computeMatrixSummary();
        window.LinearUI.toast("Đã nạp ma trận mẫu: " + btn.textContent);
      });
    });

    computeMatrixSummary();

    if (camBtn) {
      camBtn.addEventListener("click", async function () {
        if (mediaStream) {
          mediaStream.getTracks().forEach(function (t) { t.stop(); });
          mediaStream = null;
          camStage.classList.remove("streaming");
          matrixBoard.style.display = "block";
          practiceMode = "Bảng nhập ma trận";
          camBtn.textContent = "Bật Webcam soi vở ghi";
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          window.LinearUI.toast("Trình duyệt không hỗ trợ webcam, đang dùng bảng nhập ma trận mô phỏng.");
          return;
        }
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          videoEl.srcObject = mediaStream;
          await videoEl.play();
          camStage.classList.add("streaming");
          matrixBoard.style.display = "none";
          practiceMode = "Webcam soi vở ghi";
          camBtn.textContent = "Tắt Webcam (về bảng ma trận)";
          window.LinearUI.toast("Đã bật webcam kèm lưới căn trình bày vở ghi");
        } catch (err) {
          window.LinearUI.toast("Không tìm thấy camera, tiếp tục thực hành với bảng nhập ma trận.");
        }
      });
    }

    function syncTopicPractice(topic, sim) {
      activeTopic = topic;
      activeSim = sim;
      if (promptEl && topic.session2) {
        promptEl.textContent = topic.session2.matrixPrompt || "";
      }
      if (checklistHost && topic.session2) {
        checklistHost.innerHTML = (topic.session2.checklist || []).map(function (step, idx) {
          return "<label class=\"checklist-row\">" +
            "<input type=\"checkbox\" class=\"lab-check-item\" data-idx=\"" + idx + "\">" +
            "<span>" + step + "</span>" +
          "</label>";
        }).join("");
      }
      if (mapHost) {
        mapHost.innerHTML = window.LinearUI.buildLabMapSvg(topic);
      }
      if (toolsHost && topic.labMap) {
        toolsHost.innerHTML = (topic.labMap.tools || []).map(function (tool) {
          return "<span class=\"badge\">" + tool + "</span>";
        }).join("");
      }
      if (resultBox) {
        resultBox.style.display = "none";
      }
    }

    const gradeBtn = document.getElementById("lab-complete-grade-btn");
    if (gradeBtn) {
      gradeBtn.addEventListener("click", function () {
        if (!activeTopic) return;
        stopTimer();
        const checks = Array.from(document.querySelectorAll(".lab-check-item"));
        const doneCount = checks.filter(function (c) { return c.checked; }).length;
        const total = checks.length || 4;
        const ratio = doneCount / total;
        const timeBonus = seconds >= 20 ? 1.2 : 0.6;
        const rawScore = Math.min(10, Math.max(4.5, 4.0 + ratio * 4.8 + timeBonus));
        const finalScore = Number(rawScore.toFixed(1));

        const record = {
          id: "sub-" + Date.now(),
          studentId: user.id,
          studentName: user.name,
          grade: user.grade || "Lớp K20-CNTT1",
          topicId: activeTopic.id,
          topicName: activeTopic.name,
          simulationTitle: activeSim ? activeSim.title : activeTopic.name,
          durationSeconds: Math.max(seconds, 45),
          checklistDone: doneCount,
          checklistTotal: total,
          score: finalScore,
          teacherScore: null,
          teacherNote: "",
          mode: practiceMode,
          matrixAnswer: practiceMode === "Bảng nhập ma trận"
            ? Array.from(matrixBoard.querySelectorAll(".matrix-cell"), input => input.valueAsNumber).map(value => Number.isFinite(value) ? value : null)
            : null,
          date: new Date().toISOString().slice(0, 10)
        };
        window.LinearAPI.addSubmission(record);
        window.LinearAPI.addNotification({
          id: "noti-" + Date.now(),
          title: "Hoàn thành buổi học " + activeTopic.shortName,
          message: user.name + " đạt " + finalScore + "/10 điểm ở Tiết 2 thực hành (" + doneCount + "/" + total + " bước).",
          targetRole: "teacher",
          date: record.date,
          read: false
        });

        if (resultBox) {
          resultBox.style.display = "block";
          resultBox.innerHTML =
            "<div class=\"flex-between\">" +
              "<div><strong>Điểm buổi học: " + finalScore + " / 10</strong><div style=\"font-size:0.84rem;opacity:0.9;\">Hoàn thành " + doneCount + "/" + total + " bước biến đổi • Chế độ: " + practiceMode + "</div></div>" +
              "<a class=\"btn btn-accent btn-sm\" href=\"student-progress.html\">Xem bảng tiến độ →</a>" +
            "</div>";
        }
        window.LinearUI.toast("Đã chấm điểm " + finalScore + "/10 và lưu vào Tiến độ học tập!");
      });
    }

    if (window.LinearVisitor) {
      window.LinearVisitor.mountMathWorld({
        shellId: "student-world-shell",
        onTopicChange: syncTopicPractice,
        onSimChange: syncTopicPractice
      });
    }
  }

  function initStudentProgress() {
    const tableBody = document.getElementById("progress-table-body");
    if (!tableBody) return;
    const user = window.LinearAuth.requireRole(["student", "admin"]);
    if (!user) return;

    const subs = window.LinearAPI.getSubmissions(user.id);
    const topics = window.LinearAPI.getTopics();
    const masteryHost = document.getElementById("topic-mastery-grid");
    const achHost = document.getElementById("student-achievements-grid");
    const achBadge = document.getElementById("achievement-count-badge");
    const csvBtn = document.getElementById("student-export-csv");

    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        window.LinearAPI.exportSubmissionsCsv(subs, "bang-diem-ca-nhan-vectorspace.csv");
        window.LinearUI.toast("Đã xuất bảng điểm cá nhân (.csv)");
      });
    }

    if (achHost) {
      const avgScore = subs.length
        ? subs.reduce(function (a, s) { return a + Number(s.teacherScore !== null ? s.teacherScore : s.score); }, 0) / subs.length
        : 0;
      const totalMins = subs.reduce(function (a, s) { return a + (s.durationSeconds || 0); }, 0) / 60;
      const distinctTopics = {};
      subs.forEach(function (s) { if (s.topicId) distinctTopics[s.topicId] = true; });
      const distinctCount = Object.keys(distinctTopics).length;
      const hasHighExam = subs.some(function (s) { return s.mode === "Kiểm tra kiến thức" && Number(s.score) >= 8; });

      const badges = [
        { title: "Khởi đầu Phòng Lab", desc: "Hoàn thành ít nhất 1 buổi thực hành hoặc kiểm tra.", done: subs.length >= 1 },
        { title: "Bậc thầy Điểm giỏi", desc: "Đạt điểm trung bình tích lũy từ 8.5/10 trở lên.", done: subs.length >= 1 && avgScore >= 8.5 },
        { title: "Chinh phục Kiểm tra", desc: "Đạt từ 8.0/10 trở lên ở một đề Kiểm tra kiến thức.", done: hasHighExam },
        { title: "Kiên trì Luyện tập", desc: "Tích lũy tổng thời lượng thực hành từ 10 phút trở lên.", done: totalMins >= 10 },
        { title: "Đa Chuyên đề", desc: "Hoàn thành bài ở ít nhất 3 chuyên đề khác nhau.", done: distinctCount >= 3 }
      ];
      const doneNum = badges.filter(function (b) { return b.done; }).length;
      if (achBadge) achBadge.textContent = doneNum + " / " + badges.length + " huy hiệu";
      achHost.innerHTML = badges.map(function (b) {
        return "<div class=\"glass-card\" style=\"opacity:" + (b.done ? "1" : "0.55") + ";border-color:" + (b.done ? "rgba(52,211,153,0.6)" : "var(--border-subtle)") + ";\">" +
          "<div class=\"flex-between mb-12\"><strong>" + b.title + "</strong><span class=\"badge " + (b.done ? "badge-success" : "") + "\">" + (b.done ? "Đã đạt" : "Chưa đạt") + "</span></div>" +
          "<p class=\"text-soft\" style=\"font-size:0.82rem;\">" + b.desc + "</p>" +
        "</div>";
      }).join("");
    }

    if (masteryHost) {
      masteryHost.innerHTML = topics.map(function (t) {
        const topicSubs = subs.filter(function (s) { return s.topicId === t.id; });
        const best = topicSubs.length
          ? Math.max.apply(null, topicSubs.map(function (s) { return Number(s.teacherScore !== null ? s.teacherScore : s.score); }))
          : 0;
        const pct = Math.round((best / 10) * 100);
        return "<div class=\"card\">" +
          "<div class=\"flex-between mb-12\" style=\"flex-wrap:nowrap;align-items:flex-start;\"><strong>" + t.name + "</strong><span class=\"badge\" style=\"flex-shrink:0;\">" + best.toFixed(1) + "/10</span></div>" +
          "<div class=\"progress-track\"><div class=\"progress-fill\" style=\"width:" + pct + "%;background:" + t.theme.accent + ";\"></div></div>" +
          "<div class=\"flex-between mt-12 text-soft\" style=\"font-size:0.8rem;\"><span>" + topicSubs.length + " lần thực hành</span><a href=\"student-lesson.html?topic=" + t.id + "\" style=\"color:#fff;\">Vào học →</a></div>" +
        "</div>";
      }).join("");
    }

    if (!subs.length) {
      tableBody.innerHTML = "<tr><td colspan=\"6\" class=\"text-soft\">Chưa có buổi học nào được chấm điểm. Hãy vào Phòng Lab 3D để bắt đầu.</td></tr>";
      return;
    }

    tableBody.innerHTML = subs.map(function (s) {
      return "<tr>" +
        "<td>" + s.date + "</td>" +
        "<td><strong>" + s.topicName + "</strong><div class=\"text-soft\" style=\"font-size:0.8rem;\">" + s.simulationTitle + "</div></td>" +
        "<td>" + s.checklistDone + "/" + s.checklistTotal + " bước</td>" +
        "<td><span class=\"badge badge-success\">" + s.score + " / 10</span></td>" +
        "<td>" + (s.teacherScore !== null ? "<span class=\"badge badge-warn\">" + s.teacherScore + " / 10</span>" : "<span class=\"text-soft\">Chờ giảng viên</span>") + "</td>" +
        "<td class=\"text-muted\" style=\"font-size:0.84rem;\">" + (s.teacherNote || "Hệ thống tự động chấm") + "</td>" +
      "</tr>";
    }).join("");
  }

  function initTrainingLog() {
    const logHost = document.getElementById("training-log-list");
    if (!logHost) return;
    const user = window.LinearAuth.requireRole(["student", "admin"]);
    if (!user) return;
    const filterEl = document.getElementById("log-topic-filter");
    const topics = window.LinearAPI.getTopics();

    if (filterEl) {
      filterEl.innerHTML = "<option value=\"all\">Tất cả 7 chuyên đề</option>" +
        topics.map(function (t) { return "<option value=\"" + t.id + "\">" + t.name + "</option>"; }).join("");
    }

    function render() {
      const selected = filterEl ? filterEl.value : "all";
      const subs = window.LinearAPI.getSubmissions(user.id).filter(function (s) {
        return selected === "all" || s.topicId === selected;
      });
      if (!subs.length) {
        logHost.innerHTML = "<div class=\"card\"><p class=\"text-soft\">Không có nhật ký luyện tập nào khớp bộ lọc.</p></div>";
        return;
      }
      logHost.innerHTML = subs.map(function (s) {
        return "<div class=\"card mb-16\">" +
          "<div class=\"flex-between mb-12\">" +
            "<div><h3>" + s.topicName + "</h3><div class=\"text-soft\" style=\"font-size:0.84rem;\">" + s.simulationTitle + "</div></div>" +
            "<span class=\"badge badge-success\">" + (s.teacherScore !== null ? s.teacherScore : s.score) + " / 10</span>" +
          "</div>" +
          "<div class=\"flex-row text-soft\" style=\"font-size:0.84rem;\">" +
            "<span>Ngày: " + s.date + "</span>" +
            "<span>• Thời lượng: " + window.LinearUI.formatDuration(s.durationSeconds || 0) + "</span>" +
            "<span>• Chế độ: " + s.mode + "</span>" +
            "<span>• Checklist: " + s.checklistDone + "/" + s.checklistTotal + "</span>" +
          "</div>" +
        "</div>";
      }).join("");
    }

    if (filterEl) filterEl.addEventListener("change", render);
    render();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    if (window.LinearAPI) {
      await window.LinearAPI.init();
    }
    const runners = [
      initStudentDashboard,
      initExamCenter,
      initExamTakePage,
      initStudentLesson,
      initStudentProgress,
      initTrainingLog
    ];
    runners.forEach(function (fn) {
      try {
        fn();
      } catch (err) {
      }
    });
  });
})();
