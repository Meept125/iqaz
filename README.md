# IQAZ Kids

Nền tảng học tập và phát triển tư duy cho trẻ em — cài đặt tham chiếu (MVP) dựa trên tài liệu
`Bao_cao_dac_ta_phan_mem_IQAZ_Kids.docx`.

Dự án gồm 2 phần độc lập:

- `backend/` — REST API (Node.js + Express), CSDL SQLite dùng module `node:sqlite` có sẵn trong
  Node (không cần cài driver/engine native nào — chạy được ngay trên máy Windows/macOS/Linux
  miễn là có Node >= 22.5).
- `frontend/` — Ứng dụng web (React + Vite), giao diện Child / Parent / Admin.

## Phạm vi đã triển khai (bám theo mục 20 "MVP, lộ trình triển khai" trong tài liệu)

- Đăng ký/đăng nhập, phân quyền PARENT/ADMIN/CONTENT_EDITOR/TEACHER/STUDENT, hồ sơ trẻ (Child Profile)
  tách biệt danh tính phụ huynh (UC-01, FR-001..004, BR-AUTH-01). Khi đăng ký chọn role "Học sinh",
  hệ thống tự tạo hồ sơ trẻ của chính học sinh đó và đăng nhập thẳng vào Home, không cần bước
  "chọn hồ sơ trẻ" (vốn chỉ dành cho tài khoản Phụ huynh quản lý nhiều hồ sơ con).
