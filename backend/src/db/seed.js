// Seeds demo content: level thresholds, achievements, 3 subjects with lessons
// covering >=5 question types, one IQ assessment, and demo accounts.
// Safe to re-run: it checks for existing rows before inserting.
require('../config/env'); // nạp backend/.env (ADMIN_PASSWORD)
const { get, run } = require('../db');
const { id } = require('../utils/id');
const { hashPassword } = require('../utils/password');
const admin = require('../services/admin');
const classroom = require('../services/classroom');

const SYSTEM_ACTOR = null; // seed actions are not attributed to a real admin user

async function main() {
  // Mật khẩu demo nằm công khai trong README nên khi đưa lên mạng phải đặt mật khẩu admin riêng.
  if (process.env.RENDER && !process.env.ADMIN_PASSWORD) {
    throw new Error('Thiếu biến môi trường ADMIN_PASSWORD');
  }

  if (get('SELECT id FROM users LIMIT 1')) {
    console.log('Seed skipped: data already present.');
    return;
  }

  // ---------- Level thresholds (10.1) ----------
  const levels = [
    [1, 0, 'Bắt đầu'],
    [2, 100, 'Avatar frame 1'],
    [3, 250, 'Challenge mới'],
    [4, 450, 'Pet item'],
    [5, 700, 'World decoration'],
    [6, 1000, null],
    [7, 1350, null],
    [8, 1750, null],
    [9, 2150, null],
    [10, 2500, 'Achievement đặc biệt'],
    [11, 3000, null],
    [12, 3600, null],
    [13, 4300, null],
    [14, 5100, null],
    [15, 6000, null],
  ];
  levels.forEach(([level, minXp, hint]) => {
    run('INSERT INTO level_thresholds (level, min_xp, unlock_hint) VALUES (?,?,?)', [level, minXp, hint]);
  });

  // ---------- Achievements (10.2) ----------
  admin.createAchievement(SYSTEM_ACTOR, { code: 'ACH_FIRST_LESSON', name: 'Bước chân đầu tiên', description: 'Hoàn thành lesson đầu tiên.', condition: { type: 'FIRST_LESSON' } });
  admin.createAchievement(SYSTEM_ACTOR, { code: 'ACH_STREAK_7', name: 'Học đều 7 ngày', description: 'streak >= 7.', condition: { type: 'STREAK_MIN', min: 7 } });
  admin.createAchievement(SYSTEM_ACTOR, { code: 'ACH_MATH_90', name: 'Nhà toán học nhí', description: '>=5 exercise Toán, accuracy TB >= 90%.', condition: { type: 'SUBJECT_ACCURACY_MIN', subject: 'Toán', minAccuracy: 90, minExercises: 5 } });
  admin.createAchievement(SYSTEM_ACTOR, { code: 'ACH_NO_HINT', name: 'Tự lực', description: '10 exercise liên tiếp không dùng hint.', condition: { type: 'NO_HINT_STREAK', count: 10 } });

  // ---------- Demo accounts ----------
  const adminPass = await hashPassword(process.env.ADMIN_PASSWORD || 'Admin@123');
  const adminId = id('usr');
  run('INSERT INTO users (id, email, password_hash, role) VALUES (?,?,?,?)', [adminId, 'admin@iqazkids.dev', adminPass, 'ADMIN']);

  const parentPass = await hashPassword('Parent@123');
  const parentId = id('usr');
  run('INSERT INTO users (id, email, password_hash, role) VALUES (?,?,?,?)', [parentId, 'parent@iqazkids.dev', parentPass, 'PARENT']);

  const childId = id('chd');
  run('INSERT INTO child_profiles (id, parent_user_id, nickname, birth_year, grade, avatar, timezone) VALUES (?,?,?,?,?,?,?)', [
    childId,
    parentId,
    'Bo',
    new Date().getFullYear() - 8,
    2,
    '🦊',
    'Asia/Ho_Chi_Minh',
  ]);

  const teacherPass = await hashPassword('Teacher@123');
  const teacherId = id('usr');
  run('INSERT INTO users (id, email, password_hash, role) VALUES (?,?,?,?)', [teacherId, 'teacher@iqazkids.dev', teacherPass, 'TEACHER']);

  const studentPass = await hashPassword('Student@123');
  const studentUserId = id('usr');
  run('INSERT INTO users (id, email, password_hash, role) VALUES (?,?,?,?)', [studentUserId, 'student@iqazkids.dev', studentPass, 'STUDENT']);
  const studentChildId = id('chd');
  run('INSERT INTO child_profiles (id, parent_user_id, nickname, grade, avatar) VALUES (?,?,?,?,?)', [
    studentChildId, studentUserId, 'Miu', 2, '🐰',
  ]);

  // ---------- Skills ----------
  const skillAdd = admin.createSkill(adminId, { code: 'MATH_ADD', name: 'Phép cộng' });
  const skillSub = admin.createSkill(adminId, { code: 'MATH_SUB', name: 'Phép trừ' });
  const skillVocab = admin.createSkill(adminId, { code: 'VN_VOCAB', name: 'Từ vựng Tiếng Việt' });
  const skillEngVocab = admin.createSkill(adminId, { code: 'EN_VOCAB', name: 'Từ vựng Tiếng Anh' });

  // ---------- World / Subjects / Courses ----------
  const world = admin.createWorld(adminId, { name: 'Vương quốc Tiểu học', icon: '🏰', orderNo: 1, ageMin: 6, ageMax: 10 });

  const mathSubject = admin.createSubject(adminId, { worldId: world.id, name: 'Toán', gradeFrom: 1, gradeTo: 5, orderNo: 1 });
  const mathCourse = admin.createCourse(adminId, { subjectId: mathSubject.id, title: 'Số học cơ bản', orderNo: 1 });

  const vietSubject = admin.createSubject(adminId, { worldId: world.id, name: 'Tiếng Việt', gradeFrom: 1, gradeTo: 5, orderNo: 2 });
  const vietCourse = admin.createCourse(adminId, { subjectId: vietSubject.id, title: 'Chính tả & Từ vựng', orderNo: 1 });

  const engSubject = admin.createSubject(adminId, { worldId: world.id, name: 'Tiếng Anh', gradeFrom: 1, gradeTo: 5, orderNo: 3 });
  const engCourse = admin.createCourse(adminId, { subjectId: engSubject.id, title: 'English Basics', orderNo: 1 });

  // Helper: create+publish a question, tag skills.
  function mkQuestion(exerciseId, orderNo, q, skillIds = []) {
    const created = admin.createQuestion(adminId, { exerciseId, orderNo, skillIds, ...q });
    return admin.publishQuestion(adminId, created.id);
  }

  // ---------- Lesson 1: Phép cộng trong phạm vi 10 ----------
  const addLesson = admin.createLesson(adminId, {
    courseId: mathCourse.id,
    title: 'Phép cộng trong phạm vi 10',
    objective: 'Bé thực hiện được phép cộng hai số có tổng không quá 10.',
    minPassScore: 70,
    orderNo: 1,
  });
  const addExercise = admin.createExercise(adminId, { lessonId: addLesson.id, title: 'Luyện tập cộng', mode: 'PRACTICE', orderNo: 1 });

  mkQuestion(addExercise.id, 1, {
    type: 'MULTIPLE_CHOICE',
    prompt: '2 + 3 = ?',
    content: { options: [{ id: 'a', text: '4' }, { id: 'b', text: '5' }, { id: 'c', text: '6' }, { id: 'd', text: '7' }] },
    answer: { correct_option_ids: ['b'] },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillAdd.id]);

  mkQuestion(addExercise.id, 2, {
    type: 'FILL_BLANK',
    prompt: 'Điền số còn thiếu: 7 + 1 = ___',
    content: { blanks: [{ id: 'b1' }] },
    answer: { accepted_answers: [['8']], case_sensitive: false },
    difficulty: 'EASY',
    maxScore: 1,
    hintText: 'Đếm thêm 1 từ số 7.',
  }, [skillAdd.id]);

  mkQuestion(addExercise.id, 3, {
    type: 'MATCHING',
    prompt: 'Nối phép tính với kết quả đúng',
    content: {
      left_items: [{ id: 'l1', text: '2 + 2' }, { id: 'l2', text: '3 + 3' }, { id: 'l3', text: '4 + 1' }],
      right_items: [{ id: 'r1', text: '4' }, { id: 'r2', text: '6' }, { id: 'r3', text: '5' }],
    },
    answer: { pairs: [{ left_id: 'l1', right_id: 'r1' }, { left_id: 'l2', right_id: 'r2' }, { left_id: 'l3', right_id: 'r3' }] },
    difficulty: 'MEDIUM',
    maxScore: 3,
  }, [skillAdd.id]);

  mkQuestion(addExercise.id, 4, {
    type: 'ORDERING',
    prompt: 'Sắp xếp các số theo thứ tự tăng dần',
    content: { items: [{ id: 'i1', text: '3' }, { id: 'i2', text: '1' }, { id: 'i3', text: '4' }, { id: 'i4', text: '2' }] },
    answer: { ordered_item_ids: ['i2', 'i4', 'i1', 'i3'] },
    difficulty: 'MEDIUM',
    maxScore: 1,
  }, [skillAdd.id]);

  mkQuestion(addExercise.id, 5, {
    type: 'IMAGE_CHOICE',
    prompt: 'Chọn hình có 5 quả táo 🍎',
    content: {
      image_options: [
        { id: 'o1', image_url: 'https://picsum.photos/seed/apple3/200', text: '3 quả táo' },
        { id: 'o2', image_url: 'https://picsum.photos/seed/apple5/200', text: '5 quả táo' },
        { id: 'o3', image_url: 'https://picsum.photos/seed/apple2/200', text: '2 quả táo' },
      ],
    },
    answer: { correct_option_ids: ['o2'] },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillAdd.id]);

  admin.publishLesson(adminId, addLesson.id);

  // ---------- Lesson 2: Phép trừ (requires Lesson 1 >= 70) ----------
  const subLesson = admin.createLesson(adminId, {
    courseId: mathCourse.id,
    title: 'Phép trừ trong phạm vi 10',
    objective: 'Bé thực hiện được phép trừ hai số trong phạm vi 10.',
    minPassScore: 70,
    orderNo: 2,
  });
  admin.addLessonPrerequisite(adminId, subLesson.id, addLesson.id, 70);
  const subExercise = admin.createExercise(adminId, { lessonId: subLesson.id, title: 'Luyện tập trừ', mode: 'PRACTICE', orderNo: 1 });

  mkQuestion(subExercise.id, 1, {
    type: 'MULTIPLE_CHOICE',
    prompt: '9 - 4 = ?',
    content: { options: [{ id: 'a', text: '4' }, { id: 'b', text: '5' }, { id: 'c', text: '6' }] },
    answer: { correct_option_ids: ['b'] },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillSub.id]);

  mkQuestion(subExercise.id, 2, {
    type: 'FILL_BLANK',
    prompt: 'Điền số còn thiếu: 10 - 3 = ___',
    content: { blanks: [{ id: 'b1' }] },
    answer: { accepted_answers: [['7']], case_sensitive: false },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillSub.id]);

  mkQuestion(subExercise.id, 3, {
    type: 'ORDERING',
    prompt: 'Sắp xếp kết quả các phép trừ theo thứ tự tăng dần: 9-8, 9-2, 9-5',
    content: { items: [{ id: 'i1', text: '9-8' }, { id: 'i2', text: '9-2' }, { id: 'i3', text: '9-5' }] },
    answer: { ordered_item_ids: ['i1', 'i3', 'i2'] },
    difficulty: 'MEDIUM',
    maxScore: 1,
  }, [skillSub.id]);

  admin.publishLesson(adminId, subLesson.id);

  // ---------- Tieng Viet lesson ----------
  const vietLesson = admin.createLesson(adminId, {
    courseId: vietCourse.id,
    title: 'Nhận biết chữ cái và từ đơn giản',
    objective: 'Bé nhận biết chữ cái và ghép được từ đơn giản.',
    minPassScore: 70,
    orderNo: 1,
  });
  const vietExercise = admin.createExercise(adminId, { lessonId: vietLesson.id, title: 'Luyện chữ và từ', mode: 'PRACTICE', orderNo: 1 });

  mkQuestion(vietExercise.id, 1, {
    type: 'MULTIPLE_CHOICE',
    prompt: 'Chữ cái đứng sau chữ "B" trong bảng chữ cái là?',
    content: { options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'C' }, { id: 'c', text: 'D' }] },
    answer: { correct_option_ids: ['b'] },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillVocab.id]);

  mkQuestion(vietExercise.id, 2, {
    type: 'WORD_SCRAMBLE',
    prompt: 'Sắp xếp các chữ cái sau thành một từ có nghĩa',
    content: { letters: ['C', 'Á'], hint: 'Một loài động vật sống dưới nước' },
    answer: { normalized_word: 'cá' },
    difficulty: 'MEDIUM',
    maxScore: 1,
    hintText: 'Đây là một loài sống dưới nước, có vảy.',
  }, [skillVocab.id]);

  mkQuestion(vietExercise.id, 3, {
    type: 'FILL_BLANK',
    prompt: 'Điền từ còn thiếu: Con ___  kêu meo meo.',
    content: { blanks: [{ id: 'b1' }] },
    answer: { accepted_answers: [['mèo']], case_sensitive: false },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillVocab.id]);

  admin.publishLesson(adminId, vietLesson.id);

  // ---------- Tieng Anh lesson ----------
  const engLesson = admin.createLesson(adminId, {
    courseId: engCourse.id,
    title: 'Animals Vocabulary',
    objective: 'Bé nhận biết và ghi nhớ tên các con vật bằng tiếng Anh.',
    minPassScore: 70,
    orderNo: 1,
  });
  const engExercise = admin.createExercise(adminId, { lessonId: engLesson.id, title: 'Animal words', mode: 'PRACTICE', orderNo: 1 });

  mkQuestion(engExercise.id, 1, {
    type: 'IMAGE_CHOICE',
    prompt: 'Which one is a "Cat"?',
    content: {
      image_options: [
        { id: 'o1', image_url: 'https://picsum.photos/seed/dog1/200', text: 'Dog' },
        { id: 'o2', image_url: 'https://picsum.photos/seed/cat1/200', text: 'Cat' },
        { id: 'o3', image_url: 'https://picsum.photos/seed/bird1/200', text: 'Bird' },
      ],
    },
    answer: { correct_option_ids: ['o2'] },
    difficulty: 'EASY',
    maxScore: 1,
  }, [skillEngVocab.id]);

  mkQuestion(engExercise.id, 2, {
    type: 'MATCHING',
    prompt: 'Match the English word with its Vietnamese meaning',
    content: {
      left_items: [{ id: 'l1', text: 'Dog' }, { id: 'l2', text: 'Cat' }, { id: 'l3', text: 'Fish' }],
      right_items: [{ id: 'r1', text: 'Con cá' }, { id: 'r2', text: 'Con chó' }, { id: 'r3', text: 'Con mèo' }],
    },
    answer: { pairs: [{ left_id: 'l1', right_id: 'r2' }, { left_id: 'l2', right_id: 'r3' }, { left_id: 'l3', right_id: 'r1' }] },
    difficulty: 'MEDIUM',
    maxScore: 3,
  }, [skillEngVocab.id]);

  mkQuestion(engExercise.id, 3, {
    type: 'AUDIO_CHOICE',
    prompt: 'Listen and choose the correct animal (demo: click the labeled option)',
    content: {
      audio_url: null,
      options: [{ id: 'a', text: 'Cow' }, { id: 'b', text: 'Duck' }, { id: 'c', text: 'Horse' }],
    },
    answer: { correct_option_ids: ['b'] },
    difficulty: 'MEDIUM',
    maxScore: 1,
    hintText: 'Con vật này biết bơi và hay kêu "quack".',
  }, [skillEngVocab.id]);

  admin.publishLesson(adminId, engLesson.id);

  // ---------- IQ Assessment (section 11) ----------
  const assessment = admin.createAssessmentTest(adminId, {
    ageBand: '6-10',
    version: 1,
    title: 'Bài đánh giá Tư duy - Tiểu học (6-10 tuổi)',
    status: 'DRAFT',
    totalQuestions: 18,
  });

  const iqItems = [
    ['LOGIC', 'Số tiếp theo trong dãy: 2, 4, 6, 8, ?', ['9', '10', '11', '12'], '10'],
    ['LOGIC', 'Hình tiếp theo trong dãy: Tròn, Vuông, Tròn, Vuông, ?', ['Tròn', 'Vuông', 'Tam giác', 'Ngôi sao'], 'Tròn'],
    ['LOGIC', 'Nếu A lớn hơn B, và B lớn hơn C, thì?', ['A lớn hơn C', 'A nhỏ hơn C', 'A bằng C', 'Không xác định'], 'A lớn hơn C'],
    ['VERBAL', 'Từ nào không cùng nhóm: Chó, Mèo, Gà, Ghế', ['Chó', 'Mèo', 'Gà', 'Ghế'], 'Ghế'],
    ['VERBAL', 'Từ trái nghĩa với "To" là?', ['Nhỏ', 'Cao', 'Dài', 'Nặng'], 'Nhỏ'],
    ['VERBAL', 'Từ nào là một loại trái cây: Bàn, Chuối, Ghế, Xe', ['Bàn', 'Chuối', 'Ghế', 'Xe'], 'Chuối'],
    ['VISUAL', 'Hình nào khác với các hình còn lại: Tròn đỏ, Tròn đỏ, Tròn đỏ, Vuông xanh', ['Tròn đỏ (1)', 'Tròn đỏ (2)', 'Tròn đỏ (3)', 'Vuông xanh'], 'Vuông xanh'],
    ['VISUAL', 'Hình nào khác với các hình còn lại: Sao vàng, Sao vàng, Trăng bạc, Sao vàng', ['Sao vàng (1)', 'Sao vàng (2)', 'Trăng bạc', 'Sao vàng (3)'], 'Trăng bạc'],
    ['VISUAL', 'Hình nào khác với các hình còn lại: Tam giác, Tam giác, Tam giác, Hình thoi', ['Tam giác (1)', 'Tam giác (2)', 'Tam giác (3)', 'Hình thoi'], 'Hình thoi'],
    ['MEMORY', 'Ghi nhớ dãy số 4-7-2. Số ở giữa là?', ['4', '7', '2', '0'], '7'],
    ['MEMORY', 'Ghi nhớ: Táo-Chuối-Cam. Trái cây đầu tiên là?', ['Táo', 'Chuối', 'Cam', 'Xoài'], 'Táo'],
    ['MEMORY', 'Ghi nhớ: Xanh-Đỏ-Vàng. Màu cuối cùng là?', ['Xanh', 'Đỏ', 'Vàng', 'Tím'], 'Vàng'],
    ['SPATIAL', 'Xoay một hình vuông 90 độ, hình dạng của nó có thay đổi không?', ['Có', 'Không'], 'Không'],
    ['SPATIAL', 'Một hình tam giác lật ngược vẫn là hình gì?', ['Hình tam giác', 'Hình vuông', 'Hình tròn'], 'Hình tam giác'],
    ['SPATIAL', 'Vật ở gần thường trông thế nào so với vật ở xa?', ['To hơn', 'Nhỏ hơn', 'Bằng nhau'], 'To hơn'],
    ['NUMERICAL', '5 + 7 = ?', ['10', '11', '12', '13'], '12'],
    ['NUMERICAL', '12 - 5 = ?', ['6', '7', '8', '9'], '7'],
    ['NUMERICAL', '3 x 4 = ?', ['10', '11', '12', '13'], '12'],
  ];

  iqItems.forEach(([dimension, prompt, optionTexts, correctText], idx) => {
    const options = optionTexts.map((t, i) => ({ id: `o${i}`, text: t }));
    const correctOption = options.find((o) => o.text === correctText);
    const q = admin.createQuestion(adminId, {
      type: 'MULTIPLE_CHOICE',
      prompt,
      content: { options },
      answer: { correct_option_ids: [correctOption.id] },
      difficulty: 'MEDIUM',
      maxScore: 1,
      orderNo: idx,
    });
    admin.publishQuestion(adminId, q.id);
    admin.addAssessmentQuestion(adminId, assessment.id, q.id, idx, { [dimension]: 1 });
  });

  admin.publishAssessmentTest(adminId, assessment.id);

  // ---------- Classroom demo: giáo viên mở lớp, up đề, giao bài tập ----------
  const demoClass = classroom.createClass(teacherId, { name: 'Lớp Toán 2A', description: 'Lớp demo', grade: 2 });
  run("UPDATE classes SET join_code = 'DEMO01' WHERE id = ?", [demoClass.id]);
  classroom.joinClass(studentChildId, 'DEMO01');

  const demoExercise = classroom.createStandaloneExercise(teacherId, { title: 'Đề ôn tập phép cộng', mode: 'PRACTICE' });
  classroom.addQuestionToExercise(teacherId, demoExercise.id, {
    type: 'MULTIPLE_CHOICE',
    prompt: '4 + 5 = ?',
    content: { options: [{ id: 'a', text: '8' }, { id: 'b', text: '9' }, { id: 'c', text: '10' }] },
    answer: { correct_option_ids: ['b'] },
    difficulty: 'EASY',
    maxScore: 1,
    orderNo: 1,
  });
  classroom.createAssignment(teacherId, {
    classId: demoClass.id,
    exerciseId: demoExercise.id,
    title: 'Bài tập về nhà số 1',
    instructions: 'Làm hết các câu hỏi nhé!',
  });

  console.log('Seed complete.');
  console.log(`Admin login:   admin@iqazkids.dev / ${process.env.ADMIN_PASSWORD ? '(ADMIN_PASSWORD)' : 'Admin@123'}`);
  console.log('Parent login:  parent@iqazkids.dev / Parent@123 (child: Bo)');
  console.log('Teacher login: teacher@iqazkids.dev / Teacher@123 (lớp "Lớp Toán 2A", mã tham gia: DEMO01)');
  console.log('Student login: student@iqazkids.dev / Student@123 (đã tham gia lớp demo, có 1 bài tập chờ làm)');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
