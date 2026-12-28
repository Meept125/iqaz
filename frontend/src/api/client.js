// Bản build được backend phục vụ cùng địa chỉ nên mặc định gọi /api; khi dev thì gọi localhost:4000.
const BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api');

class ApiRequestError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request(path, { method = 'GET', token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    // Máy chủ đã xóa hồ sơ khách (vd vừa khởi động lại): vào lại từ đầu với hồ sơ mới.
    if (res.status === 401 && token && path !== '/auth/me' && localStorage.getItem('iqaz.guest')) {
      window.location.assign('/home');
    }
    const err = data?.error || {};
    throw new ApiRequestError(res.status, err.code, err.message || 'Đã có lỗi xảy ra', err.details);
  }
  return data;
}

// Upload file dạng multipart/form-data (không JSON-encode như request() ở trên) - dùng cho
// ảnh câu hỏi IMAGE_CHOICE giáo viên chọn từ máy, xem routes/uploads.js ở backend.
async function uploadFile(path, { token, file, fieldName = 'image' } = {}) {
  const form = new FormData();
  form.append(fieldName, file);
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}${path}`, { method: 'POST', headers, body: form });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const err = data?.error || {};
    throw new ApiRequestError(res.status, err.code, err.message || 'Tải file lên thất bại', err.details);
  }
  return data;
}

export const api = {
  // ----- Auth -----
  guest: () => request('/auth/guest', { method: 'POST' }),
  register: (payload, guestToken) => request('/auth/register', { method: 'POST', body: payload, token: guestToken }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),

  // ----- Children -----
  listChildren: (token) => request('/children', { token }),
  createChild: (token, payload) => request('/children', { method: 'POST', token, body: payload }),
  selectChild: (token, childId) => request(`/children/${childId}/select`, { method: 'POST', token }),
  getHome: (childToken, childId) => request(`/children/${childId}/home`, { token: childToken }),
  getProgress: (childToken, childId) => request(`/children/${childId}/progress`, { token: childToken }),
  getRecommendations: (childToken, childId) => request(`/children/${childId}/recommendations`, { token: childToken }),
  getParentReport: (token, childId, rangeDays = 7) =>
    request(`/children/${childId}/parent-report?rangeDays=${rangeDays}`, { token }),
  updateChild: (childToken, childId, payload) => request(`/children/${childId}`, { method: 'PATCH', token: childToken, body: payload }),
  getAccount: (childToken, childId) => request(`/children/${childId}/account`, { token: childToken }),
  changePassword: (childToken, childId, payload) =>
    request(`/children/${childId}/change-password`, { method: 'POST', token: childToken, body: payload }),

  // ----- Learning -----
  getWorlds: (childToken) => request('/worlds', { token: childToken }),
  getLesson: (childToken, lessonId) => request(`/lessons/${lessonId}`, { token: childToken }),
  startAttempt: (childToken, lessonId) => request(`/lessons/${lessonId}/attempts`, { method: 'POST', token: childToken }),

  // ----- Attempts -----
  nextQuestion: (childToken, attemptId) => request(`/attempts/${attemptId}/next-question`, { token: childToken }),
  saveAnswer: (childToken, attemptId, questionId, payload) =>
    request(`/attempts/${attemptId}/answers/${questionId}`, { method: 'PUT', token: childToken, body: payload }),
  submitAttempt: (childToken, attemptId) => request(`/attempts/${attemptId}/submit`, { method: 'POST', token: childToken }),
  getAttemptResult: (childToken, attemptId) => request(`/attempts/${attemptId}/result`, { token: childToken }),

  // ----- Assessments (IQ) -----
  listAssessments: (childToken) => request('/assessments', { token: childToken }),
  startAssessment: (childToken, assessmentId) =>
    request(`/assessments/${assessmentId}/attempts`, { method: 'POST', token: childToken }),
  nextAssessmentQuestion: (childToken, attemptId) =>
    request(`/assessment-attempts/${attemptId}/next-question`, { token: childToken }),
  saveAssessmentAnswer: (childToken, attemptId, questionId, answer) =>
    request(`/assessment-attempts/${attemptId}/answers/${questionId}`, { method: 'PUT', token: childToken, body: { answer } }),
  submitAssessment: (childToken, attemptId) =>
    request(`/assessment-attempts/${attemptId}/submit`, { method: 'POST', token: childToken }),
  getAssessmentResult: (childToken, attemptId) => request(`/assessment-attempts/${attemptId}/result`, { token: childToken }),

  // ----- Admin -----
  admin: {
    dashboard: (token) => request('/admin/dashboard', { token }),
    listWorlds: (token) => request('/admin/worlds', { token }),
    createWorld: (token, body) => request('/admin/worlds', { method: 'POST', token, body }),
    listSubjects: (token, worldId) => request(`/admin/subjects${worldId ? `?worldId=${worldId}` : ''}`, { token }),
    createSubject: (token, body) => request('/admin/subjects', { method: 'POST', token, body }),
    listCourses: (token, subjectId) => request(`/admin/courses${subjectId ? `?subjectId=${subjectId}` : ''}`, { token }),
    createCourse: (token, body) => request('/admin/courses', { method: 'POST', token, body }),
    listLessons: (token, courseId) => request(`/admin/lessons${courseId ? `?courseId=${courseId}` : ''}`, { token }),
    createLesson: (token, body) => request('/admin/lessons', { method: 'POST', token, body }),
    updateLesson: (token, id, body) => request(`/admin/lessons/${id}`, { method: 'PUT', token, body }),
    validateLesson: (token, id) => request(`/admin/lessons/${id}/validate`, { token }),
    publishLesson: (token, id) => request(`/admin/lessons/${id}/publish`, { method: 'POST', token }),
    unpublishLesson: (token, id) => request(`/admin/lessons/${id}/unpublish`, { method: 'POST', token }),
    deleteLesson: (token, id) => request(`/admin/lessons/${id}`, { method: 'DELETE', token }),
    listExercises: (token, lessonId) => request(`/admin/exercises?lessonId=${lessonId}`, { token }),
    createExercise: (token, body) => request('/admin/exercises', { method: 'POST', token, body }),
    listQuestions: (token, filters = {}) => {
      const qs = new URLSearchParams(filters).toString();
      return request(`/admin/questions${qs ? `?${qs}` : ''}`, { token });
    },
    createQuestion: (token, body) => request('/admin/questions', { method: 'POST', token, body }),
    publishQuestion: (token, id) => request(`/admin/questions/${id}/publish`, { method: 'POST', token }),
    deleteQuestion: (token, id) => request(`/admin/questions/${id}`, { method: 'DELETE', token }),
    listSkills: (token) => request('/admin/skills', { token }),
    createSkill: (token, body) => request('/admin/skills', { method: 'POST', token, body }),
  },

  // ----- Classroom: Teacher (up "đề", giao bài tập, mở lớp) -----
  teacher: {
    createClass: (token, body) => request('/teacher/classes', { method: 'POST', token, body }),
    listClasses: (token) => request('/teacher/classes', { token }),
    listMembers: (token, classId) => request(`/teacher/classes/${classId}/members`, { token }),
    listClassAssignments: (token, classId) => request(`/teacher/classes/${classId}/assignments`, { token }),
    createExercise: (token, body) => request('/teacher/exercises', { method: 'POST', token, body }),
    listExercises: (token) => request('/teacher/exercises', { token }),
    listQuestions: (token, exerciseId) => request(`/teacher/exercises/${exerciseId}/questions`, { token }),
    addQuestion: (token, exerciseId, body) => request(`/teacher/exercises/${exerciseId}/questions`, { method: 'POST', token, body }),
    deleteQuestion: (token, exerciseId, questionId) =>
      request(`/teacher/exercises/${exerciseId}/questions/${questionId}`, { method: 'DELETE', token }),
    // Ảnh cho câu hỏi IMAGE_CHOICE: giáo viên chọn file từ máy, trả về { url } (URL tuyệt đối)
    // để dùng làm image_url trong content_json - không cần biết JSON hay tự host ảnh ở đâu.
    uploadImage: (token, file) => uploadFile('/teacher/uploads/image', { token, file, fieldName: 'image' }),
    // Âm thanh cho câu hỏi AUDIO_CHOICE (đoạn cần nghe) hoặc âm thanh minh họa đề bài: cùng cơ chế
    // như uploadImage ở trên nhưng nhận file âm thanh (MP3/WAV/OGG/M4A/AAC, tối đa 10MB).
    uploadAudio: (token, file) => uploadFile('/teacher/uploads/audio', { token, file, fieldName: 'audio' }),
    createAssignment: (token, body) => request('/teacher/assignments', { method: 'POST', token, body }),
    getRoster: (token, assignmentId) => request(`/teacher/assignments/${assignmentId}/roster`, { token }),
  },

  // ----- Classroom: Student (tham gia lớp, làm bài tập được giao) -----
  student: {
    joinClass: (childToken, joinCode) => request('/student/classes/join', { method: 'POST', token: childToken, body: { joinCode } }),
    listClasses: (childToken) => request('/student/classes', { token: childToken }),
    listAssignments: (childToken) => request('/student/assignments', { token: childToken }),
    startAssignment: (childToken, assignmentId) =>
      request(`/student/assignments/${assignmentId}/start`, { method: 'POST', token: childToken }),
  },
};

export { ApiRequestError };
