
import { Level, Question, QuestionType, Role, User, Post, Document, Topic, Infographic, Lecture, Worksheet, PostCategory, CodeProblem } from './types';

export const MOCK_ADMIN: User = {
  id: 'admin-1',
  name: 'System Admin',
  email: 'admin@example.com',
  password: '123456', 
  role: Role.ADMIN,
  totalScore: 0,
  currentLevel: Level.EXPERT,
  medals: [],
  completedLevels: [],
  completedTopics: [],
  completedLectureIds: ['l10_f_02'],
  // Fix: Removed 'certificates' property as it does not exist on the User interface in types.ts
};

export const MOCK_TOPICS: Topic[] = [
  { id: 't_10_A', name: 'Chủ đề A: Máy tính & Xã hội tri thức', grade: 10, month: 9, description: 'Thông tin, dữ liệu, hệ đếm, phần cứng, phần mềm và pháp luật.', icon: 'fa-database' },
  { id: 't_10_B', name: 'Chủ đề B: Mạng máy tính & Internet', grade: 10, month: 10, description: 'Kiến trúc mạng, IoT, Cloud Computing và An ninh mạng.', icon: 'fa-cloud' },
  { id: 't_10_D', name: 'Chủ đề D: Đạo đức, pháp luật & Văn hóa số', grade: 10, month: 11, description: 'Bản quyền, danh tính số và văn hóa ứng xử.', icon: 'fa-gavel' },
  { id: 't_10_F', name: 'Chủ đề F: Lập trình cơ bản (Python)', grade: 10, month: 1, description: 'Ngôn ngữ Python: Biến, Lệnh, Rẽ nhánh, Lặp, Danh sách.', icon: 'fa-code' },
];

// --- NEW GAME DATA ---
export const GAME_LEVELS = [
    {
        id: 1,
        title: "Lời chào Python",
        desc: "In ra màn hình dòng chữ 'Hello Python'",
        input: "Không có",
        output: "Hello Python",
        template: "print()",
        hint: "Dùng hàm print() và dấu nháy đơn hoặc kép."
    },
    {
        id: 2,
        title: "Phép cộng bí ẩn",
        desc: "Nhập vào 2 số nguyên a và b. In ra tổng của chúng.",
        input: "Hai số nguyên a, b trên 2 dòng",
        output: "Tổng a + b",
        template: "a = int(input())\nb = int(input())\n# Tính tổng và in ra\n",
        hint: "Sử dụng toán tử +."
    },
    {
        id: 3,
        title: "Kiểm tra vé xem phim",
        desc: "Nhập vào tuổi (số nguyên). Nếu tuổi >= 13 in 'Duoc xem', ngược lại in 'Khong duoc xem'.",
        input: "Một số nguyên n (tuổi)",
        output: "'Duoc xem' hoặc 'Khong duoc xem'",
        template: "age = int(input())\nif ... :\n    print('Duoc xem')\nelse:\n    print('Khong duoc xem')",
        hint: "Cấu trúc if-else cơ bản."
    },
    {
        id: 4,
        title: "Vòng lặp thần kỳ",
        desc: "In ra các số từ 1 đến n (nhập từ bàn phím), mỗi số trên một dòng.",
        input: "Số nguyên n",
        output: "Các số 1, 2, ..., n",
        template: "n = int(input())\nfor i in range(...):\n    print(...)",
        hint: "Hàm range(start, stop) chạy đến stop - 1."
    },
    {
        id: 5,
        title: "Tổng danh sách",
        desc: "Tính tổng các phần tử trong một danh sách số nguyên nhập vào.",
        input: "Dòng 1: n. Dòng 2: n số nguyên cách nhau bởi dấu cách.",
        output: "Tổng các số",
        template: "n = int(input())\narr = list(map(int, input().split()))\n\n# Tính tổng\n",
        hint: "Dùng hàm sum() hoặc vòng lặp for duyệt danh sách."
    }
];

