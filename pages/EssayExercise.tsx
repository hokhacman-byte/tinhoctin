import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { gradeEssayFromImage } from '../services/geminiService';

const MOCK_ESSAY_PROBLEMS = [
    {
        id: 'essay_a1',
        title: 'Chủ đề A: Máy tính và xã hội tri thức - IoT',
        description: 'Internet vạn vật (IoT) là gì? Hãy nêu 3 ví dụ về ứng dụng của IoT trong đời sống hằng ngày và giải thích lợi ích của chúng.',
        rubric: 'Học sinh cần nêu được khái niệm IoT (mạng lưới các thiết bị kết nối Internet có thể thu thập và trao đổi dữ liệu). Nêu đúng 3 ví dụ (nhà thông minh, đồng hồ thông minh, nông nghiệp thông minh...). Giải thích được lợi ích (tiết kiệm thời gian, công sức, tối ưu hóa tài nguyên).'
    },
    {
        id: 'essay_a2',
        title: 'Chủ đề A: Điện toán đám mây',
        description: 'Điện toán đám mây (Cloud Computing) mang lại những lợi ích gì cho người sử dụng cá nhân và doanh nghiệp? Kể tên 2 dịch vụ lưu trữ đám mây phổ biến.',
        rubric: 'Học sinh nêu được lợi ích: truy cập mọi lúc mọi nơi, tiết kiệm chi phí phần cứng, dễ dàng chia sẻ, sao lưu an toàn. Nêu được 2 dịch vụ (Google Drive, OneDrive, Dropbox, iCloud...).'
    },
    {
        id: 'essay_b1',
        title: 'Chủ đề B: Mạng máy tính - LAN và WAN',
        description: 'Hãy phân biệt mạng LAN và mạng WAN. Cho ví dụ thực tế về mỗi loại mạng.',
        rubric: 'Học sinh cần nêu được: LAN là mạng cục bộ (phạm vi nhỏ như phòng máy, tòa nhà). WAN là mạng diện rộng (phạm vi quốc gia, toàn cầu). Ví dụ LAN: mạng wifi ở nhà, mạng phòng máy trường học. Ví dụ WAN: mạng Internet.'
    },
    {
        id: 'essay_b2',
        title: 'Chủ đề B: An toàn trên không gian mạng',
        description: 'Khi sử dụng mạng xã hội, em cần làm gì để bảo vệ thông tin cá nhân và phòng tránh các rủi ro trên không gian mạng?',
        rubric: 'Học sinh nêu được các biện pháp: không chia sẻ thông tin cá nhân nhạy cảm (địa chỉ, số điện thoại, mật khẩu), sử dụng mật khẩu mạnh, bật xác thực 2 bước, không click vào link lạ, cảnh giác với tin nhắn lừa đảo.'
    },
    {
        id: 'essay_e1',
        title: 'Chủ đề E: Ứng dụng tin học - Xử lý ảnh',
        description: 'Tại sao chúng ta cần phần mềm chỉnh sửa ảnh? Nêu các thao tác cơ bản khi chỉnh sửa một bức ảnh số.',
        rubric: 'Học sinh nêu được mục đích: làm đẹp ảnh, phục chế ảnh cũ, tạo hiệu ứng nghệ thuật, cắt ghép. Nêu được các thao tác cơ bản: cắt (crop), xoay, chỉnh độ sáng/độ tương phản, thay đổi kích thước, thêm văn bản.'
    },
    {
        id: 'essay_f1',
        title: 'Chủ đề F: Lập trình - Thuật toán',
        description: 'Thuật toán là gì? Nêu các tính chất cơ bản của thuật toán và trình bày một ví dụ về thuật toán trong đời sống hằng ngày.',
        rubric: 'Học sinh nêu được khái niệm thuật toán (dãy hữu hạn các bước để giải quyết vấn đề). Nêu được các tính chất: tính dừng, tính xác định, tính đúng đắn. Ví dụ thực tế: thuật toán nấu cơm, pha trà, giải phương trình.'
    },
    {
        id: 'essay_f2',
        title: 'Chủ đề F: Lập trình - Cấu trúc rẽ nhánh',
        description: 'Trong lập trình Python, cấu trúc rẽ nhánh (if-else) được sử dụng khi nào? Viết ý tưởng (không cần viết code) để kiểm tra một số nguyên N là số chẵn hay số lẻ.',
        rubric: 'Học sinh nêu được: Cấu trúc rẽ nhánh dùng để thực hiện các hành động khác nhau tùy thuộc vào điều kiện đúng hay sai. Ý tưởng kiểm tra chẵn lẻ: Lấy N chia lấy dư cho 2 (N % 2). Nếu phần dư bằng 0 thì là số chẵn, ngược lại là số lẻ.'
    },
    {
        id: 'essay_g1',
        title: 'Chủ đề G: Hướng nghiệp với Tin học',
        description: 'Em hãy kể tên 3 ngành nghề thuộc lĩnh vực Tin học đang có nhu cầu nhân lực cao hiện nay. Nêu ngắn gọn đặc điểm của một ngành nghề mà em yêu thích nhất.',
        rubric: 'Học sinh kể được 3 ngành nghề (Lập trình viên, Chuyên gia an ninh mạng, Kỹ sư trí tuệ nhân tạo, Thiết kế đồ họa, Quản trị mạng...). Trình bày được đặc điểm cơ bản của 1 ngành nghề đã chọn (công việc làm gì, yêu cầu kỹ năng gì).'
    }
];

