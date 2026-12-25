(function () {
  "use strict";

  window.DSTT_LECTURES = [
    {
      id: "bai-01",
      order: 1,
      topicId: "matrices",
      title: "Bài 1: Ma trận và định thức",
      hours: "45 tiết (30 LT + 15 BT)",
      summary: "Giới thiệu học phần Đại số tuyến tính (13 bài), khái niệm ma trận, các ma trận đặc biệt, ma trận chuyển vị và các phép toán cộng, nhân vô hướng, nhân hai ma trận.",
      sections: [
        {
          heading: "I. Cấu trúc học phần & Đánh giá",
          points: [
            "Thời lượng: 45 tiết (30 tiết lý thuyết, 15 tiết bài tập), gồm 13 bài từ Ma trận – Định thức đến Phân tích SVD.",
            "Điểm học phần = 60% Điểm thi kết thúc học phần (tự luận 5 câu, 90 phút) + 40% Điểm quá trình.",
            "Điểm quá trình = 40% Kiểm tra giữa kỳ (tự luận 3 câu, 50 phút) + 30% Chuyên cần + 30% Tích cực."
          ],
          formulas: [],
          examples: []
        },
        {
          heading: "II. Ma trận và các ma trận đặc biệt",
          points: [
            "Ma trận cỡ m × n là bảng số gồm m hàng, n cột: A = (a_ij)_{m×n}.",
            "Ma trận vuông cấp n (m = n) có đường chéo chính gồm các phần tử a_11, a_22, ..., a_nn.",
            "Ma trận tam giác trên: a_ij = 0 với mọi i > j; Ma trận tam giác dưới: a_ij = 0 với mọi i < j.",
            "Ma trận đường chéo: a_ij = 0 với mọi i ≠ j; Ma trận đơn vị I_n có đường chéo chính bằng 1.",
            "Ma trận đối xứng: A^T = A (a_ij = a_ji); Ma trận chuyển vị A^T = (a_ji)_{n×m} đổi hàng thành cột."
          ],
          formulas: [
            "A = (a_ij)_{m×n} ⇒ A^T = (a_ji)_{n×m}",
            "A đối xứng ⇔ A^T = A"
          ],
          examples: [
            "A = [[1, 2, 3], [0, 0, 4]] (2×3) ⇒ A^T = [[1, 0], [2, 0], [3, 4]] (3×2).",
            "A = [[1, 2, 3], [2, 0, -1], [3, -1, 5]] là ma trận đối xứng vì A^T = A."
          ]
        },
        {
          heading: "III. Các phép toán ma trận",
          points: [
            "Cộng hai ma trận cùng cỡ: (A + B)_ij = a_ij + b_ij.",
            "Nhân một số thực c với ma trận: (cA)_ij = c·a_ij.",
            "Nhân hai ma trận A_{m×p} và B_{p×n} cho C_{m×n} với c_ij = Σ_{k=1..p} a_ik · b_kj."
          ],
          formulas: [
            "c_ij = a_i1·b_1j + a_i2·b_2j + ... + a_ip·b_pj"
          ],
          examples: [
            "Tính 3A − B^T với A = [[2, 3, 9], [-1, 5, 3]] và B = [[4, 6], [-2, 1], [0, -1]]."
          ]
        }
      ]
    },
    {
      id: "bai-02",
      order: 2,
      topicId: "determinants",
      title: "Bài 2: Ma trận và định thức (tiếp)",
      hours: "Tiết 4–6",
      summary: "Tính định thức bằng khai triển Laplace và biến đổi sơ cấp, liên hệ giữa ma trận và định thức, ma trận nghịch đảo bằng phần phụ đại số và giải phương trình ma trận.",
      sections: [
        {
          heading: "I. Tính định thức bằng khai triển Laplace & biến đổi sơ cấp",
          points: [
            "Khai triển Laplace theo hàng i: det(A) = Σ_j a_ij C_ij với phần phụ đại số C_ij = (-1)^{i+j} det(M_ij).",
            "Đổi chỗ hai hàng ⇒ định thức đổi dấu; Nhân một hàng với k ≠ 0 ⇒ định thức gấp k lần; Cộng bội k lần hàng khác vào một hàng ⇒ định thức không đổi.",
            "Liên hệ: |I| = 1; |tA| = t^n |A| (A vuông cấp n); |AB| = |A||B|; |A^k| = |A|^k. Lưu ý |A + B| ≠ |A| + |B|."
          ],
          formulas: [
            "det(A) = a_i1·C_i1 + a_i2·C_i2 + ... + a_in·C_in",
            "|tA| = t^n |A|,   |AB| = |A|·|B|,   |A^k| = |A|^k"
          ],
          examples: [
            "Cho |A| = 7 và |2A| = 56 ⇒ 2^n · 7 = 56 ⇒ n = 3; khi đó |3A| = 3^3 · 7 = 189 và |A^15| = 7^15."
          ]
        },
        {
          heading: "II. Ma trận nghịch đảo & Phương trình ma trận",
          points: [
            "Ma trận vuông A khả nghịch ⇔ |A| ≠ 0. Khi đó A^{-1} = (1/|A|) · C^T với C = (C_ij) là ma trận phần phụ đại số.",
            "Tính chất: (AB)^{-1} = B^{-1}A^{-1}; (cA)^{-1} = c^{-1}A^{-1}; det(A^{-1}) = 1/det(A).",
            "Giải phương trình ma trận: AX = B ⇔ X = A^{-1}B; XA = B ⇔ X = BA^{-1}; AXD = B ⇔ X = A^{-1}BD^{-1}."
          ],
          formulas: [
            "A^{-1} = (1 / |A|) · C^T",
            "[[a, b], [c, d]]^{-1} = 1/(ad - bc) · [[d, -b], [-c, a]]"
          ],
          examples: [
            "Với A = [[0, 1, -1], [1, 2, 1], [3, 1, 0]], |A| = 8 ≠ 0 ⇒ A^{-1} = (1/8)[[-1, -1, 3], [3, 3, -1], [-5, 3, -1]]."
          ]
        }
      ]
    },
    {
      id: "bai-03",
      order: 3,
      topicId: "linear-systems",
      title: "Bài 3: Hệ phương trình tuyến tính",
      hours: "Tiết 7–9",
      summary: "Tìm ma trận nghịch đảo bằng Gauss–Jordan, ba dạng biểu diễn hệ phương trình tuyến tính (hàng, vector cột, ma trận) và quy tắc Cramer.",
      sections: [
        {
          heading: "I. Tìm A^{-1} bằng phương pháp Gauss–Jordan",
          points: [
            "Lập ma trận khối [A | I] và dùng 3 phép biến đổi sơ cấp theo hàng đưa về [I | A^{-1}].",
            "Ba phép biến đổi sơ cấp: đổi chỗ hai hàng; nhân một hàng với số khác 0; cộng/trừ bội của hàng khác vào một hàng."
          ],
          formulas: [
            "[A | I]  --Gauss-Jordan-->  [I | A^{-1}]"
          ],
          examples: [
            "Tìm nghịch đảo của A = [[0, 1, 2], [2, 3, 3], [4, 4, 4]] bằng cả công thức phần phụ đại số và Gauss–Jordan."
          ]
        },
        {
          heading: "II. Ba dạng biểu diễn hệ PTTT & Quy tắc Cramer",
          points: [
            "Dạng hàng: m phương trình n ẩn a_i1 x_1 + ... + a_in x_n = b_i.",
            "Dạng phương trình vector (cột): x_1 v_1 + x_2 v_2 + ... + x_n v_n = b. Hệ có nghiệm ⇔ b là tổ hợp tuyến tính của các cột v_j.",
            "Dạng ma trận: Ax = b (thuần nhất khi b = 0), ma trận mở rộng [A | b].",
            "Hệ Cramer (A vuông cấp n, det(A) ≠ 0) có nghiệm duy nhất x_j = det(A_j) / det(A), với A_j thay cột j của A bằng b."
          ],
          formulas: [
            "Ax = b  ⇔  x_1 v_1 + ... + x_n v_n = b",
            "x_j = det(A_j) / det(A)   (det(A) ≠ 0)"
          ],
          examples: [
            "Hệ 3x_1 - 4x_2 - 4x_3 = 4; 2x_1 + 3x_2 - x_3 = 1; x_1 - 10x_2 + 2x_3 = 0 có det(A) = 100 ⇒ nghiệm duy nhất (0.32; -0.1; -0.66)."
          ]
        }
      ]
    },
    {
      id: "bai-04",
      order: 4,
      topicId: "linear-systems",
      title: "Bài 4: Hệ phương trình tuyến tính (tiếp)",
      hours: "Tiết 10–13",
      summary: "Ma trận bậc thang, hạng của ma trận r(A), định lý Kronecker–Capelli và giải hệ phương trình tuyến tính bất kỳ bằng phép khử Gauss–Jordan.",
      sections: [
        {
          heading: "I. Hạng của ma trận & Định lý Kronecker–Capelli",
          points: [
            "Ma trận bậc thang: các hàng toàn 0 nằm dưới cùng; phần tử khác 0 đầu tiên (trụ) của hàng dưới nằm bên phải trụ của hàng trên.",
            "Hạng r(A) là số phần tử trụ của ma trận bậc thang U thu được từ A. Luôn có r(A) = r(A^T) ≤ min{m, n}.",
            "Định lý Kronecker–Capelli: Hệ Ax = b có nghiệm ⇔ r(A) = r([A | b]) = r.",
            "Nếu r = n (không có biến tự do): nghiệm duy nhất. Nếu r < n (có n − r biến tự do): vô số nghiệm."
          ],
          formulas: [
            "Hệ Ax = b có nghiệm ⇔ r(A) = r([A | b])",
            "r = n ⇒ nghiệm duy nhất;   r < n ⇒ vô số nghiệm"
          ],
          examples: [
            "Biện luận hạng ma trận A = [[1, -1, a], [-2, -2a, 1], [a, 1, a^2]]: r(A) = 3 khi a ≠ -1 và a ≠ -1/2; r(A) = 2 khi a = -1 hoặc a = -1/2."
          ]
        },
        {
          heading: "II. Giải hệ bất kỳ bằng khử Gauss–Jordan",
          points: [
            "Biến đổi [A | b] → [U | b'] với U bậc thang.",
            "Xác định r biến trụ và n − r biến tự do; chuyển biến tự do sang vế phải và thế ngược từ dưới lên."
          ],
          formulas: [
            "[A | b]  --Gauss-Jordan-->  [U | b']"
          ],
          examples: [
            "Hệ bậc thang x_1 - x_2 + x_3 - x_4 = 2; -x_2 + 4x_3 - x_4 = 2; x_4 = -1 có nghiệm tổng quát (3x_3; -1 + 4x_3; x_3; -1) với x_3 ∈ R."
          ]
        }
      ]
    },
    {
      id: "bai-05",
      order: 5,
      topicId: "subspaces",
      title: "Bài 5: Không gian véc tơ và không gian con",
      hours: "Tiết 14–16",
      summary: "Định nghĩa không gian vector với 8 tiên đề, không gian con và bốn không gian con cơ bản của ma trận A: C(A), N(A), C(A^T), N(A^T).",
      sections: [
        {
          heading: "I. Không gian véc tơ & Không gian con",
          points: [
            "Không gian vector V gồm phép cộng u + v và nhân vô hướng cv thỏa mãn 8 tiên đề (giao hoán, kết hợp, phần tử 0, phần tử đối, phân phối...).",
            "Ví dụ chuẩn: R^n, không gian ma trận Mat(m×n; R), không gian đa thức P_n[x].",
            "Tập con khác rỗng W ⊂ V là không gian con ⇔ đóng với phép cộng (u, v ∈ W ⇒ u + v ∈ W) và đóng với phép nhân vô hướng (c ∈ R, v ∈ W ⇒ cv ∈ W)."
          ],
          formulas: [
            "W là không gian con ⇔ 0 ∈ W,  u + v ∈ W,  cv ∈ W"
          ],
          examples: [
            "Các không gian con của R^3 gồm: {0}, đường thẳng qua gốc O, mặt phẳng qua gốc O, và chính R^3.",
            "Tập W = {(-2, y, z)} không phải không gian con của R^3 vì không chứa vector 0."
          ]
        },
        {
          heading: "II. Bốn không gian con của ma trận A_{m×n}",
          points: [
            "Không gian cột C(A) = span{v_1, ..., v_n} ⊂ R^m: tập mọi tổ hợp tuyến tính các cột của A.",
            "Không gian nghiệm (hạt nhân) N(A) = {x ∈ R^n | Ax = 0} ⊂ R^n.",
            "Không gian hàng C(A^T) ⊂ R^n và không gian nghiệm trái N(A^T) ⊂ R^m."
          ],
          formulas: [
            "C(A) ⊂ R^m,   N(A) ⊂ R^n,   C(A^T) ⊂ R^n,   N(A^T) ⊂ R^m"
          ],
          examples: [
            "Với A = [[1, 1, -3], [2, 2, -6]], C(A) là đường thẳng sinh bởi (1, 2)^T trong R^2; N(A) là mặt phẳng x_1 + x_2 - 3x_3 = 0 trong R^3."
          ]
        }
      ]
    },
    {
      id: "bai-06",
      order: 6,
      topicId: "subspaces",
      title: "Bài 6: Cơ sở và số chiều của không gian véc tơ",
      hours: "Tiết 17–19",
      summary: "Độc lập tuyến tính, phụ thuộc tuyến tính, tập sinh, cơ sở và số chiều dim(V) của không gian vector.",
      sections: [
        {
          heading: "I. Độc lập tuyến tính (ĐLTT) & Phụ thuộc tuyến tính (PTTT)",
          points: [
            "Hệ {v_1, ..., v_n} ĐLTT nếu x_1 v_1 + ... + x_n v_n = 0 ⇒ x_1 = ... = x_n = 0.",
            "Trong R^m, hệ n vector ĐLTT ⇔ r([v_1 ... v_n]) = n. Nếu n > m thì hệ luôn PTTT.",
            "Nếu A = [v_1 ... v_n] vuông cấp n: các cột ĐLTT ⇔ |A| ≠ 0 ⇔ r(A) = n."
          ],
          formulas: [
            "r([v_1 ... v_n]) = n  ⇔  hệ ĐLTT"
          ],
          examples: [
            "Hệ {(1, 0)^T, (1, 1)^T} ĐLTT vì det = 1 ≠ 0; hệ {(1, -1)^T, (-2, 2)^T} PTTT vì v_2 = -2v_1."
          ]
        },
        {
          heading: "II. Tập sinh, Cơ sở và Số chiều",
          points: [
            "Tập {v_1, ..., v_n} là cơ sở của V nếu vừa là tập sinh của V vừa ĐLTT.",
            "Mọi cơ sở của cùng một không gian vector V đều có cùng số phần tử, gọi là số chiều dim(V).",
            "dim(R^n) = n; dim({0}) = 0. Cơ sở chính tắc của R^n là {e_1, ..., e_n}."
          ],
          formulas: [
            "dim(R^n) = n,   dim(C(A)) = r(A),   dim(N(A)) = n - r(A)"
          ],
          examples: [
            "Tập {v_1, ..., v_n} ⊂ R^n là cơ sở của R^n ⇔ det[v_1 ... v_n] ≠ 0."
          ]
        }
      ]
    },
    {
      id: "bai-07",
      order: 7,
      topicId: "subspaces",
      title: "Bài 7: Tính trực giao. Cơ sở trực giao",
      hours: "Tiết 20–23",
      summary: "Tích vô hướng, tính trực giao của hai không gian con, phần bù trực giao V^⊥, ma trận trực giao Q và phương pháp trực giao hóa Gram–Schmidt.",
      sections: [
        {
          heading: "I. Tính trực giao & Phần bù trực giao",
          points: [
            "Tích vô hướng u·v = u^T v = Σ x_i y_i; chuẩn Euclid ||u|| = √(u^T u); v ⊥ w ⇔ v^T w = 0.",
            "Hai không gian con V ⊥ W ⇔ v^T w = 0 với mọi v ∈ V, w ∈ W (khi đó V ∩ W = {0}).",
            "Định lý cơ bản (phần 2): C(A) ⊥ N(A^T) trong R^m và N(A) ⊥ C(A^T) trong R^n; hơn nữa N(A)^⊥ = C(A^T) và C(A)^⊥ = N(A^T).",
            "Phần bù trực giao V^⊥ = {w ∈ R^n | w ⊥ v, ∀v ∈ V}, luôn có (V^⊥)^⊥ = V."
          ],
          formulas: [
            "C(A)^⊥ = N(A^T),   N(A)^⊥ = C(A^T)"
          ],
          examples: [
            "Với S = {(x, y, z) ∈ R^3 | x + y + z = 0}, phần bù trực giao S^⊥ là đường thẳng sinh bởi (1, 1, 1)^T."
          ]
        },
        {
          heading: "II. Cơ sở trực chuẩn, Ma trận trực giao & Gram–Schmidt",
          points: [
            "Tập trực giao gồm các vector khác 0 luôn ĐLTT; chuẩn hóa u_i = v_i / ||v_i|| cho tập trực chuẩn.",
            "Ma trận vuông Q có các cột trực chuẩn gọi là ma trận trực giao: Q^T Q = I ⇔ Q^{-1} = Q^T.",
            "Trực giao hóa Gram–Schmidt biến hệ ĐLTT {v_1, ..., v_k} thành hệ trực giao {u_1, ..., u_k}."
          ],
          formulas: [
            "Q^T Q = I  ⇔  Q^{-1} = Q^T",
            "u_1 = v_1;   u_k = v_k - Σ_{j<k} ((u_j^T v_k)/(u_j^T u_j)) u_j"
          ],
          examples: [
            "Ma trận quay Q = [[cos θ, -sin θ], [sin θ, cos θ]] là ma trận trực giao."
          ]
        }
      ]
    },
    {
      id: "bai-08",
      order: 8,
      topicId: "linear-maps",
      title: "Bài 8: Phép chiếu và ứng dụng",
      hours: "Tiết 24–26",
      summary: "Hình chiếu trực giao p của vector b lên không gian cột C(A), ma trận chiếu P và ứng dụng phương pháp bình phương tối thiểu khớp đường thẳng, parabol.",
      sections: [
        {
          heading: "I. Hình chiếu trực giao & Ma trận chiếu",
          points: [
            "Hình chiếu trực giao p = A x̂ của b lên C(A) thỏa mãn sai số e = b − p ⊥ C(A), tức A^T(b − A x̂) = 0.",
            "Phương trình chuẩn (Normal Equation): A^T A x̂ = A^T b.",
            "Khi A^T A khả nghịch: x̂ = (A^T A)^{-1} A^T b, p = P b với ma trận chiếu P = A(A^T A)^{-1} A^T.",
            "Tính chất ma trận chiếu: P^T = P (đối xứng) và P^2 = P (lũy đẳng)."
          ],
          formulas: [
            "A^T A x̂ = A^T b",
            "P = A(A^T A)^{-1} A^T,   P^T = P,   P^2 = P"
          ],
          examples: [
            "Chiếu lên một vector cột a: x̂ = (a^T b)/(a^T a) và P = (a a^T)/(a^T a)."
          ]
        },
        {
          heading: "II. Ứng dụng: Phương pháp bình phương tối thiểu",
          points: [
            "Tìm nghiệm xấp xỉ x̂ của hệ vô nghiệm Ax = b sao cho ||b − Ax|| nhỏ nhất.",
            "Khớp đường thẳng b = C + Dt qua m điểm (t_i, b_i): lập ma trận A gồm cột 1 và cột t_i, giải (A^T A) x̂ = A^T b.",
            "Khớp parabol b = C + Dt + Et^2 qua m điểm: thêm cột t_i^2 vào ma trận A."
          ],
          formulas: [
            "min ||b - Ax||  ⇔  (A^T A) x̂ = A^T b"
          ],
          examples: [
            "Tìm đường thẳng b = C + Dt gần nhất 3 điểm (-1, -3), (0, 8), (2, 2) bằng cách giải hệ chuẩn 2×2."
          ]
        }
      ]
    },
    {
      id: "bai-09",
      order: 9,
      topicId: "linear-maps",
      title: "Bài 9: Ma trận chuyển cơ sở",
      hours: "Tiết 27–29",
      summary: "Tọa độ của vector trong cơ sở bất kỳ, ma trận chuyển cơ sở từ E sang F và công thức liên hệ tọa độ giữa hai cơ sở.",
      sections: [
        {
          heading: "I. Tọa độ của vector & Ma trận chuyển cơ sở",
          points: [
            "Nếu v = c_1 v_1 + ... + c_n v_n trong cơ sở E = {v_1, ..., v_n} thì tọa độ của v trong E là [v]_E = (c_1, ..., c_n)^T.",
            "Ma trận chuyển cơ sở từ E = {u_1, ..., u_n} sang F = {v_1, ..., v_n} là C = [[v_1]_E ... [v_n]_E] = [u_1 ... u_n]^{-1} [v_1 ... v_n].",
            "C luôn khả nghịch và C^{-1} là ma trận chuyển cơ sở từ F sang E."
          ],
          formulas: [
            "C = [u_1 ... u_n]^{-1} [v_1 ... v_n]",
            "[v]_E = C [v]_F   ⇔   [v]_F = C^{-1} [v]_E"
          ],
          examples: [
            "Nếu E và F là hai cơ sở trực chuẩn của R^n thì ma trận chuyển cơ sở C là ma trận trực giao (C^{-1} = C^T)."
          ]
        }
      ]
    },
    {
      id: "bai-10",
      order: 10,
      topicId: "linear-maps",
      title: "Bài 10: Ánh xạ tuyến tính",
      hours: "Tiết 30–33",
      summary: "Định nghĩa và tính chất ánh xạ tuyến tính, tập ảnh Im(T), hạt nhân Ker(T), định lý số chiều và ma trận chính tắc của ánh xạ tuyến tính.",
      sections: [
        {
          heading: "I. Khái niệm, Ảnh (Im T) và Hạt nhân (Ker T)",
          points: [
            "T : V → W là ánh xạ tuyến tính ⇔ T(av + bu) = aT(v) + bT(u) với mọi a, b ∈ R và u, v ∈ V.",
            "Tính chất: T(0) = 0; T(-v) = -T(v).",
            "Im(T) = {T(v) | v ∈ V} là không gian con của W; Ker(T) = {v ∈ V | T(v) = 0} là không gian con của V.",
            "Định lý số chiều (Rank–Nullity): dim(Im T) + dim(Ker T) = dim(V)."
          ],
          formulas: [
            "T(av + bu) = aT(v) + bT(u)",
            "dim(Im T) + dim(Ker T) = dim(V)"
          ],
          examples: [
            "Phép đối xứng qua trục Ox: (x, y) ↦ (x, -y) và phép quay là ánh xạ tuyến tính; (x, y) ↦ (x^2, y, 0) không tuyến tính."
          ]
        },
        {
          heading: "II. Ma trận của ánh xạ tuyến tính",
          points: [
            "Ma trận chính tắc của T : R^n → R^m là A = [T(e_1) ... T(e_n)], khi đó T(v) = Av.",
            "Liên hệ: Im(T) = C(A) và Ker(T) = N(A).",
            "T : R^n → R^n khả nghịch ⇔ A khả nghịch, và ma trận chính tắc của T^{-1} là A^{-1}."
          ],
          formulas: [
            "A = [T(e_1)  T(e_2)  ...  T(e_n)],   T(v) = Av"
          ],
          examples: [
            "T(x_1, x_2, x_3) = (x_1 + 2x_3, -x_2, x_1 - x_3) có ma trận chính tắc A = [[1, 0, 2], [0, -1, 0], [1, 0, -1]]."
          ]
        }
      ]
    },
    {
      id: "bai-11",
      order: 11,
      topicId: "eigenvalues",
      title: "Bài 11: Giá trị riêng và vectơ riêng",
      hours: "Tiết 34–37",
      summary: "Đa thức đặc trưng |A − λI| = 0, không gian riêng N(A − λI), vết và định thức theo trị riêng, chéo hóa ma trận S^{-1}AS = Λ và tính lũy thừa A^k.",
      sections: [
        {
          heading: "I. Giá trị riêng & Vectơ riêng",
          points: [
            "Số λ là giá trị riêng của A nếu tồn tại v ≠ 0 sao cho Av = λv ⇔ (A − λI)v = 0 có nghiệm khác 0 ⇔ |A − λI| = 0.",
            "Vết Tr(A) = Σ a_ii = Σ λ_i và det(A) = Π λ_i.",
            "Nếu A có trị riêng λ ứng với v thì f(A) có trị riêng f(λ) ứng với v; A^k có trị riêng λ^k; A^{-1} có trị riêng λ^{-1}."
          ],
          formulas: [
            "|A - λI| = 0,   (A - λI)v = 0",
            "Tr(A) = λ_1 + ... + λ_n,   det(A) = λ_1 · ... · λ_n"
          ],
          examples: [
            "Ma trận A = [[2, 1], [0, 1]] có trị riêng λ_1 = 2, λ_2 = 1."
          ]
        },
        {
          heading: "II. Chéo hóa ma trận & Lũy thừa A^k",
          points: [
            "A vuông cấp n chéo hóa được ⇔ A có đủ n vector riêng ĐLTT v_1, ..., v_n.",
            "Nếu A có n trị riêng thực phân biệt thì chắc chắn chéo hóa được.",
            "Đặt S = [v_1 ... v_n] và Λ = diag(λ_1, ..., λ_n) ⇒ S^{-1}AS = Λ ⇒ A^k = S Λ^k S^{-1}."
          ],
          formulas: [
            "S^{-1} A S = Λ  ⇒  A^k = S Λ^k S^{-1}"
          ],
          examples: [
            "Ma trận A = [[1, 0], [1, 1]] chỉ có trị riêng kép λ = 1 với 1 vector riêng ĐLTT nên không chéo hóa được."
          ]
        }
      ]
    },
    {
      id: "bai-12",
      order: 12,
      topicId: "eigenvalues",
      title: "Bài 12: Ma trận đối xứng, đồng dạng & xác định dương",
      hours: "Tiết 38–41",
      summary: "Phân tích trực giao ma trận đối xứng A = QΛQ^T, ma trận đồng dạng B = M^{-1}AM và các tiêu chuẩn nhận biết ma trận xác định dương.",
      sections: [
        {
          heading: "I. Ma trận đối xứng & Ma trận đồng dạng",
          points: [
            "Ma trận thực đối xứng (A = A^T) luôn có mọi trị riêng thực và chéo hóa trực giao được: A = Q Λ Q^T với Q^{-1} = Q^T.",
            "Với mọi ma trận thực A_{m×n}, cả A^T A và A A^T đều là ma trận đối xứng.",
            "Hai ma trận A, B đồng dạng nếu tồn tại M khả nghịch sao cho B = M^{-1}AM (tương đương MA = BM).",
            "Hai ma trận đồng dạng có cùng: trị riêng, vết Tr, định thức det, hạng r, và số vector riêng ĐLTT."
          ],
          formulas: [
            "A = Q Λ Q^T   (A đối xứng, Q trực giao)",
            "B = M^{-1} A M   (A, B đồng dạng)"
          ],
          examples: [
            "A = [[1, 2], [3, 4]] và B = [[-2, -4], [3, 7]] đồng dạng qua M = [[1, 1], [0, 1]]."
          ]
        },
        {
          heading: "II. Ma trận xác định dương",
          points: [
            "A xác định dương nếu x^T A x > 0 với mọi x ≠ 0 (bán xác định dương nếu ≥ 0; xác định âm nếu < 0).",
            "Với ma trận đối xứng A, 4 điều kiện tương đương: (1) A xác định dương; (2) Mọi trị riêng > 0; (3) Mọi trụ Gauss > 0; (4) Mọi định thức con chính cấp 1..n đều > 0 (tiêu chuẩn Sylvester)."
          ],
          formulas: [
            "x^T A x > 0 (∀x ≠ 0)  ⇔  λ_i > 0  ⇔  Δ_1, ..., Δ_n > 0"
          ],
          examples: [
            "A = [[1, 2], [2, 15]] có Δ_1 = 1 > 0 và Δ_2 = 11 > 0 nên xác định dương."
          ]
        }
      ]
    },
    {
      id: "bai-13",
      order: 13,
      topicId: "eigenvalues",
      title: "Bài 13: Phân tích SVD & Ma trận giả nghịch đảo",
      hours: "Tiết 42–45",
      summary: "Phân tích giá trị suy biến A = UΣV^T cho mọi ma trận m×n, liên hệ 4 không gian con, các bước tìm SVD và ma trận giả nghịch đảo Moore–Penrose A^+.",
      sections: [
        {
          heading: "I. Phân tích SVD (Singular Value Decomposition)",
          points: [
            "Mọi ma trận A_{m×n} (không cần vuông) đều phân tích được thành A = U Σ V^T với U_{m×m}, V_{n×n} trực giao và Σ_{m×n} chứa các giá trị suy biến σ_1 ≥ σ_2 ≥ ... ≥ 0 trên đường chéo.",
            "Các σ_i = √λ_i với λ_i là trị riêng dương của A^T A (và A A^T).",
            "Liên hệ 4 không gian con (r = r(A)): r cột đầu của U là cơ sở trực chuẩn của C(A); m − r cột cuối của U là cơ sở trực chuẩn của N(A^T); r cột đầu của V là cơ sở trực chuẩn của C(A^T); n − r cột cuối của V là cơ sở trực chuẩn của N(A)."
          ],
          formulas: [
            "A_{m×n} = U_{m×m} Σ_{m×n} V_{n×n}^T",
            "σ_i = √λ_i(A^T A),   A v_i = σ_i u_i"
          ],
          examples: [
            "A = [[1, 1, 1], [1, 1, 1]] có σ_1 = √6, r(A) = 1."
          ]
        },
        {
          heading: "II. Chéo hóa tổng quát & Ma trận giả nghịch đảo A^+",
          points: [
            "Dạng chéo hóa tổng quát: U^{-1} A V = Σ.",
            "Ma trận giả nghịch đảo A^+ = V Σ^+ U^T, trong đó Σ^+ cỡ n×m có phần tử đường chéo 1/σ_ii nếu σ_ii > 0 và 0 ở các vị trí còn lại."
          ],
          formulas: [
            "A^+ = V Σ^+ U^T"
          ],
          examples: [
            "Dùng SVD để nén dữ liệu, giảm chiều và giải bài toán bình phương tối thiểu khi A^T A suy biến."
          ]
        }
      ]
    }
  ];
})();