export const MOCK_CODE_PROBLEMS: CodeProblem[] = [
  {
    id: 'if-easy',
    title: '[Dễ] Câu lệnh If: Kiểm tra số chẵn lẻ',
    description: 'Viết chương trình nhập vào một số nguyên n. \n- Nếu n là số chẵn, in ra "Chan".\n- Nếu n là số lẻ, in ra "Le".',
    inputFormat: 'Một số nguyên n duy nhất.',
    outputFormat: 'Chuỗi "Chan" hoặc "Le".',
    examples: [
        { input: '4', output: 'Chan', explanation: '4 chia hết cho 2 nên là số chẵn.' },
        { input: '7', output: 'Le', explanation: '7 không chia hết cho 2 nên là số lẻ.' }
    ],
    template: {
        python: '# Nhập số nguyên n\nn = int(input())\n\n# Viết câu lệnh if-else tại đây\n',
    },
    difficulty: 'EASY',
    topicId: 't_10_F',
    createdAt: new Date().toISOString()
  },
  {
    id: 'if-medium',
    title: '[Trung bình] Câu lệnh If: Phân loại tam giác',
    description: 'Nhập vào 3 số thực a, b, c là độ dài 3 cạnh. Kiểm tra xem đó có phải là tam giác không. Nếu có, hãy phân loại:\n- Nếu 3 cạnh bằng nhau: In "Tam giac deu".\n- Nếu có 2 cạnh bằng nhau: In "Tam giac can".\n- Nếu là tam giác thường: In "Tam giac thuong".\n- Nếu không phải tam giác: In "Khong phai tam giac".',
    inputFormat: '3 số thực a, b, c mỗi số trên một dòng.',
    outputFormat: 'Loại tam giác tương ứng.',
    examples: [
        { input: '3\n3\n3', output: 'Tam giac deu' },
        { input: '3\n4\n5', output: 'Tam giac thuong' },
        { input: '1\n1\n5', output: 'Khong phai tam giac' }
    ],
    template: {
        python: 'a = float(input())\nb = float(input())\nc = float(input())\n\n# Kiểm tra điều kiện tam giác: a+b>c và a+c>b và b+c>a\n# Sau đó dùng if-elif-else để phân loại\n',
    },
    difficulty: 'MEDIUM',
    topicId: 't_10_F',
    createdAt: new Date().toISOString()
  },
  {
    id: 'if-hard',
    title: '[Khó] Câu lệnh If: Tính thuế thu nhập',
    description: 'Viết chương trình tính thuế thu nhập cá nhân (triệu VNĐ) theo quy tắc:\n- Thu nhập <= 11 triệu: 0% thuế (In 0).\n- 11 < Thu nhập <= 18 triệu: Thuế = (Thu nhập - 11) * 5%.\n- Thu nhập > 18 triệu: Thuế = (7 * 5%) + (Thu nhập - 18) * 10%.\n(Lưu ý: Kết quả làm tròn đến 2 chữ số thập phân).',
    inputFormat: 'Một số thực x là thu nhập (triệu đồng).',
    outputFormat: 'Số tiền thuế phải nộp.',
    examples: [
        { input: '10', output: '0.0' },
        { input: '15', output: '0.2', explanation: '(15-11)*0.05 = 0.2' },
        { input: '25', output: '1.05', explanation: '0.35 + (25-18)*0.1 = 1.05' }
    ],
    template: {
        python: 'income = float(input())\n\ntax = 0\n# Thực hiện tính thuế theo các bậc thu nhập\n\nprint(round(tax, 2))\n',
    },
    difficulty: 'HARD',
    topicId: 't_10_F',
    createdAt: new Date().toISOString()
  }
];