const EssayExercise = () => {
    const navigate = useNavigate();
    const { currentUser } = useApp();
    const [currentProblemId, setCurrentProblemId] = useState(MOCK_ESSAY_PROBLEMS[0].id);
    
    const [selectedImages, setSelectedImages] = useState<{ dataUrl: string, base64: string, mimeType: string }[]>([]);
    
    const [isGrading, setIsGrading] = useState(false);
    const [result, setResult] = useState<any>(null);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const currentProblem = MOCK_ESSAY_PROBLEMS.find(p => p.id === currentProblemId) || MOCK_ESSAY_PROBLEMS[0];

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;

        if (selectedImages.length + files.length > 10) {
            alert("Bạn chỉ có thể tải lên tối đa 10 ảnh.");
            return;
        }

        const newImages: { dataUrl: string, base64: string, mimeType: string }[] = [];
        let loadedCount = 0;

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataUrl = event.target?.result as string;
                const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
                if (matches && matches.length === 3) {
                    newImages.push({
                        dataUrl,
                        mimeType: matches[1],
                        base64: matches[2]
                    });
                }
                loadedCount++;
                if (loadedCount === files.length) {
                    setSelectedImages(prev => [...prev, ...newImages]);
                    setResult(null);
                }
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (index: number) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (selectedImages.length === 0) {
            alert("Vui lòng tải lên hình ảnh bài làm của bạn.");
            return;
        }

        setIsGrading(true);
        setResult(null);

        const imagesPayload = selectedImages.map(img => ({
            base64: img.base64,
            mimeType: img.mimeType
        }));

        const feedback = await gradeEssayFromImage(imagesPayload, currentProblem.rubric);
        
        setResult(feedback);
        setIsGrading(false);
    };

    const exportToExcel = () => {
        if (!result) return;

        if (!(window as any).XLSX) {
            alert("Thư viện xuất Excel chưa được tải. Vui lòng thử lại sau.");
            return;
        }

        const XLSX = (window as any).XLSX;

        const data = [
            {
                "Học sinh": currentUser?.name || 'Ẩn danh',
                "Chủ đề": currentProblem.title,
                "Đề bài": currentProblem.description,
                "Điểm số": result.score,
                "Nội dung bài làm": result.transcription,
                "Nhận xét chi tiết": result.feedback,
                "Gợi ý cải thiện": result.hints ? result.hints.join('\n') : ''
            }
        ];

        const worksheet = XLSX.utils.json_to_sheet(data);
        
        const wscols = [
            {wch: 20}, // Học sinh
            {wch: 30}, // Chủ đề
            {wch: 50}, // Đề bài
            {wch: 10}, // Điểm số
            {wch: 50}, // Nội dung
            {wch: 50}, // Nhận xét
            {wch: 50}  // Gợi ý
        ];
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Kết quả chấm bài");

        const fileName = `Ket_qua_cham_bai_${currentUser?.name?.replace(/\s+/g, '_') || 'HS'}_${new Date().getTime()}.xlsx`;

        XLSX.writeFile(workbook, fileName);
    };

    return (
        <div className="max-w-6xl mx-auto animate-fade-in-up">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 flex items-center">
                        <i className="fas fa-pen-fancy text-brand-600 mr-3"></i>
                        Chấm bài Tự luận AI
                    </h1>
                    <p className="text-gray-500 mt-2">Chụp ảnh bài làm viết tay của bạn và để AI Giáo viên chấm điểm.</p>
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors font-bold"
                >
                    <i className="fas fa-arrow-left mr-2"></i> Quay lại
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Left Column: Problem & Upload */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <label className="block text-sm font-bold text-gray-700 mb-2 uppercase">Chọn bài tập</label>
                        <select 
                            value={currentProblemId}
                            onChange={(e) => {
                                setCurrentProblemId(e.target.value);
                                setResult(null);
                            }}
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none font-bold text-gray-800"
                        >
                            {MOCK_ESSAY_PROBLEMS.map(p => (
                                <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
                        </select>

                        <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <h3 className="font-bold text-blue-800 mb-2">Đề bài:</h3>
                            <p className="text-blue-900 text-sm leading-relaxed">{currentProblem.description}</p>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4">Tải lên bài làm (Hình ảnh)</h3>
                        
                        <input 
                            type="file" 
                            accept="image/*" 
                            multiple
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                        
                        {selectedImages.length === 0 ? (
                            <div 
                                onClick={() => fileInputRef.current?.click()}
                                className="border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-brand-400 transition-colors"
                            >
                                <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center text-2xl mb-4">
                                    <i className="fas fa-cloud-upload-alt"></i>
                                </div>
                                <p className="font-bold text-gray-700">Nhấn để tải ảnh lên</p>
                                <p className="text-xs text-gray-500 mt-2">Hỗ trợ JPG, PNG. Tối đa 10 ảnh. Chụp rõ nét chữ viết tay.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                    {selectedImages.map((img, idx) => (
                                        <div key={idx} className="relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square">
                                            <img src={img.dataUrl} alt={`Bài làm ${idx + 1}`} className="w-full h-full object-cover" />
                                            <button 
                                                onClick={() => removeImage(idx)}
                                                className="absolute top-2 right-2 w-6 h-6 bg-black/50 text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-colors text-xs"
                                            >
                                                <i className="fas fa-times"></i>
                                            </button>
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 text-center">
                                                Trang {idx + 1}
                                            </div>
                                        </div>
                                    ))}
                                    {selectedImages.length < 10 && (
                                        <div 
                                            onClick={() => fileInputRef.current?.click()}
                                            className="border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 hover:border-brand-400 transition-colors aspect-square"
                                        >
                                            <i className="fas fa-plus text-2xl text-gray-400 mb-2"></i>
                                            <span className="text-xs text-gray-500">Thêm ảnh</span>
                                        </div>
                                    )}
                                </div>
                                <button 
                                    onClick={handleSubmit}
                                    disabled={isGrading}
                                    className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-all flex items-center justify-center ${isGrading ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-600 hover:bg-brand-700 active:scale-95'}`}
                                >
                                    {isGrading ? (
                                        <><i className="fas fa-spinner fa-spin mr-2"></i> Đang phân tích & chấm điểm...</>
                                    ) : (
                                        <><i className="fas fa-magic mr-2"></i> Chấm điểm bài làm</>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Results */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                    <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800"><i className="fas fa-clipboard-check text-green-600 mr-2"></i> Kết quả chấm điểm</h3>
                        {result && (
                            <button 
                                onClick={exportToExcel}
                                className="px-3 py-1.5 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-colors flex items-center"
                            >
                                <i className="fas fa-file-excel mr-2"></i> Xuất Excel
                            </button>
                        )}
                    </div>
                    
                    <div className="p-6 flex-1 overflow-y-auto custom-scrollbar">
                        {!result && !isGrading && (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <i className="fas fa-robot text-6xl mb-4 opacity-20"></i>
                                <p>Tải ảnh lên và nhấn "Chấm điểm" để xem kết quả</p>
                            </div>
                        )}

                        {isGrading && (
                            <div className="h-full flex flex-col items-center justify-center text-brand-600">
                                <i className="fas fa-circle-notch fa-spin text-5xl mb-4"></i>
                                <p className="font-bold animate-pulse">AI đang đọc chữ viết tay và phân tích ý...</p>
                            </div>
                        )}

                        {result && (
                            <div className="space-y-6 animate-fade-in">
                                {/* Score Card */}
                                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100">
                                    <div>
                                        <p className="text-sm font-bold text-green-800 uppercase mb-1">Điểm số</p>
                                        <p className="text-green-600 text-sm">Đánh giá bởi AI Teacher</p>
                                    </div>
                                    <div className="text-5xl font-black text-green-600">
                                        {result.score}<span className="text-2xl text-green-400">/10</span>
                                    </div>
                                </div>

                                {/* Transcription */}
                                <div>
                                    <h4 className="text-sm font-bold text-gray-500 uppercase mb-2 flex items-center">
                                        <i className="fas fa-file-alt mr-2"></i> Nội dung nhận diện được
                                    </h4>
                                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-700 text-sm leading-relaxed italic">
                                        "{result.transcription}"
                                    </div>
                                </div>

                                {/* Feedback */}
                                <div>
                                    <h4 className="text-sm font-bold text-gray-500 uppercase mb-2 flex items-center">
                                        <i className="fas fa-comment-dots mr-2"></i> Nhận xét chi tiết
                                    </h4>
                                    <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 text-blue-900 text-sm leading-relaxed whitespace-pre-wrap">
                                        {result.feedback}
                                    </div>
                                </div>

                                {/* Hints */}
                                {result.hints && result.hints.length > 0 && (
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-500 uppercase mb-2 flex items-center">
                                            <i className="fas fa-lightbulb text-yellow-500 mr-2"></i> Gợi ý cải thiện
                                        </h4>
                                        <ul className="space-y-2">
                                            {result.hints.map((hint: string, idx: number) => (
                                                <li key={idx} className="flex items-start p-3 bg-yellow-50 rounded-xl border border-yellow-100 text-sm text-yellow-800">
                                                    <i className="fas fa-check text-yellow-500 mt-1 mr-3"></i>
                                                    <span>{hint}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EssayExercise;
