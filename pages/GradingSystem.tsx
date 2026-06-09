import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { extractAnswerSheet } from '../services/geminiService';

// --- Types ---
interface AnswerState {
    phan_1: Record<string, string | null>;
    phan_2: Record<string, Record<string, boolean | null>>;
    phan_3: Record<string, string>;
    phan_tu_luan?: {
        max_score?: number;
        rubric?: string;
        text?: string;
        ai_score?: number;
        ai_feedback?: string;
        teacher_score?: number;
    };
}

interface GradingResult {
    id: string;
    studentCode: string;
    stt?: number;
    score: number;
    part1Score?: number;
    part2Score?: number;
    part3Score?: number;
    essayScore: number;
    extractedData: AnswerState;
    timestamp: Date;
}

const DEFAULT_ANSWER_KEY: AnswerState = {
    phan_1: Array.from({ length: 12 }).reduce((acc, _, i) => ({ ...acc, [`${i + 1}`]: 'A' }), {}),
    phan_2: {
        cau_1: { a: true, b: false, c: true, d: false },
        cau_2: { a: false, b: true, c: false, d: true },
    },
    phan_3: Array.from({ length: 4 }).reduce((acc, _, i) => ({ ...acc, [`${i + 1}`]: '' }), {}),
    phan_tu_luan: {
        max_score: 3.0,
        rubric: ''
    }
};

const TAB_SETUP = 'setup';
const TAB_GRADE = 'grade';
const TAB_HISTORY = 'history';