export const MOCK_QUESTIONS: Question[] = [
  { id: 'q_A_1', topicId: 't_10_A', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTRO, content: 'Thiết bị nào sau đây là thiết bị vào?', options: ['Bàn phím', 'Màn hình', 'Máy in', 'Loa'], correctAnswer: 'Bàn phím' },
  { id: 'q_A_2', topicId: 't_10_A', type: QuestionType.TRUE_FALSE, level: Level.INTRO, content: 'RAM là bộ nhớ lưu trữ dữ liệu lâu dài.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_A_3', topicId: 't_10_A', type: QuestionType.SHORT_ANSWER, level: Level.INTRO, content: 'Đơn vị đo lượng thông tin cơ bản nhất là gì?', correctAnswer: 'Bit' },
  { id: 'q_A_4', topicId: 't_10_A', type: QuestionType.DRAG_DROP, level: Level.INTRO, content: 'Sắp xếp các đơn vị đo thông tin từ nhỏ đến lớn: KB, Byte, MB, GB', options: ['Byte', 'KB', 'MB', 'GB'], correctAnswer: 'Byte, KB, MB, GB' },
  { id: 'q_A_5', topicId: 't_10_A', type: QuestionType.SHORT_ESSAY, level: Level.INTRO, content: 'Nêu định nghĩa cơ bản về máy tính.', correctAnswer: 'Máy tính là thiết bị điện tử có khả năng xử lý thông tin tự động theo chương trình.' },
  { id: 'q_A_6', topicId: 't_10_A', type: QuestionType.MULTIPLE_CHOICE, level: Level.ELEMENTARY, content: 'Chức năng chính của CPU là gì?', options: ['Lưu trữ dữ liệu', 'Thực thi các lệnh của chương trình', 'Hiển thị hình ảnh', 'Kết nối mạng'], correctAnswer: 'Thực thi các lệnh của chương trình' },
  { id: 'q_A_7', topicId: 't_10_A', type: QuestionType.TRUE_FALSE, level: Level.ELEMENTARY, content: 'Hệ điều hành là phần mềm ứng dụng.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_A_8', topicId: 't_10_A', type: QuestionType.SHORT_ANSWER, level: Level.ELEMENTARY, content: '1 KB bằng bao nhiêu Byte?', correctAnswer: '1024' },
  { id: 'q_A_9', topicId: 't_10_A', type: QuestionType.DRAG_DROP, level: Level.ELEMENTARY, content: 'Ghép nối thiết bị với chức năng: 1. CPU, 2. RAM, 3. HDD', options: ['Xử lý', 'Bộ nhớ tạm', 'Lưu trữ lâu dài'], correctAnswer: '1-Xử lý, 2-Bộ nhớ tạm, 3-Lưu trữ lâu dài' },
  { id: 'q_A_10', topicId: 't_10_A', type: QuestionType.SHORT_ESSAY, level: Level.ELEMENTARY, content: 'Phân biệt phần cứng và phần mềm.', correctAnswer: 'Phần cứng là các thiết bị vật lý, phần mềm là các chương trình chạy trên phần cứng.' },
  { id: 'q_A_11', topicId: 't_10_A', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTERMEDIATE, content: 'Mã hóa thông tin là quá trình:', options: ['Chuyển đổi thông tin thành dữ liệu nhị phân', 'Xóa thông tin', 'Sao chép thông tin', 'In thông tin ra giấy'], correctAnswer: 'Chuyển đổi thông tin thành dữ liệu nhị phân' },
  { id: 'q_A_12', topicId: 't_10_A', type: QuestionType.TRUE_FALSE, level: Level.INTERMEDIATE, content: 'IoT chỉ bao gồm các máy tính cá nhân kết nối với nhau.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_A_13', topicId: 't_10_A', type: QuestionType.SHORT_ANSWER, level: Level.INTERMEDIATE, content: 'Hệ đếm nhị phân sử dụng các chữ số nào?', correctAnswer: '0 và 1' },
  { id: 'q_A_14', topicId: 't_10_A', type: QuestionType.DRAG_DROP, level: Level.INTERMEDIATE, content: 'Phân loại các phần mềm sau: Windows, Word, Excel, Linux', options: ['Hệ điều hành', 'Phần mềm ứng dụng'], correctAnswer: 'Windows-Hệ điều hành, Linux-Hệ điều hành, Word-Phần mềm ứng dụng, Excel-Phần mềm ứng dụng' },
  { id: 'q_A_15', topicId: 't_10_A', type: QuestionType.SHORT_ESSAY, level: Level.INTERMEDIATE, content: 'Giải thích vai trò của IoT trong đời sống.', correctAnswer: 'IoT giúp kết nối các thiết bị thông minh, tự động hóa và nâng cao chất lượng cuộc sống.' },
  { id: 'q_A_16', topicId: 't_10_A', type: QuestionType.MULTIPLE_CHOICE, level: Level.ADVANCED, content: 'Kiến trúc Von Neumann bao gồm các thành phần chính nào?', options: ['CPU, Bộ nhớ, I/O', 'Màn hình, Bàn phím, Chuột', 'ALU, CU, Registers', 'RAM, ROM, Cache'], correctAnswer: 'CPU, Bộ nhớ, I/O' },
  { id: 'q_A_17', topicId: 't_10_A', type: QuestionType.TRUE_FALSE, level: Level.ADVANCED, content: 'Điện toán đám mây không yêu cầu kết nối Internet.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_A_18', topicId: 't_10_A', type: QuestionType.SHORT_ANSWER, level: Level.ADVANCED, content: 'Chuyển đổi số 10 (thập phân) sang nhị phân.', correctAnswer: '1010' },
  { id: 'q_A_19', topicId: 't_10_A', type: QuestionType.DRAG_DROP, level: Level.ADVANCED, content: 'Sắp xếp các thế hệ máy tính theo thứ tự thời gian: Đèn điện tử, Transistor, IC, Vi xử lý', options: ['Đèn điện tử', 'Transistor', 'IC', 'Vi xử lý'], correctAnswer: 'Đèn điện tử, Transistor, IC, Vi xử lý' },
  { id: 'q_A_20', topicId: 't_10_A', type: QuestionType.SHORT_ESSAY, level: Level.ADVANCED, content: 'Phân tích tác động của Trí tuệ nhân tạo (AI) đối với xã hội tri thức.', correctAnswer: 'AI giúp tự động hóa công việc, tăng năng suất nhưng cũng đặt ra thách thức về việc làm và đạo đức.' },
  { id: 'q_B_1', topicId: 't_10_B', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTRO, content: 'Mạng LAN là viết tắt của từ gì?', options: ['Local Area Network', 'Large Area Network', 'Local Access Network', 'Logical Area Network'], correctAnswer: 'Local Area Network' },
  { id: 'q_B_2', topicId: 't_10_B', type: QuestionType.TRUE_FALSE, level: Level.INTRO, content: 'Internet là mạng máy tính lớn nhất toàn cầu.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_B_3', topicId: 't_10_B', type: QuestionType.SHORT_ANSWER, level: Level.INTRO, content: 'Thiết bị dùng để kết nối các máy tính trong mạng LAN là gì?', correctAnswer: 'Switch' },
  { id: 'q_B_4', topicId: 't_10_B', type: QuestionType.DRAG_DROP, level: Level.INTRO, content: 'Phân loại mạng theo phạm vi địa lý: LAN, WAN, MAN', options: ['Mạng cục bộ', 'Mạng diện rộng', 'Mạng đô thị'], correctAnswer: 'LAN-Mạng cục bộ, WAN-Mạng diện rộng, MAN-Mạng đô thị' },
  { id: 'q_B_5', topicId: 't_10_B', type: QuestionType.SHORT_ESSAY, level: Level.INTRO, content: 'Nêu khái niệm về mạng máy tính.', correctAnswer: 'Mạng máy tính là tập hợp các máy tính được kết nối với nhau để chia sẻ dữ liệu và tài nguyên.' },
  { id: 'q_B_6', topicId: 't_10_B', type: QuestionType.MULTIPLE_CHOICE, level: Level.ELEMENTARY, content: 'Giao thức phổ biến nhất trên Internet là gì?', options: ['TCP/IP', 'HTTP', 'FTP', 'SMTP'], correctAnswer: 'TCP/IP' },
  { id: 'q_B_7', topicId: 't_10_B', type: QuestionType.TRUE_FALSE, level: Level.ELEMENTARY, content: 'Địa chỉ IP dùng để định danh duy nhất một thiết bị trên mạng.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_B_8', topicId: 't_10_B', type: QuestionType.SHORT_ANSWER, level: Level.ELEMENTARY, content: 'Dịch vụ WWW viết tắt của từ gì?', correctAnswer: 'World Wide Web' },
  { id: 'q_B_9', topicId: 't_10_B', type: QuestionType.DRAG_DROP, level: Level.ELEMENTARY, content: 'Ghép nối giao thức với chức năng: HTTP, FTP, SMTP', options: ['Truyền tải web', 'Truyền tệp', 'Gửi email'], correctAnswer: 'HTTP-Truyền tải web, FTP-Truyền tệp, SMTP-Gửi email' },
  { id: 'q_B_10', topicId: 't_10_B', type: QuestionType.SHORT_ESSAY, level: Level.ELEMENTARY, content: 'Phân biệt Internet và Intranet.', correctAnswer: 'Internet là mạng toàn cầu công cộng, Intranet là mạng nội bộ dùng riêng cho một tổ chức.' },
  { id: 'q_B_11', topicId: 't_10_B', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTERMEDIATE, content: 'Thiết bị định tuyến (Router) hoạt động ở tầng nào của mô hình OSI?', options: ['Tầng mạng (Network)', 'Tầng liên kết dữ liệu (Data Link)', 'Tầng giao vận (Transport)', 'Tầng ứng dụng (Application)'], correctAnswer: 'Tầng mạng (Network)' },
  { id: 'q_B_12', topicId: 't_10_B', type: QuestionType.TRUE_FALSE, level: Level.INTERMEDIATE, content: 'Mạng không dây (Wi-Fi) sử dụng sóng vô tuyến để truyền dữ liệu.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_B_13', topicId: 't_10_B', type: QuestionType.SHORT_ANSWER, level: Level.INTERMEDIATE, content: 'Tên miền (Domain Name) được phân giải thành địa chỉ IP nhờ hệ thống nào?', correctAnswer: 'DNS' },
  { id: 'q_B_14', topicId: 't_10_B', type: QuestionType.DRAG_DROP, level: Level.INTERMEDIATE, content: 'Sắp xếp các tầng của mô hình TCP/IP từ dưới lên trên: Application, Transport, Internet, Network Access', options: ['Application', 'Transport', 'Internet', 'Network Access'], correctAnswer: 'Network Access, Internet, Transport, Application' },
  { id: 'q_B_15', topicId: 't_10_B', type: QuestionType.SHORT_ESSAY, level: Level.INTERMEDIATE, content: 'Giải thích nguyên lý hoạt động của DNS.', correctAnswer: 'DNS hoạt động như một danh bạ, dịch tên miền dễ nhớ thành địa chỉ IP để máy tính có thể giao tiếp.' },
  { id: 'q_B_16', topicId: 't_10_B', type: QuestionType.MULTIPLE_CHOICE, level: Level.ADVANCED, content: 'Địa chỉ IPv6 có độ dài bao nhiêu bit?', options: ['128 bit', '32 bit', '64 bit', '256 bit'], correctAnswer: '128 bit' },
  { id: 'q_B_17', topicId: 't_10_B', type: QuestionType.TRUE_FALSE, level: Level.ADVANCED, content: 'Tường lửa (Firewall) chỉ có thể là phần mềm.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_B_18', topicId: 't_10_B', type: QuestionType.SHORT_ANSWER, level: Level.ADVANCED, content: 'Giao thức nào đảm bảo truyền dữ liệu tin cậy (có kiểm tra lỗi và truyền lại)?', correctAnswer: 'TCP' },
  { id: 'q_B_19', topicId: 't_10_B', type: QuestionType.DRAG_DROP, level: Level.ADVANCED, content: 'Ghép nối các loại mã độc: Virus, Trojan, Ransomware', options: ['Lây nhiễm file', 'Giả mạo phần mềm hữu ích', 'Mã hóa tống tiền'], correctAnswer: 'Virus-Lây nhiễm file, Trojan-Giả mạo phần mềm hữu ích, Ransomware-Mã hóa tống tiền' },
  { id: 'q_B_20', topicId: 't_10_B', type: QuestionType.SHORT_ESSAY, level: Level.ADVANCED, content: 'Phân tích ưu nhược điểm của Cloud Computing (Điện toán đám mây).', correctAnswer: 'Ưu điểm: Tiết kiệm chi phí, linh hoạt, dễ mở rộng. Nhược điểm: Phụ thuộc Internet, rủi ro bảo mật dữ liệu.' },
  { id: 'q_D_1', topicId: 't_10_D', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTRO, content: 'Hành vi nào sau đây vi phạm bản quyền?', options: ['Sao chép phần mềm lậu', 'Sử dụng phần mềm mã nguồn mở', 'Trích dẫn có ghi nguồn', 'Mua bản quyền phần mềm'], correctAnswer: 'Sao chép phần mềm lậu' },
  { id: 'q_D_2', topicId: 't_10_D', type: QuestionType.TRUE_FALSE, level: Level.INTRO, content: 'Chia sẻ thông tin sai sự thật trên mạng xã hội là vi phạm pháp luật.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_D_3', topicId: 't_10_D', type: QuestionType.SHORT_ANSWER, level: Level.INTRO, content: 'Luật điều chỉnh các hành vi trên không gian mạng ở Việt Nam gọi là gì?', correctAnswer: 'Luật An ninh mạng' },
  { id: 'q_D_4', topicId: 't_10_D', type: QuestionType.DRAG_DROP, level: Level.INTRO, content: 'Phân loại hành vi: Tốt, Xấu', options: ['Bảo vệ mật khẩu', 'Chia sẻ tin giả', 'Tôn trọng người khác', 'Bắt nạt qua mạng'], correctAnswer: 'Tốt: Bảo vệ mật khẩu, Tôn trọng người khác; Xấu: Chia sẻ tin giả, Bắt nạt qua mạng' },
  { id: 'q_D_5', topicId: 't_10_D', type: QuestionType.SHORT_ESSAY, level: Level.INTRO, content: 'Thế nào là văn hóa ứng xử trên không gian mạng?', correctAnswer: 'Là cách giao tiếp, ứng xử lịch sự, tôn trọng pháp luật và người khác khi sử dụng Internet.' },
  { id: 'q_D_6', topicId: 't_10_D', type: QuestionType.MULTIPLE_CHOICE, level: Level.ELEMENTARY, content: 'Phần mềm mã nguồn mở có đặc điểm gì?', options: ['Miễn phí và được phép sửa đổi mã nguồn', 'Phải trả phí để sử dụng', 'Không được phép sao chép', 'Chỉ dùng cho mục đích thương mại'], correctAnswer: 'Miễn phí và được phép sửa đổi mã nguồn' },
  { id: 'q_D_7', topicId: 't_10_D', type: QuestionType.TRUE_FALSE, level: Level.ELEMENTARY, content: 'Mọi thông tin trên Internet đều đáng tin cậy.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_D_8', topicId: 't_10_D', type: QuestionType.SHORT_ANSWER, level: Level.ELEMENTARY, content: 'Hành vi sử dụng danh tính của người khác trên mạng gọi là gì?', correctAnswer: 'Mạo danh' },
  { id: 'q_D_9', topicId: 't_10_D', type: QuestionType.DRAG_DROP, level: Level.ELEMENTARY, content: 'Ghép nối loại phần mềm: Freeware, Shareware, Commercial', options: ['Miễn phí hoàn toàn', 'Dùng thử', 'Phải mua'], correctAnswer: 'Freeware-Miễn phí hoàn toàn, Shareware-Dùng thử, Commercial-Phải mua' },
  { id: 'q_D_10', topicId: 't_10_D', type: QuestionType.SHORT_ESSAY, level: Level.ELEMENTARY, content: 'Nêu các biện pháp bảo vệ thông tin cá nhân trên mạng.', correctAnswer: 'Sử dụng mật khẩu mạnh, không chia sẻ thông tin nhạy cảm, bật xác thực 2 bước.' },
  { id: 'q_D_11', topicId: 't_10_D', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTERMEDIATE, content: 'Giấy phép Creative Commons (CC) dùng để làm gì?', options: ['Cấp quyền chia sẻ và sử dụng tác phẩm', 'Bảo vệ phần cứng', 'Mã hóa dữ liệu', 'Ngăn chặn virus'], correctAnswer: 'Cấp quyền chia sẻ và sử dụng tác phẩm' },
  { id: 'q_D_12', topicId: 't_10_D', type: QuestionType.TRUE_FALSE, level: Level.INTERMEDIATE, content: 'Việc hack vào hệ thống của trường học để sửa điểm là hành vi hợp pháp nếu không ai biết.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_D_13', topicId: 't_10_D', type: QuestionType.SHORT_ANSWER, level: Level.INTERMEDIATE, content: 'Quyền tác giả phát sinh khi nào?', correctAnswer: 'Khi tác phẩm được sáng tạo và thể hiện dưới hình thức vật chất' },
  { id: 'q_D_14', topicId: 't_10_D', type: QuestionType.DRAG_DROP, level: Level.INTERMEDIATE, content: 'Ghép nối các điều khoản CC: BY, NC, ND', options: ['Ghi công', 'Phi thương mại', 'Không phái sinh'], correctAnswer: 'BY-Ghi công, NC-Phi thương mại, ND-Không phái sinh' },
  { id: 'q_D_15', topicId: 't_10_D', type: QuestionType.SHORT_ESSAY, level: Level.INTERMEDIATE, content: 'Hậu quả của việc nghiện Internet và game online là gì?', correctAnswer: 'Ảnh hưởng sức khỏe, học tập sa sút, mất kết nối với thế giới thực, dễ bị lừa đảo.' },
  { id: 'q_D_16', topicId: 't_10_D', type: QuestionType.MULTIPLE_CHOICE, level: Level.ADVANCED, content: 'Theo Luật An ninh mạng, dữ liệu cá nhân của người dùng Việt Nam phải được lưu trữ ở đâu?', options: ['Tại Việt Nam', 'Tại máy chủ quốc tế', 'Bất cứ đâu', 'Không bắt buộc'], correctAnswer: 'Tại Việt Nam' },
  { id: 'q_D_17', topicId: 't_10_D', type: QuestionType.TRUE_FALSE, level: Level.ADVANCED, content: 'Deepfake là công nghệ dùng AI để tạo ra video/âm thanh giả mạo.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_D_18', topicId: 't_10_D', type: QuestionType.SHORT_ANSWER, level: Level.ADVANCED, content: 'Tội phạm công nghệ cao thường sử dụng hình thức lừa đảo qua email gọi là gì?', correctAnswer: 'Phishing' },
  { id: 'q_D_19', topicId: 't_10_D', type: QuestionType.DRAG_DROP, level: Level.ADVANCED, content: 'Sắp xếp các bước xử lý khi phát hiện bị lộ lọt dữ liệu cá nhân', options: ['Đổi mật khẩu', 'Báo cáo cơ quan chức năng', 'Thông báo cho bạn bè'], correctAnswer: 'Đổi mật khẩu, Thông báo cho bạn bè, Báo cáo cơ quan chức năng' },
  { id: 'q_D_20', topicId: 't_10_D', type: QuestionType.SHORT_ESSAY, level: Level.ADVANCED, content: 'Phân tích những thách thức về đạo đức khi phát triển Trí tuệ nhân tạo.', correctAnswer: 'Thiên kiến thuật toán, quyền riêng tư, trách nhiệm pháp lý khi AI gây lỗi, và nguy cơ vũ khí hóa AI.' },
  { id: 'q_F_1', topicId: 't_10_F', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTRO, content: 'Trong Python, hàm nào dùng để in dữ liệu ra màn hình?', options: ['print()', 'output()', 'echo()', 'write()'], correctAnswer: 'print()' },
  { id: 'q_F_2', topicId: 't_10_F', type: QuestionType.TRUE_FALSE, level: Level.INTRO, content: 'Python phân biệt chữ hoa và chữ thường.', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_F_3', topicId: 't_10_F', type: QuestionType.SHORT_ANSWER, level: Level.INTRO, content: 'Ký hiệu nào dùng để bắt đầu một dòng chú thích (comment) trong Python?', correctAnswer: '#' },
  { id: 'q_F_4', topicId: 't_10_F', type: QuestionType.DRAG_DROP, level: Level.INTRO, content: 'Ghép nối kiểu dữ liệu: int, float, str', options: ['Số nguyên', 'Số thực', 'Chuỗi'], correctAnswer: 'int-Số nguyên, float-Số thực, str-Chuỗi' },
  { id: 'q_F_5', topicId: 't_10_F', type: QuestionType.SHORT_ESSAY, level: Level.INTRO, content: 'Biến trong lập trình là gì?', correctAnswer: 'Biến là tên gọi của một vùng nhớ dùng để lưu trữ dữ liệu trong quá trình chương trình thực thi.' },
  { id: 'q_F_6', topicId: 't_10_F', type: QuestionType.MULTIPLE_CHOICE, level: Level.ELEMENTARY, content: 'Toán tử nào dùng để lấy phần dư của phép chia trong Python?', options: ['%', '/', '//', '**'], correctAnswer: '%' },
  { id: 'q_F_7', topicId: 't_10_F', type: QuestionType.TRUE_FALSE, level: Level.ELEMENTARY, content: 'Lệnh input() trong Python luôn trả về dữ liệu kiểu chuỗi (str).', options: ['Đúng', 'Sai'], correctAnswer: 'Đúng' },
  { id: 'q_F_8', topicId: 't_10_F', type: QuestionType.SHORT_ANSWER, level: Level.ELEMENTARY, content: 'Kết quả của phép toán 5 ** 2 trong Python là bao nhiêu?', correctAnswer: '25' },
  { id: 'q_F_9', topicId: 't_10_F', type: QuestionType.DRAG_DROP, level: Level.ELEMENTARY, content: 'Ghép nối toán tử so sánh: ==, !=, >=', options: ['Bằng', 'Khác', 'Lớn hơn hoặc bằng'], correctAnswer: '==-Bằng, !=-Khác, >=-Lớn hơn hoặc bằng' },
  { id: 'q_F_10', topicId: 't_10_F', type: QuestionType.SHORT_ESSAY, level: Level.ELEMENTARY, content: 'Giải thích sự khác nhau giữa = và == trong Python.', correctAnswer: '= là toán tử gán giá trị, == là toán tử so sánh bằng.' },
  { id: 'q_F_11', topicId: 't_10_F', type: QuestionType.MULTIPLE_CHOICE, level: Level.INTERMEDIATE, content: 'Cấu trúc rẽ nhánh nào đúng cú pháp trong Python?', options: ['if condition:', 'if (condition) then', 'if condition then', 'if condition {}'], correctAnswer: 'if condition:' },
  { id: 'q_F_12', topicId: 't_10_F', type: QuestionType.TRUE_FALSE, level: Level.INTERMEDIATE, content: 'Vòng lặp while sẽ dừng lại khi điều kiện kiểm tra trả về True.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_F_13', topicId: 't_10_F', type: QuestionType.SHORT_ANSWER, level: Level.INTERMEDIATE, content: 'Hàm nào dùng để lấy độ dài của một danh sách (list) trong Python?', correctAnswer: 'len()' },
  { id: 'q_F_14', topicId: 't_10_F', type: QuestionType.DRAG_DROP, level: Level.INTERMEDIATE, content: 'Sắp xếp các từ khóa để tạo thành cấu trúc if-else hoàn chỉnh', options: ['if', 'elif', 'else'], correctAnswer: 'if, elif, else' },
  { id: 'q_F_15', topicId: 't_10_F', type: QuestionType.SHORT_ESSAY, level: Level.INTERMEDIATE, content: 'Mô tả hoạt động của vòng lặp for trong Python.', correctAnswer: 'Vòng lặp for dùng để duyệt qua các phần tử của một chuỗi, danh sách hoặc một dải giá trị (range).' },
  { id: 'q_F_16', topicId: 't_10_F', type: QuestionType.MULTIPLE_CHOICE, level: Level.ADVANCED, content: 'Phương thức nào dùng để thêm một phần tử vào cuối danh sách (list)?', options: ['append()', 'add()', 'insert()', 'push()'], correctAnswer: 'append()' },
  { id: 'q_F_17', topicId: 't_10_F', type: QuestionType.TRUE_FALSE, level: Level.ADVANCED, content: 'Trong Python, chỉ số (index) của phần tử đầu tiên trong danh sách là 1.', options: ['Đúng', 'Sai'], correctAnswer: 'Sai' },
  { id: 'q_F_18', topicId: 't_10_F', type: QuestionType.SHORT_ANSWER, level: Level.ADVANCED, content: 'Từ khóa nào dùng để định nghĩa một hàm trong Python?', correctAnswer: 'def' },
  { id: 'q_F_19', topicId: 't_10_F', type: QuestionType.DRAG_DROP, level: Level.ADVANCED, content: 'Ghép nối các phương thức của chuỗi: upper(), lower(), split()', options: ['In hoa', 'In thường', 'Tách chuỗi'], correctAnswer: 'upper()-In hoa, lower()-In thường, split()-Tách chuỗi' },
  { id: 'q_F_20', topicId: 't_10_F', type: QuestionType.SHORT_ESSAY, level: Level.ADVANCED, content: 'Giải thích khái niệm đệ quy (recursion) trong lập trình.', correctAnswer: 'Đệ quy là kỹ thuật lập trình mà trong đó một hàm gọi lại chính nó để giải quyết các bài toán nhỏ hơn cho đến khi đạt điều kiện dừng.' }
];

export const MOCK_POSTS: Post[] = [];
export const MOCK_DOCS: Document[] = [];
export const MOCK_INFOGRAPHICS: Infographic[] = [];
export const MOCK_LECTURES: Lecture[] = [];
export const MOCK_WORKSHEETS: Worksheet[] = [];
