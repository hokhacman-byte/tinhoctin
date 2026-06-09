
import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';

interface SavedSnippet {
    id: string;
    title: string;
    code: string;
    date: string;
}

const CodeLab = () => {
  const [code, setCode] = useState('print("Xin chào EduLMS!")\n# Viết code Python của bạn ở đây\n\nfor i in range(5):\n    print(f"Lần lặp thứ {i + 1}")');
  const [output, setOutput] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  // Persistence State
  const [savedSnippets, setSavedSnippets] = useState<SavedSnippet[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveName, setSaveName] = useState('');

  // Load from LocalStorage on mount
  useEffect(() => {
      const stored = localStorage.getItem('lms_saved_codes');
      if (stored) {
          setSavedSnippets(JSON.parse(stored));
      }
  }, []);

  const handleRun = () => {
    setIsRunning(true);
    setOutput('Đang chạy...');
    
    // Simulate execution delay
    setTimeout(() => {
        // Simple mock interpretation for demo purposes
        let result = '';
        if (code.includes('print')) {
            const lines = code.split('\n');
            lines.forEach(line => {
                if (line.trim().startsWith('print')) {
                    // Very basic extraction of string inside print
                    const match = line.match(/print\s*\((.*)\)/);
                    if (match && match[1]) {
                        // Remove quotes roughly
                        let content = match[1].replace(/["']/g, '');
                        // Handle f-string mock
                        if (match[1].startsWith('f')) {
                             content = content.replace(/^f/, '');
                             // Mock specific loop case
                             if (content.includes('Lần lặp')) {
                                 for(let i=0; i<5; i++) result += `Lần lặp thứ ${i+1}\n`;
                                 return; 
                             }
                        }
                        result += content + '\n';
                    }
                }
            });
        }
        
        if (!result) result = "Chương trình đã chạy xong (Không có output).";
        
        setOutput(result);
        setIsRunning(false);
    }, 1000);
  };

  const saveToStorage = (snippets: SavedSnippet[]) => {
      localStorage.setItem('lms_saved_codes', JSON.stringify(snippets));
      setSavedSnippets(snippets);
  };

  const handleSaveConfirm = () => {
      if (!saveName.trim()) {
          alert("Vui lòng nhập tên file code.");
          return;
      }

      const newSnippet: SavedSnippet = {
          id: Date.now().toString(),
          title: saveName,
          code: code,
          date: new Date().toLocaleString()
      };

      const updatedList = [newSnippet, ...savedSnippets];
      saveToStorage(updatedList);
      
      setSaveName('');
      setShowSaveModal(false);
      alert("Đã lưu code thành công!");
  };

  const handleLoadCode = (snippet: SavedSnippet) => {
      if (window.confirm("Mở file này sẽ thay thế code hiện tại. Bạn có chắc chắn không?")) {
          setCode(snippet.code);
          setShowLoadModal(false);
      }
  };

  const handleDeleteCode = (id: string) => {
      if (window.confirm("Bạn có chắc muốn xóa file code này?")) {
          const updatedList = savedSnippets.filter(s => s.id !== id);
          saveToStorage(updatedList);
      }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col gap-4 animate-fade-in relative">
        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div>
                <h2 className="text-xl font-black text-gray-800 flex items-center">
                    <i className="fas fa-code text-brand-600 mr-2"></i> Phòng Code Lab
                </h2>
                <p className="text-xs text-gray-500">Môi trường thực hành Python (Sandbox)</p>
            </div>
            <div className="flex gap-2">
                <button 
                    onClick={() => setShowLoadModal(true)}
                    className="px-4 py-2 rounded-lg text-brand-600 bg-brand-50 hover:bg-brand-100 font-bold text-sm transition-colors border border-brand-200"
                >
                    <i className="fas fa-folder-open mr-2"></i> Code của tôi
                </button>
                <button 
                    onClick={() => setShowSaveModal(true)}
                    className="px-4 py-2 rounded-lg text-purple-600 bg-purple-50 hover:bg-purple-100 font-bold text-sm transition-colors border border-purple-200"
                >
                    <i className="fas fa-save mr-2"></i> Lưu
                </button>
                <div className="w-px h-8 bg-gray-300 mx-2"></div>
                <button 
                    onClick={() => setCode('')}
                    className="px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-100 font-bold text-sm transition-colors"
                >
                    Xóa hết
                </button>
                <button 
                    onClick={handleRun}
                    disabled={isRunning}
                    className={`px-6 py-2 rounded-lg text-white font-bold text-sm shadow-md flex items-center transition-all ${isRunning ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 hover:scale-105'}`}
                >
                    {isRunning ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-play mr-2"></i>}
                    Chạy Code
                </button>
            </div>
        </div>

        <div className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">
            {/* Editor Pane */}
            <div className="flex-1 flex flex-col bg-[#1e1e1e] rounded-xl shadow-inner overflow-hidden border border-gray-700">
                <div className="bg-[#2d2d2d] px-4 py-2 text-xs text-gray-400 font-mono border-b border-gray-700 flex justify-between">
                    <span>main.py</span>
                    <span>Python 3.10</span>
                </div>
                <Editor
                    height="100%"
                    language="python"
                    theme="vs-dark"
                    value={code}
                    onChange={(value) => setCode(value || '')}
                    options={{
                        minimap: { enabled: false },
                        fontSize: 14,
                        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                        wordWrap: "on",
                        automaticLayout: true,
                    }}
                />
            </div>

            {/* Output Pane */}
            <div className="h-48 md:h-auto md:w-1/3 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 text-xs font-bold text-gray-500 uppercase border-b border-gray-200 flex justify-between items-center">
                    <span>Terminal / Output</span>
                    <button onClick={() => setOutput('')} className="hover:text-red-500"><i className="fas fa-ban"></i></button>
                </div>
                <div className="flex-1 bg-black text-green-400 font-mono text-sm p-4 overflow-y-auto whitespace-pre-wrap">
                    {output || <span className="text-gray-600 italic">...Kết quả sẽ hiện ở đây...</span>}
                </div>
            </div>
        </div>

        {/* SAVE MODAL */}
        {showSaveModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100">
                        <h3 className="text-lg font-black text-gray-800">Lưu đoạn Code</h3>
                    </div>
                    <div className="p-5">
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Tên gợi nhớ</label>
                        <input 
                            type="text" 
                            autoFocus
                            className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none"
                            placeholder="Ví dụ: Bài tập vòng lặp..."
                            value={saveName}
                            onChange={(e) => setSaveName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveConfirm()}
                        />
                    </div>
                    <div className="p-5 bg-gray-50 flex justify-end gap-3">
                        <button onClick={() => setShowSaveModal(false)} className="px-4 py-2 text-gray-500 font-bold hover:bg-gray-200 rounded-lg transition-colors">Hủy</button>
                        <button onClick={handleSaveConfirm} className="px-6 py-2 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition-colors shadow-md">Lưu ngay</button>
                    </div>
                </div>
            </div>
        )}

        {/* LOAD MODAL */}
        {showLoadModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
                <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg h-[500px] flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-lg font-black text-gray-800">Code đã lưu của tôi</h3>
                        <button onClick={() => setShowLoadModal(false)} className="text-gray-400 hover:text-red-500"><i className="fas fa-times"></i></button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                        {savedSnippets.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <i className="fas fa-folder-open text-4xl mb-3 opacity-30"></i>
                                <p>Chưa có đoạn code nào được lưu.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {savedSnippets.map((item) => (
                                    <div key={item.id} className="p-4 border border-gray-200 rounded-xl hover:shadow-md hover:border-brand-300 transition-all bg-white group">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h4 className="font-bold text-gray-800 text-sm">{item.title}</h4>
                                                <p className="text-[10px] text-gray-500 mt-1"><i className="far fa-clock mr-1"></i> {item.date}</p>
                                            </div>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => handleLoadCode(item)}
                                                    className="p-2 bg-brand-50 text-brand-600 rounded-lg hover:bg-brand-100 transition-colors"
                                                    title="Mở Code"
                                                >
                                                    <i className="fas fa-folder-open"></i>
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteCode(item.id)}
                                                    className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                                    title="Xóa"
                                                >
                                                    <i className="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 p-2 rounded-lg text-[10px] font-mono text-gray-600 truncate">
                                            {item.code.substring(0, 50).replace(/\n/g, ' ')}...
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default CodeLab;