// --- Helper Components ---
const AnswerKeySetup = ({ answerKey, setAnswerKey }: { answerKey: AnswerState, setAnswerKey: (k: AnswerState) => void }) => {
    return (
        <div className="animate-fade-in font-sans bg-white mb-8">
            {/* The outer container imitating the paper sheet */}
            <div className="border-2 border-[#0f766e] mx-auto max-w-5xl bg-white mb-6">
                {/* Header */}
                <div className="bg-[#0f766e] text-white text-center py-3 font-bold text-xl uppercase tracking-widest">
                    PHIẾU TRẢ LỜI
                </div>
                
                {/* Content split */}
                <div className="flex flex-col md:flex-row">
                    {/* Left Column */}
                    <div className="w-full md:w-1/2 border-r-0 md:border-r-2 border-[#0f766e] flex flex-col">
                        
                        {/* Phần I */}
                        <div>
                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-sm">
                                PHẦN I — TRẮC NGHIỆM (12 câu)
                            </div>
                            <div className="p-4 grid grid-cols-2 grid-rows-6 grid-flow-col gap-x-6 gap-y-3">
                                {Array.from({ length: 12 }).map((_, i) => {
                                    const qNum = `${i + 1}`;
                                    return (
                                        <div key={`p1-${qNum}`} className="flex items-center space-x-2">
                                            <span className="font-bold text-[#0f766e] w-5">{qNum}</span>
                                            <select
                                                value={answerKey.phan_1[qNum] || ''}
                                                onChange={(e) => setAnswerKey({ ...answerKey, phan_1: { ...answerKey.phan_1, [qNum]: e.target.value } })}
                                                className="w-16 p-1 border-2 border-[#0f766e] rounded-sm bg-white font-bold text-[#0f766e] text-center outline-none focus:ring-1 focus:ring-[#0f766e] cursor-pointer appearance-none"
                                            >
                                                <option value="A">A</option>
                                                <option value="B">B</option>
                                                <option value="C">C</option>
                                                <option value="D">D</option>
                                            </select>
                                            <span className="text-xs tracking-[0.2em] text-gray-500 font-medium">A B C D</span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Phần II */}
                        <div className="border-t-2 border-[#0f766e]">
                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-sm">
                                PHẦN II — ĐÚNG/SAI (2 câu)
                            </div>
                            <div className="grid grid-cols-2 divide-x-2 divide-[#0f766e]">
                                {/* Header for Câu 1 & Câu 2 */}
                                <div className="text-center font-bold text-[#0f766e] py-1 bg-teal-50 border-b-2 border-[#0f766e]">Câu 1</div>
                                <div className="text-center font-bold text-[#0f766e] py-1 bg-teal-50 border-b-2 border-[#0f766e]">Câu 2</div>
                            </div>
                            <div className="grid grid-cols-2 divide-x-2 divide-[#0f766e]">
                                {['cau_1', 'cau_2'].map((cau, colIdx) => (
                                    <div key={`p2-${cau}`} className="p-4 space-y-4">
                                        {['a', 'b', 'c', 'd'].map(y => (
                                            <div key={`p2-${cau}-${y}`} className="flex items-center space-x-2">
                                                <span className="font-bold text-[#0f766e] w-4">{y})</span>
                                                <div className="flex bg-white p-0 border-2 border-[#0f766e] w-full rounded-sm overflow-hidden">
                                                    <button
                                                        onClick={() => setAnswerKey({
                                                            ...answerKey,
                                                            phan_2: { ...answerKey.phan_2, [cau]: { ...answerKey.phan_2[cau], [y]: true } }
                                                        })}
                                                        className={`flex-1 text-xs font-bold py-1.5 transition-colors ${answerKey.phan_2[cau][y] === true ? 'bg-[#0f766e] text-white' : 'text-gray-400 hover:bg-teal-50'}`}
                                                    >Đúng</button>
                                                    <div className="w-[2px] bg-[#0f766e]"></div>
                                                    <button
                                                        onClick={() => setAnswerKey({
                                                            ...answerKey,
                                                            phan_2: { ...answerKey.phan_2, [cau]: { ...answerKey.phan_2[cau], [y]: false } }
                                                        })}
                                                        className={`flex-1 text-xs font-bold py-1.5 transition-colors ${answerKey.phan_2[cau][y] === false ? 'bg-[#0f766e] text-white' : 'text-gray-400 hover:bg-teal-50'}`}
                                                    >Sai</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Phần III */}
                        <div className="border-t-2 border-[#0f766e]">
                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-sm">
                                PHẦN III — TRẢ LỜI NGẮN (4 câu)
                            </div>
                            <div className="p-4 space-y-5">
                                {Array.from({ length: 4 }).map((_, i) => {
                                    const qNum = `${i + 1}`;
                                    return (
                                        <div key={`p3-${qNum}`} className="flex items-center space-x-2">
                                            <span className="font-bold text-[#0f766e] whitespace-nowrap">Câu {qNum}:</span>
                                            <input
                                                type="text"
                                                value={answerKey.phan_3[qNum] || ''}
                                                onChange={(e) => setAnswerKey({ ...answerKey, phan_3: { ...answerKey.phan_3, [qNum]: e.target.value } })}
                                                className="flex-1 px-2 py-1 border-b-2 border-[#0f766e] border-x-0 border-t-0 bg-transparent outline-none focus:bg-teal-50 transition-colors uppercase font-bold text-gray-800"
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="w-full md:w-1/2 flex flex-col bg-[repeating-linear-gradient(transparent,transparent_31px,#0f766e33_31px,#0f766e33_32px)]">
                        <div className="bg-[#0f766e] text-white font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-center md:text-left text-sm">
                            PHẦN IV — TỰ LUẬN
                        </div>
                        <div className="p-6 flex flex-col h-full bg-white/90">
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-[#0f766e] mb-2 uppercase">Thang Điểm Bài Làm</label>
                                <input
                                    type="number"
                                    step="0.25"
                                    min="0"
                                    value={answerKey.phan_tu_luan?.max_score || 3.0}
                                    onChange={(e) => setAnswerKey({ ...answerKey, phan_tu_luan: { ...answerKey.phan_tu_luan, max_score: parseFloat(e.target.value) || 0 } })}
                                    className="p-3 border-2 border-[#0f766e] outline-none w-full text-lg font-bold text-[#0f766e] bg-teal-50 rounded-sm"
                                />
                            </div>
                            <div className="flex-1 flex flex-col">
                                <label className="block text-sm font-bold text-[#0f766e] mb-2 uppercase">Barem Chấm AI Co-pilot</label>
                                <textarea
                                    value={answerKey.phan_tu_luan?.rubric || ''}
                                    onChange={(e) => setAnswerKey({ ...answerKey, phan_tu_luan: { ...answerKey.phan_tu_luan, rubric: e.target.value } })}
                                    className="flex-1 p-4 border-2 border-[#0f766e] outline-none w-full min-h-[300px] bg-teal-50 rounded-sm font-medium leading-relaxed resize-y"
                                    placeholder="- Xác định được m>0: [1.0đ]&#10;- Lập luận đúng: [1.0đ]&#10;- Kết luận: [1.0đ]"
                                />
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Footer line */}
                <div className="bg-teal-50 text-[#0f766e] text-center py-2 text-sm font-medium border-t-2 border-[#0f766e]">
                    Dùng bút mực hoặc bút bi <span className="mx-2">|</span> Cột phải dành riêng cho tự luận
                </div>
            </div>

            <div className="flex justify-center">
                <button 
                    onClick={() => alert("Đã lưu cấu hình bảng đáp án & barem thành công!")}
                    className="px-8 py-3 bg-[#0f766e] hover:bg-teal-800 text-white font-bold uppercase tracking-widest shadow-md transition-colors rounded-sm flex items-center">
                    <i className="fas fa-save mr-2"></i> LƯU CẤU HÌNH ĐÁP ÁN
                </button>
            </div>
        </div>
    );
};

const LOCAL_STORAGE_KEY = 'grading_system_history';
const LOCAL_STORAGE_KEY_SETUP = 'grading_system_setup';

const GradingSystem: React.FC = () => {
    const { currentUser } = useApp();
    const [activeTab, setActiveTab] = useState(TAB_SETUP);
    const [answerKey, setAnswerKey] = useState<AnswerState>(() => {
        try {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SETUP);
            return saved ? JSON.parse(saved) : DEFAULT_ANSWER_KEY;
        } catch (e) {
            return DEFAULT_ANSWER_KEY;
        }
    });
    
    // Camera State
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    
    // Grading State
    const [studentData, setStudentData] = useState<AnswerState | null>(null);
    const [currentCode, setCurrentCode] = useState<string>('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [history, setHistory] = useState<GradingResult[]>(() => {
        try {
            const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (saved) {
                const parsed: any[] = JSON.parse(saved);
                return parsed.map((item: any, index: number) => ({
                    ...item,
                    stt: item.stt || (parsed.length - index),
                    timestamp: new Date(item.timestamp)
                }));
            }
        } catch (e) {
            console.error(e);
        }
        return [];
    });

    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>({ key: 'stt', direction: 'asc' });
    const [filterText, setFilterText] = useState('');

    const sortedHistory = React.useMemo(() => {
        let sortableItems = [...history];
        if (filterText) {
            sortableItems = sortableItems.filter(item => 
                item.studentCode.toLowerCase().includes(filterText.toLowerCase())
            );
        }
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                let aValue: any;
                let bValue: any;
                
                switch (sortConfig.key) {
                    case 'studentCode':
                        aValue = a.studentCode; bValue = b.studentCode; break;
                    case 'score':
                        aValue = a.score; bValue = b.score; break;
                    case 'stt':
                        aValue = a.stt ?? 0; bValue = b.stt ?? 0; break;
                    case 'part1Score':
                        aValue = a.part1Score ?? 0; bValue = b.part1Score ?? 0; break;
                    case 'part2Score':
                        aValue = a.part2Score ?? 0; bValue = b.part2Score ?? 0; break;
                    case 'part3Score':
                        aValue = a.part3Score ?? 0; bValue = b.part3Score ?? 0; break;
                    case 'tuLuan':
                        aValue = a.essayScore; bValue = b.essayScore; break;
                    case 'timestamp':
                        aValue = a.timestamp.getTime(); bValue = b.timestamp.getTime(); break;
                    default:
                        return 0;
                }
                
                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [history, sortConfig, filterText]);

    const requestSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key: string) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <span className="text-gray-300 ml-1">↕</span>;
        }
        return sortConfig.direction === 'asc' ? 
            <span className="text-[#0f766e] ml-1 font-bold">⬆</span> : 
            <span className="text-[#0f766e] ml-1 font-bold">⬇</span>;
    };

    const deleteRecord = (record: any) => {
        if(window.confirm(`Bạn có chắc chắn muốn xóa bản ghi của học sinh ${record.studentCode}?`)) {
            setHistory(prev => prev.filter(h => {
                if (record.id && h.id) return h.id !== record.id;
                return h.studentCode !== record.studentCode || new Date(h.timestamp).getTime() !== new Date(record.timestamp).getTime();
            }));
        }
    };

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY_SETUP, JSON.stringify(answerKey));
    }, [answerKey]);

    useEffect(() => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(history));
    }, [history]);


    // Camera Functions
    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera access denied:", err);
            alert("Không thể truy cập camera. Vui lòng kiểm tra quyền.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const resizeImage = (dataUrl: string, maxWidth: number = 1200): Promise<string> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = dataUrl;
        });
    };

    const captureImage = async () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            canvasRef.current.width = videoRef.current.videoWidth;
            canvasRef.current.height = videoRef.current.videoHeight;
            context?.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
            const dataUrl = canvasRef.current.toDataURL('image/jpeg');
            const resized = await resizeImage(dataUrl);
            setImagePreview(resized);
            stopCamera();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = async (e) => {
                const result = e.target?.result as string;
                const resized = await resizeImage(result);
                setImagePreview(resized);
            };
            reader.readAsDataURL(file);
        }
    };

    const processImage = async () => {
        if (!imagePreview) return;
        setIsProcessing(true);
        setStudentData(null);
        
        try {
            const matches = imagePreview.match(/^data:(.+);base64,(.+)$/);
            if (!matches) throw new Error("Invalid image representation");
            const mimeType = matches[1];
            const base64 = matches[2];

            const result = await extractAnswerSheet(base64, mimeType, answerKey.phan_tu_luan?.rubric, answerKey.phan_tu_luan?.max_score);
            if (result && result.phan_1) {
                // Normalize keys (e.g. 'Câu 1' -> '1', 'câu 1' -> '1')
                const normalizeKeys = (obj: any) => {
                    const normalized: any = {};
                    if(obj) {
                        for(const key in obj) {
                            const newKey = key.replace(/\D/g, ''); // keep only numbers
                            if (newKey) normalized[newKey] = obj[key];
                            else normalized[key] = obj[key];
                        }
                    }
                    return normalized;
                };

                const normalizePhan2 = (obj: any) => {
                    const normalized: any = { cau_1: {}, cau_2: {} };
                    const toBool = (val: any) => {
                        if (val === true || val === false) return val;
                        const str = String(val).toLowerCase().trim();
                        if (str === 'true' || str === 'đúng' || str === 'x' || str === '1') return true;
                        if (str === 'false' || str === 'sai' || str === '0') return false;
                        return null; // Return null if uncertain
                    };

                    if (obj) {
                        const keys = Object.keys(obj);
                        const k1 = keys.find(k => k.includes('1')) || keys[0] || 'cau_1';
                        const k2 = keys.find(k => k.includes('2')) || keys[1] || 'cau_2';
                        
                        if (obj[k1]) {
                            ['a', 'b', 'c', 'd'].forEach(y => {
                                if (obj[k1][y] !== undefined) normalized.cau_1[y] = toBool(obj[k1][y]);
                            });
                        }
                        if (obj[k2]) {
                            ['a', 'b', 'c', 'd'].forEach(y => {
                                if (obj[k2][y] !== undefined) normalized.cau_2[y] = toBool(obj[k2][y]);
                            });
                        }
                    }
                    return normalized;
                };

                // Initialize fallback structure if data is missing
                const safeResult: AnswerState = {
                    phan_1: normalizeKeys(result.phan_1 || {}),
                    phan_2: normalizePhan2(result.phan_2),
                    phan_3: normalizeKeys(result.phan_3 || {}),
                    phan_tu_luan: {
                        text: result.phan_tu_luan?.text || '',
                        ai_score: result.phan_tu_luan?.ai_score || 0,
                        ai_feedback: result.phan_tu_luan?.ai_feedback || '',
                        teacher_score: result.phan_tu_luan?.ai_score || 0
                    }
                };
                setStudentData(safeResult);
            } else {
                alert("Không thể nhận diện phiếu trả lời. Vui lòng chụp lại rõ ràng hơn.");
            }
        } catch (err) {
            console.error("Processing error:", err);
            alert("Lỗi khi xử lý hình ảnh.");
        } finally {
            setIsProcessing(false);
        }
    };

    const calculateScoreDetail = (studentObj: AnswerState) => {
        let p1 = 0, p2 = 0, p3 = 0, essay = 0;
        
        const matchShortAnswer = (s1?: string | null, s2?: string | null) => {
            if (!s1 || !s2) return false;
            const norm = (s: string) => s.toString().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.');
            return norm(s1) === norm(s2);
        };

        // Phần 1: 0.25đ / câu (max 3đ)
        for(let i=1; i<=12; i++) {
            const sAns = studentObj.phan_1[`${i}`];
            const kAns = answerKey.phan_1[`${i}`];
            if (sAns && kAns && sAns.toString().trim().toUpperCase() === kAns.toString().trim().toUpperCase()) {
                p1 += 0.25;
            }
        }

        // Phần 2: 1 ý 0.1 | 2 ý 0.25 | 3 ý 0.5 | 4 ý 1.0 (max 2đ)
        ['cau_1', 'cau_2'].forEach((cau) => {
            let correctCount = 0;
            ['a', 'b', 'c', 'd'].forEach(y => {
                const sAns = studentObj.phan_2?.[cau]?.[y];
                const kAns = answerKey.phan_2?.[cau]?.[y];
                if (sAns !== undefined && sAns !== null && sAns === kAns) {
                    correctCount++;
                }
            });
            if (correctCount === 1) p2 += 0.1;
            else if (correctCount === 2) p2 += 0.25;
            else if (correctCount === 3) p2 += 0.5;
            else if (correctCount === 4) p2 += 1.0;
        });

        // Phần 3: 0.5đ / câu (max 2đ)
        for(let i=1; i<=4; i++) {
            if (matchShortAnswer(studentObj.phan_3[`${i}`], answerKey.phan_3[`${i}`])) {
                p3 += 0.5;
            }
        }

        // Phần Tự Luận
        if (studentObj.phan_tu_luan?.teacher_score !== undefined) {
            essay += studentObj.phan_tu_luan.teacher_score;
        }

        const total = p1 + p2 + p3 + essay;
        return { total, p1, p2, p3, essay };
    };

    const calculateScore = (studentObj: AnswerState) => calculateScoreDetail(studentObj).total;

    const saveResult = () => {
        if (!studentData || !currentCode) {
            alert("Vui lòng nhập Mã học sinh.");
            return;
        }
        const { total: score, p1: part1Score, p2: part2Score, p3: part3Score, essay: essayScore } = calculateScoreDetail(studentData);
        
        if (editingId) {
            setHistory(prev => prev.map(h => 
                h.id === editingId ? { ...h, studentCode: currentCode, score, part1Score, part2Score, part3Score, essayScore, extractedData: studentData } : h
            ));
            alert("Đã cập nhật bài làm thành công!");
        } else {
            setHistory(prev => {
                const nextStt = prev.length > 0 ? Math.max(...prev.map(i => i.stt || 0)) + 1 : 1;
                return [{ id: Math.random().toString(36).substring(7), studentCode: currentCode, stt: nextStt, score, part1Score, part2Score, part3Score, essayScore, extractedData: studentData, timestamp: new Date() }, ...prev];
            });
        }
        
        // Reset for next
        setEditingId(null);
        setImagePreview(null);
        setStudentData(null);
        setCurrentCode('');
        setActiveTab(TAB_HISTORY);
    };

    const editRecord = (record: GradingResult) => {
        setStudentData(record.extractedData);
        setCurrentCode(record.studentCode);
        setEditingId(record.id);
        setActiveTab(TAB_GRADE);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setImagePreview(null);
        setStudentData(null);
        setCurrentCode('');
    };

    const saveAndDownloadIndividual = () => {
        if (!studentData || !currentCode) {
            alert("Vui lòng nhập Mã học sinh.");
            return;
        }
        
        // 1. Save it
        const currentStudentData = studentData;
        const code = currentCode;
        const { total: score, p1: part1Score, p2: part2Score, p3: part3Score, essay: essayScore } = calculateScoreDetail(studentData);
        let historyItem: GradingResult;
        
        setHistory(prev => {
            const nextStt = prev.length > 0 ? Math.max(...prev.map(i => i.stt || 0)) + 1 : 1;
            historyItem = { id: Math.random().toString(36).substring(7), studentCode: currentCode, stt: nextStt, score, part1Score, part2Score, part3Score, essayScore, extractedData: studentData, timestamp: new Date() };
            return [historyItem, ...prev];
        });

        // Reset for next
        setImagePreview(null);
        setStudentData(null);
        setCurrentCode('');
        setActiveTab(TAB_HISTORY);

        // Wait a tick for historyItem to be available if needed (but it is synchronous here)
        setTimeout(() => {
        // 2. Download it
        const content = `Phiếu Chấm Điểm - Mã HS: ${code}
Thời gian: ${historyItem.timestamp.toLocaleString('vi-VN')}
--------------------------------------------------
Tổng Điểm: ${score.toFixed(2)}
Phần I: ${part1Score.toFixed(2)} 
Phần II: ${part2Score.toFixed(2)}
Phần III: ${part3Score.toFixed(2)}
Tự luận: ${essayScore.toFixed(2)}
--------------------------------------------------
Chi tiết bài làm:
Phần I (Trắc nghiệm):
${Object.entries(currentStudentData.phan_1).map(([q, a]) => `Câu ${q}: ${a}`).join('\n')}

Phần II (Đúng/Sai):
${Object.entries(currentStudentData.phan_2).map(([cau, ansObj]) => `${cau.toUpperCase()}: \n  ${Object.entries(ansObj).map(([y, val]) => `${y.toUpperCase()}: ${val ? 'Đúng' : 'Sai'}`).join('\n  ')}`).join('\n\n')}

Phần III (Trả lời ngắn):
${Object.entries(currentStudentData.phan_3).map(([q, a]) => `Câu ${q}: ${a}`).join('\n')}

Phần Tự luận:
Điểm: ${essayScore}
AI Nhận xét:
${currentStudentData.phan_tu_luan?.ai_feedback || 'Không có'}
Nội dung:
${currentStudentData.phan_tu_luan?.text || 'Không có'}
`;
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Phieu_Cham_${code}.txt`;
        link.click();
        }, 0);
    };

    const exportCSV = () => {
        if (history.length === 0) return;
        const headers = ["STT", "Mã Học Sinh", "Điểm Phần I", "Điểm Phần II", "Điểm Phần III", "Điểm Tự Luận", "Tổng Điểm"];
        const rows = history.map(h => [
            h.stt || '-',
            h.studentCode, 
            (h.part1Score ?? 0).toFixed(2), 
            (h.part2Score ?? 0).toFixed(2), 
            (h.part3Score ?? 0).toFixed(2), 
            h.essayScore.toFixed(2),
            h.score.toFixed(2)
        ]);
        const csvContent = "\uFEFF" + [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `Diem_Thi_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Cleanup camera on unmount
    useEffect(() => {
        return () => stopCamera();
    }, []);

    return (
        <div className="max-w-7xl mx-auto animate-fade-in-up font-sans">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-blue-900 flex items-center uppercase tracking-widest font-mono">
                        <i className="fas fa-check-double mr-3"></i>
                        Hệ thống chấm điểm
                    </h1>
                    <p className="text-blue-900/60 mt-2 font-mono uppercase tracking-widest text-xs font-bold border-l-4 border-blue-900 pl-2">
                        Công cụ AI tự động bóc tách & chấm điểm theo cấu trúc mới
                    </p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-0 mb-8 border border-gray-300 bg-white inline-flex font-mono uppercase tracking-widest text-xs font-bold">
                <button
                    onClick={() => setActiveTab(TAB_SETUP)}
                    className={`px-8 py-3 transition-colors border-r border-gray-300 ${activeTab === TAB_SETUP ? 'bg-blue-900 text-white shadow-[inset_0_-4px_0_0_#3b82f6]' : 'text-gray-500 hover:bg-gray-50 hover:text-blue-900'}`}
                ><i className="fas fa-cog mr-2"></i>[1] Cấu hình Đáp Án</button>
                <button
                    onClick={() => setActiveTab(TAB_GRADE)}
                    className={`px-8 py-3 transition-colors border-r border-gray-300 ${activeTab === TAB_GRADE ? 'bg-blue-900 text-white shadow-[inset_0_-4px_0_0_#3b82f6]' : 'text-gray-500 hover:bg-gray-50 hover:text-blue-900'}`}
                ><i className="fas fa-camera mr-2"></i>[2] Chấm bài / Camera</button>
                <button
                    onClick={() => setActiveTab(TAB_HISTORY)}
                    className={`px-8 py-3 transition-colors ${activeTab === TAB_HISTORY ? 'bg-blue-900 text-white shadow-[inset_0_-4px_0_0_#3b82f6]' : 'text-gray-500 hover:bg-gray-50 hover:text-blue-900'}`}
                ><i className="fas fa-list-alt mr-2"></i>[3] Bảng Kết Quả</button>
            </div>

            {/* Content Tab */}
            {activeTab === TAB_SETUP && (
                <AnswerKeySetup answerKey={answerKey} setAnswerKey={setAnswerKey} />
            )}

            {activeTab === TAB_GRADE && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in font-sans">
                    {/* Left Column: Image Input */}
                    <div className="space-y-6">
                        <div className="bg-white border-2 border-gray-300 shadow-none relative rounded-none p-6">
                            <div className="absolute top-0 left-0 bg-blue-900 text-white font-mono text-[10px] uppercase px-2 py-1 tracking-widest font-bold border-b border-r border-blue-900">
                                SYSTEM.INPUT_SOURCE
                            </div>
                            <h3 className="font-mono font-bold text-blue-900 mt-2 mb-4 border-b border-gray-200 pb-2 uppercase tracking-widest">Đầu vào hình ảnh</h3>
                            
                            {!imagePreview ? (
                                <div className="space-y-4">
                                    {stream ? (
                                        <div className="relative overflow-hidden bg-gray-900 aspect-[3/4] border-4 border-gray-900 flex flex-col">
                                            <div className="absolute top-4 left-4 z-10 font-mono text-[10px] font-bold tracking-widest uppercase text-green-400 bg-black/60 px-2 py-1 border border-green-500/50">
                                                <i className="fas fa-circle text-[8px] animate-pulse mr-2 text-red-500"></i>CAMERA_FEED_ACTIVE
                                            </div>
                                            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] z-10" />
                                            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-green-500 shadow-[0_0_8px_2px_rgba(34,197,94,0.6)] animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite] z-10" />
                                            
                                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover z-0 filter contrast-125 saturate-50" />
                                            <button onClick={captureImage} className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white text-gray-900 rounded-none w-16 h-16 flex items-center justify-center shadow-none border-4 border-gray-200 z-20 hover:bg-gray-100 transition-colors">
                                                <i className="fas fa-camera text-2xl"></i>
                                            </button>
                                            <button onClick={stopCamera} className="absolute top-4 right-4 bg-gray-800 text-white w-10 h-10 rounded-none hover:bg-red-600 transition-colors z-20 border border-gray-600">
                                                <i className="fas fa-times"></i>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex gap-4">
                                            <button onClick={startCamera} className="flex-1 py-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-none hover:bg-white hover:border-blue-900 hover:text-blue-900 transition-colors flex flex-col items-center justify-center text-gray-500 group">
                                                <div className="w-16 h-16 bg-white rounded-none border-2 border-gray-200 shadow-none flex items-center justify-center mb-4 group-hover:border-blue-900 transition-colors"><i className="fas fa-camera text-2xl"></i></div>
                                                <span className="font-mono font-bold uppercase tracking-widest text-xs">Mở Camera</span>
                                            </button>
                                            <label className="flex-1 py-12 bg-gray-50 border-2 border-dashed border-gray-300 rounded-none hover:bg-white hover:border-blue-900 hover:text-blue-900 transition-colors flex flex-col items-center justify-center cursor-pointer text-gray-500 group">
                                                <div className="w-16 h-16 bg-white rounded-none border-2 border-gray-200 shadow-none flex items-center justify-center mb-4 group-hover:border-blue-900 transition-colors"><i className="fas fa-upload text-2xl"></i></div>
                                                <span className="font-mono font-bold uppercase tracking-widest text-xs">Tải Ảnh Lên</span>
                                                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                                            </label>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="relative rounded-none overflow-hidden border-2 border-gray-300 bg-gray-50 flex items-center justify-center h-[500px]">
                                        <img src={imagePreview} alt="Preview" className="max-w-full max-h-full object-contain" />
                                        {!isProcessing && (
                                            <button onClick={() => { setImagePreview(null); setStudentData(null); }} className="absolute top-4 right-4 bg-gray-900 text-white w-10 h-10 rounded-none hover:bg-red-600 transition-colors flex items-center justify-center border border-gray-700 shadow-sm">
                                                <i className="fas fa-trash"></i>
                                            </button>
                                        )}
                                    </div>
                                    
                                    {!studentData && (
                                        <button 
                                            onClick={processImage} 
                                            disabled={isProcessing}
                                            className="w-full py-4 bg-blue-900 hover:bg-blue-800 text-white rounded-none font-mono uppercase tracking-widest font-bold shadow-none flex items-center justify-center border-b-4 border-blue-950 disabled:opacity-70 disabled:border-blue-900 transition-all active:translate-y-1 active:border-b-0"
                                        >
                                            {isProcessing ? <><i className="fas fa-spinner fa-spin mr-3"></i> PROCESSING_OCR...</> : <><i className="fas fa-magic mr-3"></i> RUN AI EXTRACTION</>}
                                        </button>
                                    )}
                                </div>
                            )}
                            {/* Hidden canvas for capturing video frames */}
                            <canvas ref={canvasRef} className="hidden" />
                        </div>
                    </div>

                    {/* Right Column: Grading Result / Edit */}
                    <div className="space-y-6">
                        {studentData ? (
                            <div className="bg-white border-2 border-[#0f766e] mb-6 flex flex-col h-full max-h-[850px] shadow-lg">
                                {/* Header */}
                                <div className="bg-[#0f766e] text-white flex justify-between items-center px-4 py-3">
                                    <div className="font-bold text-lg uppercase tracking-widest leading-none">
                                        KẾT QUẢ CHẤM ĐIỂM
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <div className="text-right flex flex-col leading-none">
                                            <span className="text-[10px] font-bold text-teal-200 uppercase tracking-widest mb-1">TỔNG ĐIỂM</span>
                                            <span className="text-3xl font-black">{calculateScore(studentData).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 border-b-2 border-[#0f766e] bg-teal-50">
                                    <label className="block text-[11px] font-bold text-[#0f766e] mb-1 uppercase tracking-widest">MÃ SỐ / HỌ TÊN THÍ SINH</label>
                                    <input 
                                        type="text" 
                                        value={currentCode}
                                        onChange={e => setCurrentCode(e.target.value)}
                                        className="w-full px-3 py-2 border-2 border-[#0f766e] bg-white text-xl font-bold outline-none uppercase placeholder-[#0f766e] placeholder-opacity-40 text-[#0f766e] focus:ring-2 focus:ring-teal-700 focus:border-transparent transition-all" 
                                        placeholder="NHẬP SỐ BÁO DANH..." 
                                    />
                                </div>
                                
                                <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col md:flex-row relative">
                                    {/* Left Column */}
                                    <div className="w-full md:w-1/2 border-r-0 md:border-r-2 border-[#0f766e] flex flex-col">
                                        
                                        {/* Phần I */}
                                        <div>
                                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-[11px] tracking-widest sticky top-0 z-10 shadow-sm flex justify-between items-center">
                                                <span>PHẦN I — TRẮC NGHIỆM</span>
                                            </div>
                                            <div className="p-4 grid grid-cols-2 grid-rows-6 grid-flow-col gap-x-6 gap-y-3">
                                                {Array.from({ length: 12 }).map((_, i) => {
                                                    const k = `${i+1}`;
                                                    const sAns = studentData.phan_1[k];
                                                    const kAns = answerKey.phan_1[k];
                                                    const isCorrect = sAns && kAns && sAns.toString().trim().toUpperCase() === kAns.toString().trim().toUpperCase();
                                                    return (
                                                        <div key={`s1-${k}`} className="flex items-center space-x-2">
                                                            <span className="font-bold text-[#0f766e] w-5 text-sm">{k}</span>
                                                            <input 
                                                                className={`w-12 h-8 text-center border-2 font-bold text-lg outline-none transition-colors rounded-sm ${isCorrect ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700 focus:border-red-600'}`}
                                                                value={studentData.phan_1[k] || ''} 
                                                                onChange={e => setStudentData({...studentData, phan_1: {...studentData.phan_1, [k]: e.target.value.toUpperCase()}})}
                                                                maxLength={1}
                                                            />
                                                            <span className="text-[10px] tracking-[0.1em] text-gray-400 font-medium whitespace-nowrap">A B C D</span>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>

                                        {/* Phần II */}
                                        <div className="border-t-2 border-[#0f766e]">
                                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-[11px] tracking-widest sticky top-0 z-10 shadow-sm flex justify-between items-center">
                                                <span>PHẦN II — ĐÚNG/SAI</span>
                                            </div>
                                            <div className="grid grid-cols-2 divide-x-2 divide-[#0f766e]">
                                                {/* Header for Câu 1 & Câu 2 */}
                                                <div className="text-center font-bold text-[#0f766e] py-1 bg-teal-50 border-b-2 border-[#0f766e] text-xs">Câu 1</div>
                                                <div className="text-center font-bold text-[#0f766e] py-1 bg-teal-50 border-b-2 border-[#0f766e] text-xs">Câu 2</div>
                                            </div>
                                            <div className="grid grid-cols-2 divide-x-2 divide-[#0f766e]">
                                                {['cau_1', 'cau_2'].map(cau => (
                                                    <div key={`s2-${cau}`} className="p-3 space-y-3">
                                                        {['a', 'b', 'c', 'd'].map(y => {
                                                            const sAns = studentData.phan_2[cau]?.[y];
                                                            const isCorrect = sAns === answerKey.phan_2[cau]?.[y];
                                                            return (
                                                                <div key={`s2-${cau}-${y}`} className="flex items-center space-x-1">
                                                                    <span className="font-bold text-[#0f766e] w-4 text-sm">{y})</span>
                                                                    <div className={`flex bg-white p-0 border-2 w-full rounded-sm overflow-hidden ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                                                                        <button
                                                                            onClick={() => setStudentData({ ...studentData, phan_2: { ...studentData.phan_2, [cau]: { ...studentData.phan_2[cau], [y]: true } } })}
                                                                            className={`flex-1 text-[10px] font-bold py-1 transition-colors ${sAns === true ? (isCorrect ? 'bg-green-600 text-white' : 'bg-red-600 text-white') : 'bg-transparent text-gray-500 hover:bg-gray-100'}`}
                                                                        >Đúng</button>
                                                                        <div className={`w-[2px] ${isCorrect ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                                                        <button
                                                                            onClick={() => setStudentData({ ...studentData, phan_2: { ...studentData.phan_2, [cau]: { ...studentData.phan_2[cau], [y]: false } } })}
                                                                            className={`flex-1 text-[10px] font-bold py-1 transition-colors ${sAns === false ? (isCorrect ? 'bg-green-600 text-white' : 'bg-red-600 text-white') : 'bg-transparent text-gray-500 hover:bg-gray-100'}`}
                                                                        >Sai</button>
                                                                    </div>
                                                                </div>
                                                            )
                                                        })}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Phần III */}
                                        <div className="border-t-2 border-[#0f766e]">
                                            <div className="bg-teal-50 text-[#0f766e] font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-[11px] tracking-widest sticky top-0 z-10 shadow-sm flex justify-between items-center">
                                                <span>PHẦN III — TRẢ LỜI NGẮN</span>
                                            </div>
                                            <div className="p-4 space-y-5">
                                                {Array.from({ length: 4 }).map((_, i) => {
                                                    const k = `${i + 1}`;
                                                    const sAns = studentData.phan_3[k];
                                                    const kAns = answerKey.phan_3[k];
                                                    
                                                    const matchShortAnswer = (s1?: string | null, s2?: string | null) => {
                                                        if (!s1 || !s2) return false;
                                                        const norm = (s: string) => s.toString().toLowerCase().replace(/\s+/g, '').replace(/,/g, '.');
                                                        return norm(s1) === norm(s2);
                                                    };
                                                    
                                                    const isCorrect = matchShortAnswer(sAns, kAns);
                                                    return (
                                                        <div key={`s3-${k}`} className="flex items-center space-x-2">
                                                            <span className="font-bold text-[#0f766e] whitespace-nowrap text-sm">Câu {k}:</span>
                                                            <input
                                                                type="text"
                                                                value={studentData.phan_3[k] || ''}
                                                                onChange={(e) => setStudentData({ ...studentData, phan_3: { ...studentData.phan_3, [k]: e.target.value } })}
                                                                className={`flex-1 px-2 py-1 border-b-2 border-x-0 border-t-0 bg-transparent outline-none uppercase font-bold transition-colors ${isCorrect ? 'border-green-500 text-green-700' : 'border-red-500 text-red-700'}`}
                                                            />
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column */}
                                    <div className="w-full md:w-1/2 flex flex-col bg-[repeating-linear-gradient(transparent,transparent_31px,#0f766e33_31px,#0f766e33_32px)]">
                                        <div className="bg-[#0f766e] text-white font-bold px-4 py-2 border-b-2 border-[#0f766e] uppercase text-[11px] tracking-widest text-center md:text-left sticky top-0 z-10 shadow-sm flex justify-between items-center">
                                            <span>PHẦN IV — TỰ LUẬN</span>
                                        </div>
                                        <div className="p-4 flex flex-col h-full bg-white/95">
                                            
                                            <div className="mb-4 space-y-2">
                                                <span className="text-[10px] text-[#0f766e] font-bold block font-sans uppercase tracking-widest border-b-2 border-[#0f766e] pb-1">BÀI LÀM TRÍCH XUẤT OCR:</span>
                                                <div className="border border-[#0f766e] border-dashed p-3 min-h-[80px] bg-white text-sm whitespace-pre-wrap text-[#0f766e] font-medium leading-relaxed rounded-sm">
                                                    {studentData.phan_tu_luan?.text || <span className="opacity-50 italic">Không có văn bản</span>}
                                                </div>
                                            </div>

                                            {answerKey.phan_tu_luan?.rubric && (
                                                <div className="bg-teal-50 p-4 border border-[#0f766e] mb-4 shadow-sm relative rounded-sm">
                                                    <div className="absolute -top-3 -left-2 bg-[#0f766e] text-white text-[9px] px-2 py-0.5 uppercase tracking-widest font-bold shadow-md">
                                                        AI CO-PILOT ANALYSIS
                                                    </div>
                                                    <div className="flex justify-between items-center mb-2 mt-2 border-b border-[#0f766e]/30 pb-2">
                                                        <span className="text-[10px] font-bold text-[#0f766e] uppercase tracking-widest block">ĐIỂM ĐỀ XUẤT:</span>
                                                        <span className="text-lg font-black bg-[#0f766e] text-white px-3 py-1 rounded-sm shadow-inner">{studentData.phan_tu_luan?.ai_score} / {answerKey.phan_tu_luan?.max_score || 3.0}</span>
                                                    </div>
                                                    <p className="text-sm text-teal-900 whitespace-pre-wrap font-medium leading-relaxed italic">{studentData.phan_tu_luan?.ai_feedback}</p>
                                                </div>
                                            )}

                                            <div className="flex-1"></div>

                                            <div className="border-t-2 border-[#0f766e] pt-4 mt-auto">
                                                <div className="flex items-center justify-between gap-4 bg-[#0f766e] p-3 text-white rounded-sm shadow-md">
                                                    <span className="text-[11px] font-bold uppercase tracking-widest hidden sm:inline-block">GIÁM KHẢO CHỐT ĐIỂM:</span>
                                                    <span className="text-[11px] font-bold uppercase tracking-widest sm:hidden">CHỐT ĐIỂM:</span>
                                                    <div className="flex items-center bg-white p-1 rounded-sm shadow-inner">
                                                        <input 
                                                            type="number" 
                                                            step="0.25"
                                                            min="0"
                                                            max={answerKey.phan_tu_luan?.max_score || 3.0}
                                                            value={studentData.phan_tu_luan?.teacher_score ?? 0}
                                                            onChange={e => setStudentData({ 
                                                                ...studentData, 
                                                                phan_tu_luan: { 
                                                                    ...studentData.phan_tu_luan, 
                                                                    teacher_score: parseFloat(e.target.value) || 0 
                                                                } 
                                                            })}
                                                            className="w-16 p-1 py-1.5 bg-transparent font-bold text-xl text-[#0f766e] text-center outline-none"
                                                        />
                                                        <span className="text-sm text-gray-400 font-bold border-l-2 border-gray-200 px-3">/ {answerKey.phan_tu_luan?.max_score || 3.0}</span>
                                                    </div>
                                                </div>
                                            </div>

                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col sm:flex-row border-t-4 border-[#0f766e] bg-white z-20">
                                    {editingId ? (
                                        <>
                                            <button onClick={cancelEdit} className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold uppercase tracking-widest border-b sm:border-b-0 sm:border-r border-[#0f766e] transition-colors flex items-center justify-center text-sm">
                                                <i className="fas fa-times-circle text-xl mr-2"></i> HỦY BỎ
                                            </button>
                                            <button onClick={saveResult} className="flex-1 py-4 bg-teal-50 hover:bg-teal-100 text-[#0f766e] font-bold uppercase tracking-widest border-b sm:border-b-0 sm:border-r border-[#0f766e] transition-colors flex items-center justify-center text-sm">
                                                <i className="fas fa-check-circle text-xl mr-2"></i> CẬP NHẬT
                                            </button>
                                        </>
                                    ) : (
                                        <button onClick={saveResult} className="flex-1 py-4 bg-teal-50 hover:bg-teal-100 text-[#0f766e] font-bold uppercase tracking-widest border-b sm:border-b-0 sm:border-r border-[#0f766e] transition-colors flex items-center justify-center text-sm">
                                            <i className="fas fa-check-circle text-xl mr-2"></i> LƯU KẾT QUẢ DATA
                                        </button>
                                    )}
                                    <button onClick={saveAndDownloadIndividual} className="flex-1 py-4 bg-[#0f766e] hover:bg-teal-800 text-white font-bold uppercase tracking-widest transition-colors flex items-center justify-center text-sm cursor-pointer shadow-none rounded-none outline-none focus:outline-none">
                                        <i className="fas fa-file-download text-xl mr-2"></i> XUẤT PHIẾU (TXT)
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-none h-full flex flex-col items-center justify-center p-8 text-center text-gray-400 min-h-[400px]">
                                <i className="fas fa-robot text-6xl mb-4 text-gray-300"></i>
                                <span className="font-mono font-bold uppercase tracking-widest text-xs mt-2">AWAITING_IMAGE_DATA...</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === TAB_HISTORY && (
                <div className="bg-white border-2 border-gray-300 shadow-none relative rounded-none animate-fade-in">
                    <div className="bg-blue-900 text-white font-mono text-xs uppercase px-4 py-2 tracking-widest font-bold flex justify-between items-center relative">
                        <span><i className="fas fa-history mr-2"></i> DATA_ARCHIVE // BẢNG KẾT QUẢ</span>
                        <div className="w-2 h-2 bg-green-400 animate-pulse hidden sm:block"></div>
                    </div>
                    <div className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 border-b border-gray-200 pb-6">
                            <div className="flex-1 w-full md:max-w-md">
                                <div className="relative flex">
                                    <div className="bg-blue-900 text-white flex items-center justify-center px-4">
                                        <i className="fas fa-search"></i>
                                    </div>
                                    <input 
                                        type="text" 
                                        placeholder="TÌM THEO MÃ HỌC SINH..." 
                                        value={filterText}
                                        onChange={(e) => setFilterText(e.target.value)}
                                        className="w-full px-4 py-2 border-y border-r border-gray-300 bg-gray-50 font-mono text-sm uppercase outline-none focus:bg-white focus:border-blue-900"
                                    />
                                </div>
                            </div>

                            <div className="flex space-x-2 flex-shrink-0 font-mono uppercase tracking-widest text-xs font-bold">
                                <button onClick={() => {
                                    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ bài làm?")) {
                                        setHistory([]);
                                    }
                                }} className="px-4 py-2 bg-white border border-red-500 hover:bg-red-50 text-red-600 transition-colors flex items-center">
                                    <i className="fas fa-trash-alt mr-2"></i> XÓA TẤT CẢ
                                </button>
                                <button onClick={exportCSV} className="px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white transition-colors flex items-center">
                                    <i className="fas fa-file-csv mr-2"></i> XUẤT CSV
                                </button>
                            </div>
                        </div>

                        {history.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 font-mono">
                                <i className="fas fa-folder-open text-4xl mb-4"></i>
                                <p className="uppercase tracking-widest text-xs font-bold">NO_DATA_FOUND</p>
                            </div>
                        ) : sortedHistory.length === 0 ? (
                            <div className="text-center py-12 text-gray-400 font-mono">
                                <i className="fas fa-search text-4xl mb-4"></i>
                                <p className="uppercase tracking-widest text-xs font-bold">SEARCH_YIELDED_NO_RESULTS</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto border border-gray-300">
                                <table className="w-full text-left border-collapse font-sans">
                                    <thead className="bg-gray-100 text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-300 font-mono">
                                        <tr>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors w-16 text-center" onClick={() => requestSort('stt')}>
                                                STT {getSortIcon('stt')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors" onClick={() => requestSort('studentCode')}>
                                                Mã Học Sinh {getSortIcon('studentCode')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors text-right" onClick={() => requestSort('score')}>
                                                Tổng Điểm {getSortIcon('score')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors text-right" onClick={() => requestSort('part1Score')}>
                                                Phần I {getSortIcon('part1Score')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors text-right" onClick={() => requestSort('part2Score')}>
                                                Phần II {getSortIcon('part2Score')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors text-right" onClick={() => requestSort('part3Score')}>
                                                Phần III {getSortIcon('part3Score')}
                                            </th>
                                            <th className="p-3 border-r border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors text-right" onClick={() => requestSort('tuLuan')}>
                                                Tự luận {getSortIcon('tuLuan')}
                                            </th>
                                            <th className="p-3 text-right">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {sortedHistory.map((h, idx) => (
                                            <tr key={h.id || idx} className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors">
                                                <td className="p-3 font-mono font-medium text-gray-500 border-r border-gray-200 text-center">{h.stt || '-'}</td>
                                                <td className="p-3 font-mono font-bold text-gray-800 border-r border-gray-200">{h.studentCode}</td>
                                                <td className="p-3 font-mono font-black text-blue-900 text-lg border-r border-gray-200 text-right">{h.score.toFixed(2)}</td>
                                                <td className="p-3 font-mono font-medium text-gray-500 border-r border-gray-200 text-right">{(h.part1Score ?? 0).toFixed(2)}</td>
                                                <td className="p-3 font-mono font-medium text-gray-500 border-r border-gray-200 text-right">{(h.part2Score ?? 0).toFixed(2)}</td>
                                                <td className="p-3 font-mono font-medium text-gray-500 border-r border-gray-200 text-right">{(h.part3Score ?? 0).toFixed(2)}</td>
                                                <td className="p-3 font-mono font-medium text-gray-500 border-r border-gray-200 text-right">{h.essayScore.toFixed(2)}</td>
                                                <td className="p-3 text-right">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <button onClick={() => editRecord(h)} className="bg-white border border-gray-300 px-3 py-1.5 text-sm hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors text-gray-600 font-mono group" title="Xem và Sửa bài làm">
                                                            <i className="fas fa-edit mr-1"></i> Sửa
                                                        </button>
                                                        <button onClick={() => deleteRecord(h)} className="bg-white border border-gray-300 px-3 py-1.5 text-sm hover:bg-red-50 hover:border-red-300 hover:text-red-600 transition-colors text-gray-600 font-mono group" title="Xóa bài làm">
                                                            <i className="fas fa-trash mr-1"></i> Xóa
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default GradingSystem;

