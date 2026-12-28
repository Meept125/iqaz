// "Bé khám phá" - nội dung mẫu cho trẻ chưa biết đọc: mỗi topic lớn chia thành các topic nhỏ,
// mỗi topic nhỏ có danh sách từ vựng (chữ + hình minh họa bằng emoji + phát âm qua giọng đọc
// trình duyệt). Bộ từ vựng được đa dạng hóa để bao phủ nhiều chủ đề quen thuộc với trẻ nhỏ.

export const EXPLORE_TOPICS = [
  {
    id: 'animals',
    name: 'Động vật',
    icon: '🐾',
    gradient: 'linear-gradient(135deg, #ff8a75, #ffb199)',
    subtopics: [
      {
        id: 'pets',
        name: 'Thú cưng',
        words: [
          { text: 'Chó', display: '🐶' },
          { text: 'Mèo', display: '🐱' },
          { text: 'Cá', display: '🐟' },
          { text: 'Thỏ', display: '🐰' },
          { text: 'Chuột hamster', display: '🐹' },
          { text: 'Rùa', display: '🐢' },
        ],
      },
      {
        id: 'farm',
        name: 'Động vật nông trại',
        words: [
          { text: 'Bò', display: '🐄' },
          { text: 'Lợn', display: '🐷' },
          { text: 'Gà', display: '🐔' },
          { text: 'Ngựa', display: '🐴' },
          { text: 'Cừu', display: '🐑' },
          { text: 'Dê', display: '🐐' },
          { text: 'Vịt', display: '🦆' },
          { text: 'Gà con', display: '🐥' },
        ],
      },
      {
        id: 'wild',
        name: 'Động vật hoang dã',
        words: [
          { text: 'Sư tử', display: '🦁' },
          { text: 'Voi', display: '🐘' },
          { text: 'Hổ', display: '🐯' },
          { text: 'Khỉ', display: '🐵' },
          { text: 'Gấu', display: '🐻' },
          { text: 'Hươu cao cổ', display: '🦒' },
          { text: 'Ngựa vằn', display: '🦓' },
          { text: 'Cá sấu', display: '🐊' },
        ],
      },
      {
        id: 'insects',
        name: 'Côn trùng',
        words: [
          { text: 'Kiến', display: '🐜' },
          { text: 'Bướm', display: '🦋' },
          { text: 'Ong', display: '🐝' },
          { text: 'Nhện', display: '🕷️' },
          { text: 'Bọ rùa', display: '🐞' },
          { text: 'Sâu', display: '🐛' },
        ],
      },
      {
        id: 'sea',
        name: 'Sinh vật biển',
        words: [
          { text: 'Cá voi', display: '🐳' },
          { text: 'Cá heo', display: '🐬' },
          { text: 'Cua', display: '🦀' },
          { text: 'Tôm', display: '🦐' },
          { text: 'Bạch tuộc', display: '🐙' },
          { text: 'Rùa biển', display: '🐢' },
        ],
      },
      {
        id: 'birds',
        name: 'Chim chóc',
        words: [
          { text: 'Chim', display: '🐦' },
          { text: 'Vẹt', display: '🦜' },
          { text: 'Cú mèo', display: '🦉' },
          { text: 'Đại bàng', display: '🦅' },
          { text: 'Công', display: '🦚' },
          { text: 'Thiên nga', display: '🦢' },
          { text: 'Chim cánh cụt', display: '🐧' },
        ],
      },
    ],
  },
  {
    id: 'objects',
    name: 'Đồ vật',
    icon: '🧸',
    gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)',
    subtopics: [
      {
        id: 'toys',
        name: 'Đồ chơi',
        words: [
          { text: 'Gấu bông', display: '🧸' },
          { text: 'Quả bóng', display: '⚽' },
          { text: 'Ô tô đồ chơi', display: '🚗' },
          { text: 'Diều', display: '🪁' },
          { text: 'Rô-bốt', display: '🤖' },
          { text: 'Bộ xếp hình', display: '🧩' },
          { text: 'Yo-yo', display: '🪀' },
          { text: 'Bóng bay', display: '🎈' },
        ],
      },
      {
        id: 'school',
        name: 'Đồ dùng học tập',
        words: [
          { text: 'Bút', display: '✏️' },
          { text: 'Sách', display: '📖' },
          { text: 'Cặp sách', display: '🎒' },
          { text: 'Thước kẻ', display: '📏' },
          { text: 'Bút chì màu', display: '🖍️' },
          { text: 'Kéo', display: '✂️' },
        ],
      },
      {
        id: 'home',
        name: 'Đồ dùng gia đình',
        words: [
          { text: 'Ghế', display: '🪑' },
          { text: 'Giường', display: '🛏️' },
          { text: 'Đèn', display: '💡' },
          { text: 'Cửa', display: '🚪' },
          { text: 'Ti vi', display: '📺' },
          { text: 'Điện thoại', display: '📱' },
          { text: 'Đồng hồ', display: '⏰' },
          { text: 'Gương', display: '🪞' },
        ],
      },
      {
        id: 'kitchen',
        name: 'Đồ dùng nhà bếp',
        words: [
          { text: 'Bát', display: '🥣' },
          { text: 'Đĩa', display: '🍽️' },
          { text: 'Thìa', display: '🥄' },
          { text: 'Đũa', display: '🥢' },
          { text: 'Dao', display: '🔪' },
          { text: 'Cốc', display: '🥤' },
        ],
      },
      {
        id: 'clothes',
        name: 'Quần áo',
        words: [
          { text: 'Áo thun', display: '👕' },
          { text: 'Quần', display: '👖' },
          { text: 'Váy', display: '👗' },
          { text: 'Giày', display: '👟' },
          { text: 'Mũ', display: '🧢' },
          { text: 'Tất', display: '🧦' },
          { text: 'Áo khoác', display: '🧥' },
          { text: 'Kính mắt', display: '👓' },
        ],
      },
    ],
  },
  {
    id: 'colors',
    name: 'Màu sắc',
    icon: '🎨',
    gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)',
    subtopics: [
      {
        id: 'basic',
        name: 'Màu cơ bản',
        words: [
          { text: 'Đỏ', display: '🔴' },
          { text: 'Vàng', display: '🟡' },
          { text: 'Xanh dương', display: '🔵' },
          { text: 'Xanh lá', display: '🟢' },
        ],
      },
      {
        id: 'more',
        name: 'Màu khác',
        words: [
          { text: 'Cam', display: '🟠' },
          { text: 'Tím', display: '🟣' },
          { text: 'Nâu', display: '🟤' },
          { text: 'Đen', display: '⚫' },
          { text: 'Trắng', display: '⚪' },
          { text: 'Hồng', display: '🎀' },
        ],
      },
    ],
  },
  {
    id: 'letters',
    name: 'Chữ cái',
    icon: '🔤',
    gradient: 'linear-gradient(135deg, #ffb703, #ff8a75)',
    subtopics: [
      {
        id: 'group1',
        name: 'Nhóm A - Đ',
        words: [
          { text: 'A', display: 'A' },
          { text: 'Ă', display: 'Ă' },
          { text: 'Â', display: 'Â' },
          { text: 'B', display: 'B' },
          { text: 'C', display: 'C' },
          { text: 'D', display: 'D' },
          { text: 'Đ', display: 'Đ' },
        ],
      },
      {
        id: 'group2',
        name: 'Nhóm E - L',
        words: [
          { text: 'E', display: 'E' },
          { text: 'Ê', display: 'Ê' },
          { text: 'G', display: 'G' },
          { text: 'H', display: 'H' },
          { text: 'I', display: 'I' },
          { text: 'K', display: 'K' },
          { text: 'L', display: 'L' },
        ],
      },
      {
        id: 'group3',
        name: 'Nhóm M - Q',
        words: [
          { text: 'M', display: 'M' },
          { text: 'N', display: 'N' },
          { text: 'O', display: 'O' },
          { text: 'Ô', display: 'Ô' },
          { text: 'Ơ', display: 'Ơ' },
          { text: 'P', display: 'P' },
          { text: 'Q', display: 'Q' },
        ],
      },
      {
        id: 'group4',
        name: 'Nhóm R - Y',
        words: [
          { text: 'R', display: 'R' },
          { text: 'S', display: 'S' },
          { text: 'T', display: 'T' },
          { text: 'U', display: 'U' },
          { text: 'Ư', display: 'Ư' },
          { text: 'V', display: 'V' },
          { text: 'X', display: 'X' },
          { text: 'Y', display: 'Y' },
        ],
      },
    ],
  },
  {
    id: 'numbers',
    name: 'Số',
    icon: '🔢',
    gradient: 'linear-gradient(135deg, #8f7ff5, #6a5cf2)',
    subtopics: [
      {
        id: 'one-five',
        name: 'Số 1 - 5',
        words: [
          { text: '1', display: '1️⃣' },
          { text: '2', display: '2️⃣' },
          { text: '3', display: '3️⃣' },
          { text: '4', display: '4️⃣' },
          { text: '5', display: '5️⃣' },
        ],
      },
      {
        id: 'six-ten',
        name: 'Số 6 - 10',
        words: [
          { text: '6', display: '6️⃣' },
          { text: '7', display: '7️⃣' },
          { text: '8', display: '8️⃣' },
          { text: '9', display: '9️⃣' },
          { text: '10', display: '🔟' },
        ],
      },
      {
        id: 'eleven-fifteen',
        name: 'Số 11 - 15',
        words: [
          { text: '11', display: '11' },
          { text: '12', display: '12' },
          { text: '13', display: '13' },
          { text: '14', display: '14' },
          { text: '15', display: '15' },
        ],
      },
      {
        id: 'sixteen-twenty',
        name: 'Số 16 - 20',
        words: [
          { text: '16', display: '16' },
          { text: '17', display: '17' },
          { text: '18', display: '18' },
          { text: '19', display: '19' },
          { text: '20', display: '20' },
        ],
      },
    ],
  },
  {
    id: 'fruits',
    name: 'Trái cây',
    icon: '🍎',
    gradient: 'linear-gradient(135deg, #ff6b6b, #ffd166)',
    subtopics: [
      {
        id: 'common',
        name: 'Trái cây quen thuộc',
        words: [
          { text: 'Táo', display: '🍎' },
          { text: 'Chuối', display: '🍌' },
          { text: 'Cam', display: '🍊' },
          { text: 'Nho', display: '🍇' },
          { text: 'Dưa hấu', display: '🍉' },
          { text: 'Dâu tây', display: '🍓' },
        ],
      },
      {
        id: 'more',
        name: 'Trái cây khác',
        words: [
          { text: 'Dứa', display: '🍍' },
          { text: 'Xoài', display: '🥭' },
          { text: 'Đào', display: '🍑' },
          { text: 'Chanh', display: '🍋' },
          { text: 'Kiwi', display: '🥝' },
          { text: 'Cherry', display: '🍒' },
        ],
      },
    ],
  },
  {
    id: 'vegetables',
    name: 'Rau củ',
    icon: '🥕',
    gradient: 'linear-gradient(135deg, #52b788, #95d5b2)',
    subtopics: [
      {
        id: 'common',
        name: 'Rau củ quen thuộc',
        words: [
          { text: 'Cà rốt', display: '🥕' },
          { text: 'Khoai tây', display: '🥔' },
          { text: 'Cà chua', display: '🍅' },
          { text: 'Bắp cải', display: '🥬' },
          { text: 'Dưa chuột', display: '🥒' },
          { text: 'Ớt', display: '🌶️' },
          { text: 'Ngô', display: '🌽' },
          { text: 'Hành', display: '🧅' },
        ],
      },
    ],
  },
  {
    id: 'vehicles',
    name: 'Phương tiện giao thông',
    icon: '🚗',
    gradient: 'linear-gradient(135deg, #4361ee, #4895ef)',
    subtopics: [
      {
        id: 'road',
        name: 'Trên đường bộ',
        words: [
          { text: 'Ô tô', display: '🚗' },
          { text: 'Xe máy', display: '🏍️' },
          { text: 'Xe đạp', display: '🚲' },
          { text: 'Xe buýt', display: '🚌' },
          { text: 'Xe cứu hỏa', display: '🚒' },
          { text: 'Xe cứu thương', display: '🚑' },
          { text: 'Taxi', display: '🚕' },
          { text: 'Xe tải', display: '🚚' },
        ],
      },
      {
        id: 'sky-water',
        name: 'Trên trời & dưới nước',
        words: [
          { text: 'Máy bay', display: '✈️' },
          { text: 'Trực thăng', display: '🚁' },
          { text: 'Tàu hỏa', display: '🚂' },
          { text: 'Thuyền', display: '⛵' },
          { text: 'Tàu thủy', display: '🚢' },
          { text: 'Tên lửa', display: '🚀' },
        ],
      },
    ],
  },
  {
    id: 'nature',
    name: 'Thiên nhiên & Thời tiết',
    icon: '☀️',
    gradient: 'linear-gradient(135deg, #48cae4, #90e0ef)',
    subtopics: [
      {
        id: 'sky',
        name: 'Bầu trời & thời tiết',
        words: [
          { text: 'Mặt trời', display: '☀️' },
          { text: 'Mặt trăng', display: '🌙' },
          { text: 'Ngôi sao', display: '⭐' },
          { text: 'Mây', display: '☁️' },
          { text: 'Mưa', display: '🌧️' },
          { text: 'Cầu vồng', display: '🌈' },
          { text: 'Sấm sét', display: '⚡' },
          { text: 'Tuyết', display: '❄️' },
        ],
      },
      {
        id: 'plants',
        name: 'Cây cối & thiên nhiên',
        words: [
          { text: 'Cây', display: '🌳' },
          { text: 'Hoa', display: '🌸' },
          { text: 'Lá', display: '🍃' },
          { text: 'Núi', display: '⛰️' },
          { text: 'Biển', display: '🌊' },
          { text: 'Cỏ', display: '🌱' },
        ],
      },
    ],
  },
  {
    id: 'body',
    name: 'Cơ thể bé',
    icon: '🧍',
    gradient: 'linear-gradient(135deg, #f4978e, #f8ad9d)',
    subtopics: [
      {
        id: 'parts',
        name: 'Các bộ phận cơ thể',
        words: [
          { text: 'Mắt', display: '👁️' },
          { text: 'Mũi', display: '👃' },
          { text: 'Miệng', display: '👄' },
          { text: 'Tai', display: '👂' },
          { text: 'Tay', display: '✋' },
          { text: 'Chân', display: '🦵' },
          { text: 'Răng', display: '🦷' },
        ],
      },
    ],
  },
  {
    id: 'family',
    name: 'Gia đình',
    icon: '👪',
    gradient: 'linear-gradient(135deg, #ff8fab, #ffc2d1)',
    subtopics: [
      {
        id: 'members',
        name: 'Người thân',
        words: [
          { text: 'Bố', display: '👨' },
          { text: 'Mẹ', display: '👩' },
          { text: 'Ông', display: '👴' },
          { text: 'Bà', display: '👵' },
          { text: 'Em bé', display: '👶' },
          { text: 'Anh trai / Em trai', display: '👦' },
          { text: 'Chị gái / Em gái', display: '👧' },
        ],
      },
    ],
  },
  {
    id: 'food',
    name: 'Đồ ăn & Thức uống',
    icon: '🍚',
    gradient: 'linear-gradient(135deg, #ff9f1c, #ffbf69)',
    subtopics: [
      {
        id: 'meals',
        name: 'Món ăn',
        words: [
          { text: 'Cơm', display: '🍚' },
          { text: 'Phở', display: '🍜' },
          { text: 'Bánh mì', display: '🥖' },
          { text: 'Trứng', display: '🥚' },
          { text: 'Bánh', display: '🎂' },
          { text: 'Kem', display: '🍦' },
          { text: 'Kẹo', display: '🍬' },
          { text: 'Pizza', display: '🍕' },
        ],
      },
      {
        id: 'drinks',
        name: 'Đồ uống',
        words: [
          { text: 'Nước', display: '💧' },
          { text: 'Sữa', display: '🥛' },
          { text: 'Nước cam', display: '🧃' },
          { text: 'Trà', display: '🍵' },
          { text: 'Cà phê', display: '☕' },
          { text: 'Nước ngọt', display: '🥤' },
        ],
      },
    ],
  },
  {
    id: 'jobs',
    name: 'Nghề nghiệp',
    icon: '💼',
    gradient: 'linear-gradient(135deg, #3a86ff, #8ecae6)',
    subtopics: [
      {
        id: 'common',
        name: 'Nghề nghiệp quen thuộc',
        words: [
          { text: 'Bác sĩ', display: '🩺' },
          { text: 'Giáo viên', display: '📚' },
          { text: 'Cảnh sát', display: '🚓' },
          { text: 'Đầu bếp', display: '🥘' },
          { text: 'Lính cứu hỏa', display: '🚒' },
          { text: 'Nông dân', display: '🌾' },
          { text: 'Phi công', display: '✈️' },
          { text: 'Ca sĩ', display: '🎤' },
        ],
      },
    ],
  },
  {
    id: 'shapes',
    name: 'Hình khối',
    icon: '🔺',
    gradient: 'linear-gradient(135deg, #9d4edd, #c77dff)',
    subtopics: [
      {
        id: 'basic',
        name: 'Hình cơ bản',
        words: [
          { text: 'Hình tròn', display: '⚪' },
          { text: 'Hình vuông', display: '⬜' },
          { text: 'Hình tam giác', display: '🔺' },
          { text: 'Hình thoi', display: '🔶' },
          { text: 'Hình ngôi sao', display: '⭐' },
          { text: 'Hình trái tim', display: '❤️' },
        ],
      },
    ],
  },
  {
    id: 'emotions',
    name: 'Cảm xúc',
    icon: '😊',
    gradient: 'linear-gradient(135deg, #ffd60a, #ffe066)',
    subtopics: [
      {
        id: 'basic',
        name: 'Cảm xúc của bé',
        words: [
          { text: 'Vui', display: '😄' },
          { text: 'Buồn', display: '😢' },
          { text: 'Giận', display: '😠' },
          { text: 'Sợ', display: '😨' },
          { text: 'Ngạc nhiên', display: '😲' },
          { text: 'Yêu thích', display: '😍' },
          { text: 'Buồn ngủ', display: '😴' },
          { text: 'Xấu hổ', display: '😳' },
        ],
      },
    ],
  },
  {
    id: 'places',
    name: 'Nơi chốn',
    icon: '🏫',
    gradient: 'linear-gradient(135deg, #2a9d8f, #57cc99)',
    subtopics: [
      {
        id: 'common',
        name: 'Nơi quen thuộc',
        words: [
          { text: 'Trường học', display: '🏫' },
          { text: 'Bệnh viện', display: '🏥' },
          { text: 'Siêu thị', display: '🏪' },
          { text: 'Nhà', display: '🏠' },
          { text: 'Bãi biển', display: '🏖️' },
          { text: 'Sân bay', display: '✈️' },
          { text: 'Rạp chiếu phim', display: '🎬' },
        ],
      },
    ],
  },
];

export function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // Trình duyệt không hỗ trợ giọng đọc - bỏ qua, chỉ hiện chữ + hình.
  }
}