- **Classroom (Thầy giáo mở lớp, giao bài tập)**: role TEACHER có thể mở Lớp học (mã tham gia 6 ký
  tự để học sinh vào lớp), up "đề" (bộ câu hỏi độc lập không thuộc lesson nào - `exercises.lesson_id`
  NULL, publish ngay khi thêm câu hỏi, không qua workflow duyệt như Admin CMS), và giao bài tập
  (Assignment) gắn một đề với một lớp + hạn nộp. Học sinh tham gia lớp bằng mã, xem danh sách bài
  tập được giao, làm bài qua đúng Question Engine/Attempt lifecycle dùng chung với lesson (tái sử
  dụng nguyên vẹn `services/learning.js` và route `/api/attempts/*`), giáo viên xem roster điểm/trạng
  thái nộp bài theo từng học sinh trong lớp.
  - **Nhập tay câu hỏi bằng form thân thiện, không cần biết JSON cho bất kỳ loại nào**: form
    "+ Thêm câu hỏi" trên trang chi tiết đề có ô nhập riêng cho từng loại câu hỏi (trắc nghiệm chọn
    đáp án đúng bằng nút tròn, sắp xếp thứ tự nhập theo đúng thứ tự rồi hệ thống tự xáo trộn khi
    hiển thị, nối cặp nhập từng cặp trái/phải, xếp chữ thành từ chỉ cần gõ từ đúng, **chọn hình
    ảnh** bấm "📁 Chọn ảnh" cho từng lựa chọn, **nghe và chọn đáp án** bấm "🔊 Chọn file âm thanh"
    tải lên đoạn cần nghe rồi nhập các lựa chọn trả lời bằng chữ). Ảnh/âm thanh được tải lên server
    ngay lúc chọn file, có preview/nghe thử và báo lỗi (sai định dạng/quá dung lượng) ngay trên
    form, không cần dán URL hay biết JSON gì cả. Lưu tại `backend/uploads/`, phục vụ tĩnh qua
    `/uploads/<file>` (endpoint `POST /api/teacher/uploads/image` ≤ 5MB PNG/JPG/WEBP/GIF và
    `POST /api/teacher/uploads/audio` ≤ 10MB MP3/WAV/OGG/M4A/AAC, đều chỉ TEACHER).
  - **Hình/âm thanh minh họa cho đề bài**: ngoài ảnh đáp án của "Chọn hình ảnh" và âm thanh câu hỏi
    của "Nghe và chọn đáp án", form "+ Thêm câu hỏi" còn có 2 mục tùy chọn dùng chung cho MỌI loại
    câu hỏi: "Hình minh họa cho đề bài" và "Âm thanh minh họa cho đề bài" — bấm chọn file từ máy,
    hình/âm thanh hiển thị/phát phía trên đề bài khi học sinh làm bài (không phải một lựa chọn trả
    lời, chỉ để minh họa cho dễ hình dung, ví dụ ảnh/tiếng con vật cho câu "Con vật này kêu thế
    nào?"). Lưu trong `content.prompt_image_url`/`content.prompt_audio_url`, cùng cơ chế upload/
    serve như trên.
  - **Up đề hàng loạt bằng file Excel (khuyến khích) hoặc JSON**: trang "Đề của tôi" (nút "📤 Tải đề
    từ file") cho phép tạo cả một đề mới cùng lúc từ 1 file `.xlsx` theo mẫu
    `docs/sample-de/mau-de-excel.xlsx` (cũng tải được ngay trong app qua link "Tải file Excel mẫu"),
    hoặc file JSON `{title, mode, questions:[...]}`; trang chi tiết một đề (nút "📤 Thêm câu hỏi từ
    file") cho phép thêm hàng loạt câu hỏi vào đề đang có theo cách tương tự. File Excel mẫu có sheet
    "Huong_dan" hướng dẫn tiếng Việt, sheet "Cau_hoi" với các cột sổ xuống (loại câu hỏi, độ khó) và
    5 dòng ví dụ — điền vào, lưu, rồi tải lên, không cần biết JSON. Sau khi đọc file, hệ thống hiển
    thị số câu hỏi hợp lệ + danh sách dòng lỗi (nếu có) để giáo viên xác nhận trước khi thực sự tạo/
    thêm câu hỏi. Có sẵn 5 file đề mẫu JSON ở `docs/sample-de/` (Toán cộng/trừ/nhân chia, Từ vựng
    tiếng Việt, Tư duy logic) đã được kiểm tra hợp lệ với Question Engine, dùng ngay để test hoặc làm
    khung tạo đề mới.
- Learning Map World → Subject → Course → Lesson → Exercise → Question, trạng thái
  LOCKED/AVAILABLE/IN_PROGRESS/COMPLETED tính động theo prerequisite (FR-006..008, BR-LEARN-01..03).
- Question Engine với 7 loại câu hỏi: MULTIPLE_CHOICE, FILL_BLANK, MATCHING, ORDERING, IMAGE_CHOICE,
  AUDIO_CHOICE, WORD_SCRAMBLE (vượt yêu cầu tối thiểu 5 loại của MVP) — chấm điểm hoàn toàn ở server
  (BR-QE-06), versioning câu hỏi khi sửa nội dung đã publish (BR-QE-07, BR-CONTENT-02).
- Attempt lifecycle CREATED→IN_PROGRESS→SUBMITTED→COMPLETED, idempotent submit (BR: TC-001, TC-009).
- Chấm điểm theo công thức mục 8.1 (BaseScore, HintPenalty, TimeBonus, NormalizedScore) và XP theo
  mục 8.2 (bonus lần đầu, bonus không dùng hint, bonus streak, giảm XP khi retry trong ngày).
- Gamification: XP/Level (bảng threshold có version, BR-GAME-02), Streak (BR-GAME-07, TC-007),
  Achievement (ACH_FIRST_LESSON, ACH_STREAK_7, ACH_MATH_90, ACH_NO_HINT).
- Progress Tracking theo skill (rolling accuracy), nhãn "Cần luyện thêm"/"Điểm mạnh" chỉ hiển thị khi
  đủ mẫu tối thiểu (BR-ADAPT-02).
- Adaptive Learning rule-based: `priority = 0.45*weakness + 0.25*recency + 0.20*curriculum_need +
  0.10*engagement` (mục 12.2), có guardrail không gắn nhãn khi thiếu dữ liệu.
- Parent Dashboard: thời gian học, bài hoàn thành, accuracy, streak, điểm mạnh/yếu, đề xuất tuần tới,
  báo "chưa đủ dữ liệu" thay vì suy diễn (UC-06, mục 13).
- IQ Assessment: bài test 18 câu / 6 dimension (LOGIC, VERBAL, VISUAL, MEMORY, SPATIAL, NUMERICAL),
  chấm theo dimension_weights, disclaimer rõ ràng "không phải chẩn đoán" (UC-07, BR-IQ-01..03).
- Admin CMS: CRUD World/Subject/Course/Lesson/Exercise/Question/Skill/Achievement/AssessmentTest,
  validate trước publish, publish/unpublish, xóa mềm (archive) khi nội dung đã có attempt
  (BR-CONTENT-01), audit log (NFR-010, FR-045..049).
- Bảo mật cơ bản: mật khẩu hash bcrypt, JWT ngắn hạn, rate-limit đăng nhập, RBAC + ownership check ở
  mọi endpoint liên quan tới Child, không lộ đáp án đúng ra client (SEC-01, SEC-02, NFR-006, NFR-007).

## Nằm ngoài phạm vi MVP này (theo đúng mục 2.4 và 20.3/20.4 của tài liệu)

AI Tutor, IQAZ Pet, Leaderboard, thanh toán/marketplace, ứng dụng native, thi đấu realtime. Kiến
trúc (Question Engine tách content_json/answer_json, RBAC, audit log, service tách theo domain) đã
đặt nền cho các phần mở rộng này mà không cần đổi mô hình dữ liệu.

## Chạy dự án

Yêu cầu: Node.js >= 22.5 (để có module `node:sqlite`). Kiểm tra: `node -v`.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # chỉnh sửa nếu cần (JWT secret, PORT, CORS_ORIGIN...)
npm run seed:all           # tạo CSDL SQLite + dữ liệu mẫu (môn học, đề lớp 1-5, đề IQ, tài khoản demo)
npm run dev                 # http://localhost:4000
```

Tài khoản demo sau khi seed:

- Admin: `admin@iqazkids.dev` / `Admin@123`
- Phụ huynh: `parent@iqazkids.dev` / `Parent@123` (có sẵn 1 hồ sơ trẻ tên "Bo")
- Thầy giáo: `teacher@iqazkids.dev` / `Teacher@123` (có sẵn lớp "Lớp Toán 2A", mã tham gia `DEMO01`,
  1 đề "Đề ôn tập phép cộng" và đã giao bài tập "Bài tập về nhà số 1")
- Học sinh: `student@iqazkids.dev` / `Student@123` (đã tham gia lớp demo ở trên, có sẵn 1 bài tập
  chờ làm - vào menu "Bài tập" sau khi đăng nhập)

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL mặc định http://localhost:4000/api
npm run dev                 # http://localhost:5173
```

Mở `http://localhost:5173`, đăng nhập bằng tài khoản demo ở trên.

- Không đăng nhập: mở trang là vào học ngay bằng hồ sơ khách riêng cho từng thiết bị. Đăng ký tài khoản
  học sinh sau đó thì giữ nguyên tiến độ.
- Vào bằng tài khoản `parent@...` → chọn hồ sơ trẻ → trải nghiệm Learning Map, làm bài, IQ Test,
  xem tiến độ, xem báo cáo phụ huynh (menu "Báo cáo phụ huynh").
- Vào bằng tài khoản `admin@...` → vào thẳng trang Admin → "Quản lý nội dung" để tạo/publish
  World/Subject/Course/Lesson/Exercise/Question mới.

### Đưa lên mạng bằng Render (một link duy nhất)

Repo có sẵn `render.yaml`: Render build frontend, tạo dữ liệu mẫu, rồi backend phục vụ cả giao diện
lẫn API tại cùng một địa chỉ.

1. Mở https://render.com/deploy?repo=https://github.com/Meept125/iqaz và đăng nhập bằng GitHub.
2. Điền `ADMIN_PASSWORD` (mật khẩu riêng cho tài khoản admin, thay cho `Admin@123`), rồi bấm deploy.
3. Chờ build xong, mở link `https://<tên-dịch-vụ>.onrender.com`.

Gói miễn phí tự ngủ sau 15 phút không có người dùng, nên lần mở đầu sẽ chậm. Mỗi lần ngủ, khởi động
lại hoặc deploy lại, dữ liệu mới nhập và file đã tải lên sẽ mất, app quay về dữ liệu mẫu.

### Chuyển sang PostgreSQL (khi cần lên production)

Backend hiện dùng SQLite qua `node:sqlite` để chạy được ngay không cần cài đặt gì thêm. Thiết kế
bảng tham khảo đầy đủ (tương đương PostgreSQL) nằm ở `docs/data-model-reference.prisma`. Khi cần
production thật, khuyến nghị: viết lại tầng `backend/src/db` bằng một driver Postgres (ví dụ `pg`)
giữ nguyên các hàm `all/get/run/transaction`, và áp dụng lại file schema tương ứng — phần
`services/*.js` (business logic) không cần đổi vì chỉ gọi qua tầng này.

## Cấu trúc thư mục

```
backend/
  src/
    config/        cấu hình từ biến môi trường
    db/             schema.sql, kết nối SQLite, seed.js (dữ liệu mẫu)
    middleware/     auth (user token + child token), error handler
    routes/         auth, children, learning, attempts, assessments, admin, classroom
    services/       business logic (learning, scoring, gamification, reporting,
                     assessments, questions, admin/CMS, classroom)
    utils/          id, jwt, password, date, ApiError
frontend/
  src/
    api/client.js    gọi REST API
    context/         AuthContext (user token, child token)
    components/      QuestionRenderer + 7 loại câu hỏi, ChildTopbar, TeacherTopbar
    pages/           Login/Register (có role picker), chọn hồ sơ trẻ, Home (Learning Map),
                      Lesson, làm bài (ExerciseRunner), kết quả, tiến độ,
                      IQ Test (list/run/result), Parent Dashboard, Admin,
                      Classroom: JoinClassPage, MyAssignmentsPage (học sinh),
                      TeacherDashboardPage, ClassDetailPage, TeacherExercisePage,
                      AssignmentRosterPage (giáo viên)
docs/
  data-model-reference.prisma   mô hình dữ liệu quan hệ đầy đủ (tham khảo/production)
```

## Kiểm thử đã thực hiện

- Toàn bộ luồng UC-01 → UC-08 đã được gọi qua API thủ công (curl) trong quá trình phát triển:
  đăng ký/đăng nhập, chọn hồ sơ trẻ, học 1 lesson đủ 5 loại câu hỏi, nộp bài 2 lần (idempotency),
  IQ Test 18 câu, Parent Dashboard, Admin dashboard.
- Giao diện đã được kiểm thử bằng trình duyệt tự động (Playwright) qua toàn bộ luồng
  đăng nhập → chọn hồ sơ trẻ → Home → vào bài học → trả lời câu hỏi → nhận feedback, và
  Admin Dashboard → CMS, không phát sinh lỗi console.
- Chưa có bộ unit test tự động (nằm ngoài thời lượng của bản MVP này) — khuyến nghị bổ sung
  Jest/Vitest cho `services/scoring.js`, `services/gamification.js`, `services/learning.js`
  trước khi đưa vào production, đúng như mục 19.1 của tài liệu yêu cầu.
