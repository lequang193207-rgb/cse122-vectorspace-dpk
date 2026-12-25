(function () {
  'use strict';
  const root = document.getElementById('course-workflow');
  if (!root) return;
  const view = root.dataset.view;
  const student = view === 'lesson';
  const user = window.LinearAuth.requireRole(student ? ['student'] : ['teacher', 'admin']);
  if (!user) return;
  const key = 'vectorspace_public_demo_workflows_v1';
  const state = JSON.parse(localStorage.getItem(key) || 'null') || { lessons:[], questions:[], tasks:[], submissions:[] };
  const id = () => crypto.randomUUID();
  const save = () => localStorage.setItem(key, JSON.stringify(state));
  if (!state.sampleLessonsAdded) {
    const owner = 'demo-teacher';
    const examples = [
      {
        key: 'vector-sum',
        lesson: 'Cộng vector và quy tắc hình bình hành',
        body: 'Mục tiêu: Tính tổng hai vector trong ℝ² và giải thích kết quả bằng hình bình hành.\n\nCộng các tọa độ tương ứng: nếu u = (a, b) và v = (c, d) thì u + v = (a + c, b + d). Khi đặt chung gốc, u + v là đường chéo của hình bình hành dựng từ u và v.\n\nVí dụ: u = (3, 1), v = (1, 2). Khi đó u + v = (4, 3). Vẽ hai vector từ gốc tọa độ rồi dựng đường song song qua hai đầu mút để kiểm tra.',
        task: 'Bài tập 1: Cộng hai vector trong ℝ²',
        instructions: 'Trình bày phép tính theo từng tọa độ và mô tả cách dựng hình bình hành để kiểm tra.',
        prompt: 'Cho u = (2, −1), v = (−1, 3). Tính u + v và xác định tọa độ đầu mút của vector tổng khi đặt gốc tại O.',
        answer: 'u + v = (2 − 1, −1 + 3) = (1, 2). Đầu mút là (1, 2); đó cũng là giao điểm của hai đường song song với hai cạnh tương ứng của hình bình hành.'
      },
      {
        key: 'gauss-system',
        lesson: 'Giải hệ hai phương trình bằng khử Gauss',
        body: 'Mục tiêu: Lập ma trận mở rộng, dùng phép biến đổi hàng để khử một ẩn và thế ngược.\n\nVí dụ: x + y = 5 và 2x + 3y = 13. Viết hai hàng mở rộng [1, 1 | 5] và [2, 3 | 13]. Thay hàng 2 bằng hàng 2 trừ 2 lần hàng 1 để được [0, 1 | 3]. Vậy y = 3; thế vào hàng 1 được x = 2.\n\nKiểm tra: 2 + 3 = 5 và 2·2 + 3·3 = 13.',
        task: 'Bài tập 2: Khử Gauss từng bước',
        instructions: 'Viết ma trận mở rộng, ghi rõ phép biến đổi hàng và thế nghiệm vào cả hai phương trình để kiểm tra.',
        prompt: 'Giải hệ x + 2y = 7 và 3x + 4y = 17 bằng khử Gauss.',
        answer: 'Thay R₂ bằng R₂ − 3R₁ để được [0, −2 | −4], suy ra y = 2 và x = 3. Kiểm tra: 3 + 4 = 7 và 9 + 8 = 17.'
      }
    ];
    for (const example of examples) {
      const lesson = 'sample-lesson-' + example.key;
      state.lessons.push({ id: lesson, owner, title: example.lesson, body: example.body, published: true });
      state.questions.push({ id: 'sample-question-' + example.key, owner, prompt: example.prompt, answer: example.answer });
      state.tasks.push({ id: 'sample-task-' + example.key, owner, lesson, title: example.task, instructions: example.instructions, prompt: example.prompt, answer: example.answer });
    }
    state.sampleLessonsAdded = true;
    save();
  }
  if (!state.sampleSubmissionsAdded) {
    const samples = [
      {
        id: 'sample-submission-vector-sum-2', task: 'sample-task-vector-sum', student: 'demo-student-2',
        response: 'u + v = (2 + (−1), −1 + 3) = (1, 2).\nDựng hình bình hành từ hai vector u và v đặt chung gốc O; đường chéo từ O đến điểm (1, 2) chính là vector tổng.',
        score: 8.5,
        feedback: 'Tính đúng tọa độ và mô tả được quy tắc hình bình hành. Nên ghi rõ phép cộng theo từng tọa độ hơn.'
      },
      {
        id: 'sample-submission-gauss-2', task: 'sample-task-gauss-system', student: 'demo-student-2',
        response: 'Ma trận mở rộng:\n[1 2 | 7]\n[3 4 | 17]\nR₂ → R₂ − 3R₁: [0 −2 | −4] nên y = 2. Thế vào R₁: x + 4 = 7 nên x = 3.',
        score: null,
        feedback: ''
      },
      {
        id: 'sample-submission-vector-sum-3', task: 'sample-task-vector-sum', student: 'demo-student-3',
        response: 'Tọa độ tổng: (2 − 1, −1 + 3) = (1, 2). Khi đặt gốc tại O, đầu mút của vector tổng là điểm (1, 2).',
        score: null,
        feedback: ''
      },
      {
        id: 'sample-submission-gauss-3', task: 'sample-task-gauss-system', student: 'demo-student-3',
        response: 'Hệ: x + 2y = 7 và 3x + 4y = 17.\nLấy phương trình 2 trừ 3 lần phương trình 1: −2y = −4 nên y = 2.\nThay y = 2 vào phương trình 1: x = 7 − 4 = 3.\nKiểm tra: 3 + 2·2 = 7 và 3·3 + 4·2 = 17.',
        score: 9.5,
        feedback: 'Trình bày đủ các bước khử, thế ngược và kiểm tra nghiệm. Rất tốt.'
      }
    ];
    samples.forEach(sample => {
      if (!state.submissions.some(s => s.id === sample.id || (s.task === sample.task && s.student === sample.student)) && state.tasks.some(t => t.id === sample.task)) {
        state.submissions.push(sample);
      }
    });
    state.sampleSubmissionsAdded = true;
    save();
  }
  const own = item => user.role === 'admin' || item.owner === user.id;
  const e = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function card(title, host = root) {
    const node = e('section', null, 'card mb-24');
    node.append(e('h2', title, 'mb-12')); host.append(node); return node;
  }
  function field(form, label, name, value, type = 'text') {
    const wrap = e('label', label, 'form-group');
    const input = e(type === 'textarea' ? 'textarea' : 'input', null, 'form-input');
    if (type !== 'textarea') input.type = type;
    input.name = name; input.value = value == null ? '' : value; input.required = true;
    if (type === 'textarea') input.rows = 4;
    input.maxLength = type === 'textarea' ? 12000 : 200;
    wrap.append(input); form.append(wrap); return input;
  }
  function button(host, text, action) {
    const b = e('button', text, 'btn btn-primary btn-sm');
    b.type = action ? 'button' : 'submit';
    if (action) b.addEventListener('click', action);
    host.append(b); return b;
  }
  function form(host, text, apply) {
    const node = e('form', null, 'mt-12'); host.append(node);
    node.addEventListener('submit', event => {
      event.preventDefault();
      const data = Object.fromEntries(Array.from(new FormData(node), ([k,v]) => [k,v.trim()]));
      if (Object.values(data).some(value => !value)) { window.LinearUI.toast('Điền đầy đủ thông tin.'); return; }
      apply(data); save(); render(); window.LinearUI.toast(text);
    });
    return node;
  }
  function link(host, text, href) { const a = e('a', text, 'btn btn-glass btn-sm'); a.href = href; host.append(a); }
  function select(form, title, name, items) {
    const label = e('label', title, 'form-group'); const s = e('select', null, 'form-input'); s.name = name;
    items.forEach(([value,text]) => { const option = e('option',text); option.value = value; s.append(option); });
    label.append(s); form.append(label);
  }
  function paragraph(host, text) { const p = e('p', text, 'text-soft mb-12'); p.style.whiteSpace = 'pre-wrap'; host.append(p); }
  let editing = null;
  let editingQuestion = null;
  const completions = state.completedLectures || (state.completedLectures = {});
  function render() {
    root.replaceChildren();
    const titles = {editor:'Soạn bài giảng', assignment:'Quản lý bài tập', lesson:'Giáo trình số', grading:'Chấm bài đã nộp'};
    const heading = e('h1', titles[view], 'section-title mb-12');
    root.append(heading);
    if (student) paragraph(root,'Bài giảng và bài tập Đại số tuyến tính theo từng chương.');
    else {
      heading.classList.add('role-art', 'role-teacher');
      paragraph(root,'Dữ liệu được lưu trên trình duyệt này. Đổi vai trò trên cùng trình duyệt để thử luồng học và chấm bài.');
    }
    if (view === 'editor') {
      const item = state.lessons.find(l => l.id === editing && own(l));
      const box = card(item ? 'Sửa bài giảng' : 'Tạo bài giảng');
      const f = form(box,'Đã lưu bài giảng.', data => {
        if (item) Object.assign(item,data);
        else state.lessons.push(Object.assign(data,{id:id(),owner:user.id,published:false}));
        editing = null;
      });
      field(f,'Tiêu đề','title',item?.title); field(f,'Nội dung bài học','body',item?.body,'textarea');
      select(f,'Công cụ thực hành kèm bài giảng','activity', [['none','Không đính kèm'],['matrix','Luyện ma trận từng bước'],['vectors','Mô phỏng vector']]);
      f.elements.activity.value = item?.activity || 'none';
      button(f,'Lưu bài giảng');
      if (item) button(box,'Hủy chỉnh sửa',() => { editing=null; render(); });
      const list = card('Bài giảng đã tạo');
      const lessons = state.lessons.filter(own);
      if (!lessons.length) paragraph(list,'Chưa có bài giảng.');
      lessons.forEach(l => {
        const row=e('div',null,'mt-12'); list.append(row); paragraph(row,l.title + ' — ' + (l.published ? 'Đã xuất bản' : 'Bản nháp'));
        button(row,'Sửa',() => { editing=l.id; render(); root.querySelector('input').focus(); });
        button(row,l.published ? 'Ẩn bài giảng' : 'Xuất bản',() => { l.published=!l.published; save(); render(); });
      });
      const bank=card('Ngân hàng câu hỏi');
      const question = state.questions.find(q => q.id === editingQuestion && own(q) && !q.archived);
      const qForm=form(bank,'Đã lưu câu hỏi.', data => {
        if (question) Object.assign(question,data);
        else state.questions.push(Object.assign(data,{id:id(),owner:user.id}));
        editingQuestion = null;
      });
      field(qForm,'Câu hỏi tự luận','prompt',question?.prompt,'textarea'); field(qForm,'Đáp án gợi ý cho giảng viên','answer',question?.answer,'textarea'); button(qForm,'Lưu câu hỏi');
      if (question) button(bank,'Hủy sửa câu hỏi',() => { editingQuestion=null; render(); });
      const questions = state.questions.filter(own);
      if (!questions.length) paragraph(bank,'Chưa có câu hỏi.');
      questions.forEach(q => {
        const row=e('div',null,'mt-12'); bank.append(row);
        paragraph(row,q.prompt + (q.archived ? ' — Đã lưu trữ' : ''));
        if (!q.archived) button(row,'Sửa câu hỏi',() => { editingQuestion=q.id; render(); root.querySelector('[name="prompt"]').focus(); });
        button(row,q.archived ? 'Khôi phục câu hỏi' : 'Lưu trữ câu hỏi',() => { q.archived=!q.archived; if (editingQuestion===q.id) editingQuestion=null; save(); render(); });
      });
      link(bank,'Đến trang giao bài','assignment-manager.html');
    } else if (view === 'assignment') {
      const task = state.tasks.find(t => t.id === editing && own(t) && !t.closed && !state.submissions.some(s => s.task === t.id));
      const box=card(task ? 'Sửa bài tập' : 'Giao bài tập cho sinh viên');
      const lessons=state.lessons.filter(l => own(l) && (l.published || l.id === task?.lesson));
      if (!lessons.length) { paragraph(box,'Cần xuất bản ít nhất một bài giảng trước khi giao bài.'); link(box,'Soạn bài giảng','lesson-editor.html'); }
      else {
        const f=form(box,task ? 'Đã cập nhật bài tập.' : 'Đã giao bài tập.', data => {
          const question=state.questions.find(q => q.id === data.question && own(q) && !q.archived);
          const next={lesson:data.lesson,title:data.title,instructions:data.instructions};
          if (data.question !== 'keep') Object.assign(next,{prompt:question?.prompt || '',answer:question?.answer || ''});
          if (task) Object.assign(task,next);
          else state.tasks.push({...next,id:id(),owner:user.id});
          editing=null;
        });
        field(f,'Tên bài tập','title',task?.title); select(f,'Bài học','lesson',lessons.map(l => [l.id,l.title]));
        if (task) f.elements.lesson.value=task.lesson;
        field(f,'Yêu cầu','instructions',task?.instructions,'textarea');
        select(f,'Câu hỏi từ ngân hàng','question',[...(task ? [['keep','Giữ câu hỏi hiện tại']] : []),['none','Không đính kèm'],...state.questions.filter(q=>own(q) && !q.archived).map(q=>[q.id,q.prompt])]);
        button(f,task ? 'Lưu thay đổi' : 'Giao bài');
        if (task) button(box,'Hủy chỉnh sửa',() => { editing=null; render(); });
      }
      const list=card('Bài tập đã giao');
      const tasks=state.tasks.filter(own);
      if (!tasks.length) paragraph(list,'Chưa giao bài tập.');
      tasks.forEach(t=>{
        const row=e('div',null,'mt-12'); list.append(row);
        const count=state.submissions.filter(s=>s.task===t.id).length;
        paragraph(row,t.title + ' — ' + (t.closed ? 'Đã đóng' : 'Đang nhận bài') + ' · ' + count + ' lượt nộp');
        if (!t.closed && !count) button(row,'Sửa bài tập',() => { editing=t.id; render(); root.querySelector('[name="title"]').focus(); });
        button(row,t.closed ? 'Mở lại bài tập' : 'Đóng bài tập',() => { t.closed=!t.closed; if (editing===t.id) editing=null; save(); render(); });
      });
      link(list,'Xem bài đã nộp','grading.html');
    } else if (student) {
      const lectures = window.LinearAPI && typeof window.LinearAPI.getLectures === 'function' ? window.LinearAPI.getLectures() : [];
      if (lectures.length) {
        const params = new URLSearchParams(window.location.search);
        const activeId = params.get('lecture') || lectures[0].id;
        const activeLecture = lectures.find(l => l.id === activeId) || lectures[0];
        const lecCard = card('Đại số tuyến tính');
        lecCard.classList.add('textbook-card');
        const learned = new Set(completions[user.id] || []);
        const contents = e('details', null, 'textbook-contents');
        contents.open = !params.has('lecture');
        const summary = e('summary');
        const updateSummary = () => { summary.textContent = 'Mục lục · Đã học ' + lectures.filter(l => learned.has(l.id)).length + '/' + lectures.length + ' bài'; };
        updateSummary();
        contents.append(summary);
        const list = e('ol', null, 'textbook-list');
        lectures.forEach(l => {
          const row = e('li');
          const entry = e('a', null, 'textbook-entry');
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('lecture', l.id);
          nextUrl.hash = '';
          entry.href = nextUrl.href;
          if (l.id === activeLecture.id) entry.setAttribute('aria-current', 'true');
          entry.append(e('span', l.title), e('span', learned.has(l.id) ? 'Đã học · ' + l.hours : l.hours, 'text-soft'));
          row.append(entry); list.append(row);
        });
        contents.append(list);
        lecCard.append(contents);
        const lectureHeading = e('h3', activeLecture.title, 'mb-12 chapter-art');
        lectureHeading.dataset.topic = activeLecture.topicId || 'vectors';
        lecCard.append(lectureHeading);
        paragraph(lecCard, activeLecture.summary);
        (activeLecture.sections || []).forEach(sec => {
          const secBox = e('div', null, 'card mb-12');
          secBox.append(e('h4', sec.heading, 'mb-12'));
          (sec.points || []).forEach(pt => paragraph(secBox, '• ' + pt));
          if (sec.formulas && sec.formulas.length) {
            paragraph(secBox, 'Công thức trọng tâm:\n' + sec.formulas.join('\n'));
          }
          if (sec.examples && sec.examples.length) {
            paragraph(secBox, 'Ví dụ:\n' + sec.examples.join('\n'));
          }
          lecCard.append(secBox);
        });
        const controls = e('div', null, 'flex-row');
        lecCard.append(controls);
        link(controls, 'Mở mô phỏng 3D liên quan', 'vector-visual.html?topic=' + encodeURIComponent(activeLecture.topicId || 'vectors'));
        link(controls, 'Luyện ma trận', 'matrix-practice.html#lab-matrix-board');
        const mark = button(controls, 'Đã học bài này', () => {
          if (learned.has(activeLecture.id)) learned.delete(activeLecture.id);
          else learned.add(activeLecture.id);
          completions[user.id] = [...learned]; save(); updateSummary(); syncMark();
          list.querySelector('[aria-current="true"] span:last-child').textContent = learned.has(activeLecture.id) ? 'Đã học · ' + activeLecture.hours : activeLecture.hours;
        });
        const syncMark = () => mark.setAttribute('aria-pressed', String(learned.has(activeLecture.id)));
        syncMark();
      }
      const lessons=state.lessons.filter(l=>l.published);
      const assigned = e('section', null, 'textbook-assignments');
      assigned.id = 'assigned-work';
      assigned.append(e('h2', 'Bài giảng và bài tập được giao', 'section-title mb-12'));
      root.append(assigned);
      if (!lessons.length) paragraph(assigned,'Chưa có bài giảng được giao. Bạn có thể học giáo trình ở trên hoặc mở phòng Lab 3D.');
      link(assigned,'Phòng Lab 3D','student-lesson.html');
      lessons.forEach(l => {
        const box=card(l.title, assigned); paragraph(box,l.body);
        if (l.activity === 'matrix' || (l.activity == null && l.id === 'sample-lesson-gauss-system')) {
          link(box,'Luyện ma trận từng bước','matrix-practice.html#lab-matrix-board');
        } else if (l.activity === 'vectors' || (l.activity == null && l.id === 'sample-lesson-vector-sum')) {
          link(box,'Mở mô phỏng vector','vector-visual.html?topic=vectors');
        }
        state.tasks.filter(t=>t.lesson===l.id).forEach(t=>{
          const part=card(t.title,box); paragraph(part,t.instructions); if (t.prompt) paragraph(part,t.prompt);
          const submitted=state.submissions.find(s=>s.task===t.id && s.student===user.id);
          if (!submitted && t.closed) {
            paragraph(part,'Bài tập đã đóng, không nhận bài mới.');
          } else if (!submitted) {
            const f=form(part,'Đã nộp bài.', data=>state.submissions.push({id:id(),task:t.id,student:user.id,response:data.response}));
            field(f,'Bài làm','response','','textarea'); button(f,'Nộp bài');
          } else {
            paragraph(part,'Bài đã nộp: '+submitted.response);
            paragraph(part,submitted.score == null ? 'Đang chờ chấm.' : 'Điểm: '+submitted.score+'/10 · Nhận xét: '+submitted.feedback);
          }
        });
      });
    } else {
      link(root,'Chấm bài thực hành Lab','teacher-skill-grading.html');
      const items=state.submissions.map(s=>[s,state.tasks.find(t=>t.id===s.task)]).filter(([,t])=>t && own(t));
      if (items.length) {
        const pendingCount = items.filter(([s]) => s.score == null).length;
        paragraph(root, items.length + ' bài đã nộp • ' + pendingCount + ' bài chờ chấm.');
      }
      if (!items.length) paragraph(card('Chưa có bài nộp'),'Các bài sinh viên nộp từ trang Bài học sẽ xuất hiện tại đây.');
      const users=window.LinearAPI.getUsers();
      items.forEach(([s,t])=>{
        const box=card(t.title+' · '+(users.find(u=>u.id===s.student)?.name || 'Sinh viên'));
        box.append(e('span', s.score == null ? 'Chờ chấm' : 'Đã chấm · ' + s.score + '/10', 'badge mb-12 ' + (s.score == null ? 'badge-warn' : 'badge-success')));
        paragraph(box,'Bài làm: '+s.response); if (t.answer) paragraph(box,'Đáp án gợi ý: '+t.answer);
        const f=form(box,'Đã lưu điểm và nhận xét.',data=>{ s.score=Number(data.score); s.feedback=data.feedback; });
        const score=field(f,'Điểm (0–10)','score',s.score,'number'); Object.assign(score,{min:'0',max:'10',step:'0.1'});
        field(f,'Nhận xét','feedback',s.feedback,'textarea'); button(f,'Lưu điểm');
      });
    }
  }
  render();
  if (student && window.location.hash === '#assigned-work') {
    requestAnimationFrame(() => document.getElementById('assigned-work').scrollIntoView());
  }
})();
