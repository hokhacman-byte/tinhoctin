
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { askDocumentChatbot, generateQuizFromContent, generateSpeech } from '../services/geminiService';
import { ChatMessage, Role } from '../types';

// Gợi ý cho chế độ Kiến thức chung (Tập trung vào Python lớp 10)
const GENERAL_PROMPTS = [
    { label: 'Cấu trúc If-Else', prompt: 'Giải thích câu lệnh if-else trong Python và cho ví dụ minh họa dễ hiểu.', icon: 'fa-code-branch', color: 'bg-blue-100 text-blue-700' },
    { label: 'Vòng lặp For/While', prompt: 'So sánh vòng lặp for và while trong Python. Khi nào nên dùng loại nào?', icon: 'fa-sync-alt', color: 'bg-green-100 text-green-700' },
    { label: 'Danh sách (List)', prompt: 'Hướng dẫn các thao tác cơ bản với danh sách (List) trong Python: thêm, sửa, xóa, duyệt.', icon: 'fa-list-ol', color: 'bg-purple-100 text-purple-700' },
    { label: 'Hàm (Function)', prompt: 'Hướng dẫn cách định nghĩa và gọi hàm (def) trong Python. Tại sao nên sử dụng hàm?', icon: 'fa-cube', color: 'bg-orange-100 text-orange-700' },
    { label: 'Xâu ký tự (String)', prompt: 'Các thao tác xử lý xâu ký tự cơ bản trong Python (cắt, nối, tìm kiếm, độ dài).', icon: 'fa-font', color: 'bg-teal-100 text-teal-700' },
    { label: 'Sửa lỗi thường gặp', prompt: 'Các lỗi cú pháp (Syntax Error) thường gặp khi mới học Python là gì?', icon: 'fa-bug', color: 'bg-red-100 text-red-700' },
];

// Gợi ý cho chế độ Đọc tài liệu (Tập trung khai thác nội dung)
const DOC_PROMPTS = [
    { label: 'Tóm tắt trọng tâm', prompt: 'Hãy tóm tắt ngắn gọn các nội dung cốt lõi và quan trọng nhất của tài liệu này.', icon: 'fa-file-alt', color: 'bg-indigo-100 text-indigo-700' },
    { label: 'Lập dàn ý', prompt: 'Hãy lập dàn ý chi tiết các mục chính và mục phụ có trong tài liệu này.', icon: 'fa-list-ul', color: 'bg-lime-100 text-lime-700' },
    { label: 'Giải thích thuật ngữ', prompt: 'Liệt kê và giải thích chi tiết các khái niệm/thuật ngữ chuyên ngành trong văn bản.', icon: 'fa-search', color: 'bg-yellow-100 text-yellow-700' },
    { label: 'Trắc nghiệm ôn tập', prompt: 'Tạo 5 câu hỏi trắc nghiệm (kèm đáp án và giải thích) dựa trên nội dung tài liệu để tôi tự kiểm tra.', icon: 'fa-clipboard-check', color: 'bg-pink-100 text-pink-700' },
    { label: 'Tìm từ khóa', prompt: 'Hãy liệt kê 10 từ khóa quan trọng nhất trong tài liệu này và giải thích ngắn gọn ý nghĩa của chúng.', icon: 'fa-key', color: 'bg-rose-100 text-rose-700' },
];

// Content Safety Analyzer
const analyzeContentSafety = (text: string) => {
    const lower = text.toLowerCase();
    
    // 1. Toxic / Inappropriate Content (Strict Block)
    const badWords = ['đm', 'vcl', 'chửi', 'ngu', 'đần', 'cút', 'chết đi', 'fuck', 'shit'];
    if (badWords.some(w => lower.includes(w))) {
        return { 
            type: 'TOXIC', 
            severity: 'HIGH',
            title: 'Ngôn từ không phù hợp',
            msg: 'Hệ thống phát hiện ngôn từ thiếu văn hóa. Vui lòng giữ thái độ lịch sự trong môi trường học đường.' 
        };
    }

    // 2. Cheating / Exam Answers (Strict Block)
    const cheatingKeywords = ['đáp án đề thi', 'làm hộ bài thi', 'chép bài', 'gian lận', 'cho xin đáp án', 'giải giùm bài kiểm tra'];
    if (cheatingKeywords.some(w => lower.includes(w))) {
        return { 
            type: 'CHEATING', 
            severity: 'HIGH',
            title: 'Cảnh báo gian lận',
            msg: 'Yêu cầu này vi phạm quy chế thi cử và liêm chính học thuật. AI Tutor từ chối cung cấp đáp án trực tiếp cho bài kiểm tra.' 
        };
    }

    // 3. Lazy Learning / Solving Homework directly (Soft Warning)
    const lazyKeywords = ['giải hết bài này', 'viết code giùm', 'làm bài tập về nhà hộ', 'code hộ', 'giải hộ'];
    if (lazyKeywords.some(w => lower.includes(w))) {
        return { 
            type: 'LAZY', 
            severity: 'MEDIUM',
            title: 'Nhắc nhở học tập',
            msg: 'AI sẽ hỗ trợ bạn hướng giải quyết và sửa lỗi, nhưng sẽ không làm bài hộ hoàn toàn. Hãy cùng tư duy nhé!' 
        };
    }

    return null;
};

const Chatbot = () => {
  const { documents, currentUser, addDocument } = useApp();
  const [selectedDocId, setSelectedDocId] = useState<string>(''); // Empty = General Knowledge Mode
  const [messages, setMessages] = useState<ChatMessage[]>([
      { role: 'model', text: 'Xin chào! Mình là AI Tutor Assistant (Bộ sách Cánh Diều). 🪁\n\nBạn cần mình giúp gì về Python hay muốn phân tích tài liệu nào không?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Animation State
  const [typingTitle, setTypingTitle] = useState('');

  // Upload State
  const [showUpload, setShowUpload] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newFileUrl, setNewFileUrl] = useState(''); 
  const [isParsing, setIsParsing] = useState(false);

  // Quiz Interaction State
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, string>>({}); 

  // Speech State
  const [isListening, setIsListening] = useState(false);
  const [playingMsgIndex, setPlayingMsgIndex] = useState<number | null>(null);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState(false);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const selectedDoc = documents.find(d => d.id === selectedDocId);

  const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
      scrollToBottom();
  }, [messages]);

  // Typing Effect for Title
  useEffect(() => {
      const targetText = "AI Tutor Assistant";
      let index = 0;
      const interval = setInterval(() => {
          if (index <= targetText.length) {
              setTypingTitle(targetText.slice(0, index));
              index++;
          } else {
              clearInterval(interval);
          }
      }, 100); // Tốc độ gõ
      return () => clearInterval(interval);
  }, []);

  // Switch context notification
  useEffect(() => {
      if (selectedDoc) {
          setMessages(prev => [...prev, { 
              role: 'model', 
              text: `Đã chuyển sang chế độ đọc tài liệu: **${selectedDoc.title}**.\n\nSử dụng các gợi ý bên dưới để khai thác nội dung nhanh hơn nhé!` 
          }]);
      } else {
          // Optional: Notify when switching back to general mode if needed, or just rely on the UI indicator
      }
  }, [selectedDocId]);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'vi-VN';

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
            setInput(prev => prev + finalTranscript + ' ');
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      if (!recognitionRef.current) {
        alert("Trình duyệt của bạn không hỗ trợ nhận diện giọng nói.");
        return;
      }
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const playAudio = async (text: string, index: number) => {
      if (playingMsgIndex === index) {
          // Stop playing
          audioSourceRef.current?.stop();
          setPlayingMsgIndex(null);
          return;
      }

      // Stop any currently playing audio
      if (audioSourceRef.current) {
          audioSourceRef.current.stop();
      }

      setPlayingMsgIndex(index);
      setIsGeneratingSpeech(true);
      try {
          const base64Audio = await generateSpeech(text);
          if (!base64Audio) {
              alert("Không thể tạo giọng nói.");
              setPlayingMsgIndex(null);
              setIsGeneratingSpeech(false);
              return;
          }

          if (!audioContextRef.current) {
              audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          }
          
          const binaryString = atob(base64Audio);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
              bytes[i] = binaryString.charCodeAt(i);
          }

          // Convert 16-bit PCM to Float32
          const int16Array = new Int16Array(bytes.buffer);
          const float32Array = new Float32Array(int16Array.length);
          for (let i = 0; i < int16Array.length; i++) {
              float32Array[i] = int16Array[i] / 32768.0;
          }

          const audioBuffer = audioContextRef.current.createBuffer(1, float32Array.length, 24000);
          audioBuffer.getChannelData(0).set(float32Array);

          const source = audioContextRef.current.createBufferSource();
          source.buffer = audioBuffer;
          source.connect(audioContextRef.current.destination);
          source.onended = () => setPlayingMsgIndex(null);
          source.start(0);
          audioSourceRef.current = source;

      } catch (error) {
          console.error("Error playing audio", error);
          setPlayingMsgIndex(null);
      } finally {
          setIsGeneratingSpeech(false);
      }
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;

    // 1. Add User Message
    const userMsg: ChatMessage = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // 2. Safety Check
    const violation = analyzeContentSafety(textToSend);
    
    if (violation) {
        const warningMsg: ChatMessage = {
            role: 'model',
            text: `**⚠️ ${violation.title}:** ${violation.msg}`,
        };

        if (violation.severity === 'HIGH') {
            setMessages(prev => [...prev, warningMsg]);
            setIsLoading(false);
            return;
        } 
        
        setMessages(prev => [...prev, warningMsg]);
    }

    // 3. AI Processing
    try {
        const docContent = selectedDoc ? selectedDoc.content : "";
        const reply = await askDocumentChatbot(docContent, textToSend);
        const botMsg: ChatMessage = { role: 'model', text: reply };
        setMessages(prev => [...prev, botMsg]);
    } catch (e) {
        const errorMsg: ChatMessage = { role: 'model', text: 'Xin lỗi, đã có lỗi xảy ra khi kết nối.' };
        setMessages(prev => [...prev, errorMsg]);
    } finally {
        setIsLoading(false);
    }
  };

  const handleGenerateQuiz = async () => {
      if (!selectedDoc) {
          alert("Vui lòng chọn một tài liệu ở cột bên trái để tạo câu hỏi.");
          return;
      }
      
      const userMsg: ChatMessage = { role: 'user', text: 'Hãy tạo cho tôi 5 câu hỏi Đúng/Sai từ tài liệu này.' };
      setMessages(prev => [...prev, userMsg]);
      setIsLoading(true);

      const quizData = await generateQuizFromContent(selectedDoc.content);
      
      if (quizData && quizData.length > 0) {
          const botMsg: ChatMessage = { 
              role: 'model', 
              text: 'Dưới đây là 5 câu hỏi Đúng/Sai để bạn ôn tập:',
              quizData: quizData
          };
          setMessages(prev => [...prev, botMsg]);
      } else {
          const errorMsg: ChatMessage = { role: 'model', text: 'Xin lỗi, tôi không thể tạo câu hỏi từ tài liệu này (Có thể nội dung quá ngắn hoặc không đọc được). Vui lòng thử lại.' };
          setMessages(prev => [...prev, errorMsg]);
      }
      setIsLoading(false);
  };

  const handleQuizAnswer = (msgIndex: number, qIndex: number, choice: string) => {
      setRevealedAnswers(prev => ({
          ...prev,
          [`${msgIndex}-${qIndex}`]: choice
      }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!newTitle) {
      setNewTitle(file.name);
    }

    setIsParsing(true);
    setNewContent('');
    setNewFileUrl('');

    const urlReader = new FileReader();
    urlReader.onload = (event) => {
        setNewFileUrl(event.target?.result as string || '');
    };
    urlReader.readAsDataURL(file);

    try {
        let text = '';
        if (file.type === 'application/pdf') {
            const pdfjsLib = (window as any).pdfjsLib;
            if (!pdfjsLib) {
                alert("Thư viện đọc PDF chưa sẵn sàng.");
                setIsParsing(false);
                return;
            }
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i);
                const textContent = await page.getTextContent();
                const pageText = textContent.items.map((item: any) => item.str).join(' ');
                text += pageText + '\n\n';
            }
        } 
        else if (file.name.toLowerCase().endsWith('.docx')) {
            const mammoth = (window as any).mammoth;
            if (!mammoth) {
                alert("Thư viện đọc Word chưa sẵn sàng.");
                setIsParsing(false);
                return;
            }
            const arrayBuffer = await file.arrayBuffer();
            const result = await mammoth.extractRawText({ arrayBuffer: arrayBuffer });
            text = result.value;
        } 
        else if (file.type === 'text/plain') {
            text = await file.text();
        } 
        else {
            alert("Định dạng file không hỗ trợ. Vui lòng chọn PDF, DOCX hoặc TXT.");
            setIsParsing(false);
            return;
        }

        if (text.trim().length === 0) {
            alert("Không tìm thấy nội dung văn bản trong file (Có thể file là ảnh scan).");
        } else {
            setNewContent(text);
        }

    } catch (error) {
        console.error("Error reading file:", error);
        alert("Lỗi khi đọc file. Vui lòng thử file khác.");
    } finally {
        setIsParsing(false);
        e.target.value = '';
    }
  };

  const handleUpload = () => {
    if (newTitle && newContent) {
        addDocument({
            id: Date.now().toString(),
            title: newTitle,
            content: newContent,
            fileUrl: newFileUrl,
            fileName: newTitle,
            uploadedBy: currentUser?.name || 'Unknown'
        });
        setNewTitle('');
        setNewContent('');
        setNewFileUrl('');
        setShowUpload(false);
        alert("Đã lưu tài liệu vào thư viện! Bạn có thể chọn nó từ danh sách bên trái.");
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col md:flex-row gap-4 font-sans animate-fade-in pb-4">
      
      {/* 1. SIDEBAR: DOCUMENTS & CONTEXT */}
      <div className="hidden md:flex w-80 bg-white rounded-3xl shadow-sm border border-gray-200 flex-col overflow-hidden shrink-0">
        <div className="p-5 border-b border-gray-100 bg-brand-50/50">
            <h3 className="font-black text-gray-800 flex items-center">
                <i className="fas fa-book-reader mr-2 text-brand-600"></i> Ngữ cảnh
            </h3>
            <p className="text-xs text-gray-500 mt-1">Chọn tài liệu để AI trả lời chính xác hơn</p>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
            <button 
                onClick={() => setSelectedDocId('')}
                className={`w-full text-left p-3 rounded-2xl flex items-center transition-all ${!selectedDocId ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md' : 'hover:bg-gray-50 text-gray-700'}`}
            >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${!selectedDocId ? 'bg-white/20' : 'bg-gray-100'}`}>
                    <i className="fas fa-globe-asia"></i>
                </div>
                <div>
                    <p className="font-bold text-sm">Kiến thức chung</p>
                    <p className={`text-[10px] ${!selectedDocId ? 'text-brand-100' : 'text-gray-400'}`}>Sách Cánh Diều 10</p>
                </div>
            </button>

            <div className="pt-2 pb-1 px-2 flex justify-between items-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tài liệu của bạn</p>
                <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded text-gray-500">{documents.length}</span>
            </div>

            {documents.length === 0 && (
                <div className="text-center py-6 px-4 border-2 border-dashed border-gray-100 rounded-xl bg-gray-50">
                    <p className="text-xs text-gray-400 italic">Chưa có tài liệu nào.</p>
                </div>
            )}

            {documents.map(doc => (
                <button 
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`w-full text-left p-3 rounded-2xl flex items-center transition-all border ${selectedDocId === doc.id ? 'bg-brand-50 border-brand-200 shadow-sm' : 'border-transparent hover:bg-gray-50 text-gray-700'}`}
                >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 shrink-0 ${selectedDocId === doc.id ? 'bg-brand-100 text-brand-600' : 'bg-gray-100 text-gray-500'}`}>
                        <i className="fas fa-file-alt"></i>
                    </div>
                    <div className="min-w-0">
                        <p className={`font-bold text-sm truncate ${selectedDocId === doc.id ? 'text-brand-800' : ''}`}>{doc.title}</p>
                        <p className="text-[10px] text-gray-400 truncate">{doc.uploadedBy}</p>
                    </div>
                </button>
            ))}
        </div>

        {/* Upload Button */}
        <div className="p-4 border-t border-gray-100">
            <button 
                onClick={() => setShowUpload(!showUpload)} 
                className="w-full py-3 rounded-xl bg-gray-100 text-gray-600 font-bold text-sm hover:bg-gray-200 transition-colors flex items-center justify-center"
            >
                <i className={`fas ${showUpload ? 'fa-minus' : 'fa-plus'} mr-2`}></i> {showUpload ? 'Đóng' : 'Thêm tài liệu'}
            </button>
        </div>

        {/* Upload Form */}
        {showUpload && (
            <div className="p-4 bg-gray-50 border-t border-gray-100 space-y-3 animate-fade-in-up">
                <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl bg-white hover:border-brand-400 transition-all text-center relative cursor-pointer group">
                    {isParsing ? (
                        <div className="flex flex-col items-center py-2">
                            <span className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mb-2"></span>
                            <span className="text-xs font-bold text-brand-600">Đang đọc nội dung file...</span>
                        </div>
                    ) : (
                        <>
                            <input type="file" accept=".txt,.pdf,.docx" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                            <i className="fas fa-cloud-upload-alt text-2xl text-gray-300 mb-2 group-hover:text-brand-500 transition-colors"></i>
                            <p className="text-xs text-gray-500 font-bold group-hover:text-brand-600">Chọn file (PDF, DOCX)</p>
                        </>
                    )}
                </div>
                <input 
                    className="w-full p-2 border border-gray-200 rounded-lg text-xs focus:ring-2 focus:ring-brand-500 focus:outline-none" 
                    placeholder="Đặt tên cho tài liệu"
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                />
                <button 
                    onClick={handleUpload} 
                    disabled={!newTitle || !newContent || isParsing}
                    className="w-full bg-brand-600 text-white text-xs py-2.5 rounded-lg font-bold hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Lưu vào thư viện
                </button>
            </div>
        )}
      </div>

      {/* 2. MAIN CHAT AREA */}
      <div className="flex-1 bg-white rounded-3xl shadow-sm border border-gray-200 flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10 shadow-sm">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white shadow-lg">
                    <i className="fas fa-robot"></i>
                </div>
                <div>
                    <h3 className="font-black text-gray-800 text-xl flex items-center">
                        {typingTitle}
                        <span className="w-1.5 h-5 bg-brand-600 ml-1 animate-pulse"></span>
                    </h3>
                    <p className="text-xs text-gray-500 font-medium flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 animate-pulse ${selectedDoc ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                        {selectedDoc ? (
                            <span className="text-green-600 font-bold truncate max-w-[200px]" title={selectedDoc.title}>Đang đọc: {selectedDoc.title}</span>
                        ) : 'Chế độ kiến thức chung'}
                    </p>
                </div>
            </div>
            {selectedDoc && (
                <div className="flex gap-2">
                    <button onClick={handleGenerateQuiz} disabled={isLoading} className="bg-purple-50 text-purple-600 hover:bg-purple-100 px-4 py-2 rounded-xl text-xs font-bold transition-colors flex items-center">
                        <i className="fas fa-tasks mr-2"></i> Tạo Quiz
                    </button>
                    <button onClick={() => setSelectedDocId('')} className="bg-gray-100 text-gray-500 hover:bg-gray-200 px-3 py-2 rounded-xl text-xs font-bold transition-colors" title="Đóng tài liệu">
                        <i className="fas fa-times"></i>
                    </button>
                </div>
            )}
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#f9fafb]">
            {messages.map((msg, i) => {
                const isWarning = msg.text.startsWith('**⚠️');
                const isHighSeverity = msg.text.includes('Cảnh báo gian lận') || msg.text.includes('Ngôn từ không phù hợp');

                return (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start items-start gap-4'} animate-fade-in-up`}>
                            {msg.role === 'model' && (
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-md mt-1 ${isWarning ? (isHighSeverity ? 'bg-red-500' : 'bg-orange-500') : 'bg-gradient-to-br from-brand-500 to-purple-600'}`}>
                                <i className={`fas ${isWarning ? 'fa-exclamation-triangle' : 'fa-robot'} text-base`}></i>
                            </div>
                            )}
                        <div className={`max-w-[95%] md:max-w-[85%] lg:max-w-[90%] p-5 rounded-3xl text-base md:text-lg leading-relaxed shadow-sm ${
                            msg.role === 'user' 
                            ? 'bg-brand-600 text-white rounded-br-none' 
                            : isWarning 
                                ? (isHighSeverity ? 'bg-red-50 border-red-200 text-red-800' : 'bg-orange-50 border-orange-200 text-orange-800') + ' border rounded-tl-none'
                                : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                        }`}>
                            {msg.quizData ? (
                                <div className="space-y-4">
                                    <div className="font-bold text-brand-700 border-b border-brand-100 pb-3 mb-3">{msg.text}</div>
                                    {msg.quizData.map((q, idx) => {
                                        const answerKey = `${i}-${idx}`;
                                        const userChoice = revealedAnswers[answerKey];
                                        const isCorrect = userChoice === q.correctAnswer;

                                        return (
                                            <div key={idx} className="bg-gray-50 p-4 rounded-2xl border border-gray-200">
                                                <p className="font-medium text-gray-800 mb-3 text-base">Câu {idx + 1}: {q.content}</p>
                                                {!userChoice ? (
                                                    <div className="flex gap-3">
                                                        {['Đúng', 'Sai'].map(opt => (
                                                            <button 
                                                                key={opt}
                                                                onClick={() => handleQuizAnswer(i, idx, opt)}
                                                                className="flex-1 py-3 rounded-xl bg-white border border-gray-300 text-gray-700 font-bold hover:border-brand-400 hover:text-brand-600 transition-colors shadow-sm text-sm"
                                                            >
                                                                {opt}
                                                            </button>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className={`mt-2 p-3 rounded-xl text-sm font-medium border ${isCorrect ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                                        <div className="flex items-center font-bold mb-1 text-base">
                                                            <i className={`fas ${isCorrect ? 'fa-check-circle' : 'fa-times-circle'} mr-2`}></i>
                                                            {isCorrect ? 'Chính xác!' : 'Chưa chính xác'}
                                                        </div>
                                                        <p>Đáp án: {q.correctAnswer}</p>
                                                        {q.explanation && <p className="mt-1 italic opacity-80">{q.explanation}</p>}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="markdown-body" style={{whiteSpace: 'pre-wrap'}}>{msg.text}</div>
                            )}
                            
                            {/* TTS Button */}
                            {msg.role === 'model' && !isWarning && !msg.quizData && (
                                <button 
                                    onClick={() => playAudio(msg.text, i)}
                                    disabled={isGeneratingSpeech && playingMsgIndex !== i}
                                    className={`mt-3 pt-3 border-t border-gray-100 text-xs font-bold flex items-center gap-2 transition-colors w-full ${playingMsgIndex === i ? 'text-brand-600' : 'text-gray-400 hover:text-brand-500'}`}
                                >
                                    {isGeneratingSpeech && playingMsgIndex === i ? (
                                        <><i className="fas fa-circle-notch fa-spin"></i> Đang tạo giọng nói...</>
                                    ) : (
                                        <><i className={`fas ${playingMsgIndex === i ? 'fa-stop-circle' : 'fa-volume-up'}`}></i> {playingMsgIndex === i ? 'Dừng đọc' : 'Đọc thành tiếng'}</>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                )
            })}
            
            {/* Loading Indicator */}
            {isLoading ? (
                <div className="flex justify-start items-center gap-4 pl-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md">
                        <i className="fas fa-robot text-base animate-pulse"></i>
                        </div>
                        <div className="bg-white px-5 py-4 rounded-3xl rounded-tl-none border border-gray-200 shadow-sm flex items-center space-x-2">
                            <span className="text-sm font-bold text-gray-500 animate-pulse mr-2">AI Tutor đang soạn thảo...</span>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                        </div>
                </div>
            ) : null}
            <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-gray-100">
            {/* Quick Prompts - Context Aware - IMPROVED UI */}
            {!isLoading && (
                <div className="mb-4">
                    <div className="flex items-center justify-between mb-2 px-1">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                            {selectedDoc ? 'Tiện ích văn bản' : 'Chủ đề gợi ý'}
                        </p>
                        <span className="text-[10px] text-gray-400"><i className="fas fa-magic mr-1"></i>AI Suggestions</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                        {(selectedDoc ? DOC_PROMPTS : GENERAL_PROMPTS).map((qp, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSend(qp.prompt)}
                                className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white hover:border-brand-200 hover:shadow-md transition-all group text-left active:scale-[0.98]"
                            >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0 ${qp.color}`}>
                                    <i className={`fas ${qp.icon}`}></i>
                                </div>
                                <span className="text-xs font-bold text-gray-600 group-hover:text-brand-600 line-clamp-2 leading-tight">
                                    {qp.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder={selectedDoc ? `Hỏi về ${selectedDoc.title}...` : "Hỏi về Python, câu lệnh If, vòng lặp..."}
                        className="w-full pl-6 pr-24 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white transition-all shadow-inner font-medium text-gray-700 text-base"
                        disabled={isLoading}
                    />
                    <button 
                        onClick={toggleListening}
                        className={`absolute right-14 top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'text-gray-400 hover:text-brand-500 hover:bg-gray-100'}`}
                        title={isListening ? "Đang nghe..." : "Nhập bằng giọng nói"}
                    >
                        <i className={`fas ${isListening ? 'fa-microphone-slash' : 'fa-microphone'} text-lg`}></i>
                    </button>
                    <button 
                        onClick={() => handleSend()}
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-brand-600 text-white rounded-xl flex items-center justify-center hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-95"
                    >
                        <i className="fas fa-paper-plane text-lg"></i>
                    </button>
                </div>
            </div>
            <p className="text-[10px] text-center text-gray-400 mt-2 font-medium">
                <i className="fas fa-shield-alt mr-1 text-green-500"></i>
                AI có thể mắc lỗi. Hãy kiểm tra lại thông tin quan trọng trong sách giáo khoa.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
