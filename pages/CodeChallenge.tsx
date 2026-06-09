
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GAME_LEVELS } from '../constants';
import { gradeStudentCode } from '../services/geminiService';
import Editor from '@monaco-editor/react';

const CodeChallenge = () => {
  // Game State
  const [unlockedLevel, setUnlockedLevel] = useState(1); // Mặc định mở level 1
  const [currentLevel, setCurrentLevel] = useState<any>(null);
  const [code, setCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showVictory, setShowVictory] = useState(false);

  // Load progress from local storage
  useEffect(() => {
      const savedLevel = localStorage.getItem('code_game_level');
      if (savedLevel) {
          setUnlockedLevel(parseInt(savedLevel));
      }
  }, []);

  const handleLevelClick = (level: any) => {
      if (level.id <= unlockedLevel) {
          setCurrentLevel(level);
          setCode(level.template);
          setResult(null);
          setShowVictory(false);
      }
  };

  const handleRunCode = async () => {
      if (!currentLevel) return;
      setIsRunning(true);
      setResult(null);

      // Call AI to grade
      const feedback = await gradeStudentCode(
          currentLevel.desc,
          currentLevel.input,
          currentLevel.output,
          code,
          'python'
      );

      setResult(feedback);
      setIsRunning(false);

      if (feedback && feedback.score === 100) {
          setShowVictory(true);
          // Unlock next level if this is the latest unlocked
          if (currentLevel.id === unlockedLevel && unlockedLevel < GAME_LEVELS.length) {
              const nextLvl = unlockedLevel + 1;
              setUnlockedLevel(nextLvl);
              localStorage.setItem('code_game_level', nextLvl.toString());
          }
      }
  };

  const handleNextLevel = () => {
      const nextId = currentLevel.id + 1;
      const nextLvlData = GAME_LEVELS.find(l => l.id === nextId);
      if (nextLvlData) {
          handleLevelClick(nextLvlData);
      }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex flex-col md:flex-row gap-6 animate-fade-in">
        
        {/* LEFT: MAP */}
        <div className="w-full md:w-1/3 bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden flex flex-col relative">
            <div className="p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
                <h2 className="text-2xl font-black flex items-center">
                    <i className="fas fa-gamepad mr-3"></i> CODE SAGA
                </h2>
                <p className="text-indigo-100 text-sm">Chinh phục thử thách Python</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 relative bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]">
                <div className="absolute top-0 left-8 bottom-0 w-1 bg-gray-200 ml-4 rounded-full"></div>
                
                <div className="space-y-8 relative z-10">
                    {GAME_LEVELS.map((level, idx) => {
                        const isUnlocked = level.id <= unlockedLevel;
                        const isCompleted = level.id < unlockedLevel;
                        const isCurrent = level.id === currentLevel?.id;

                        return (
                            <div 
                                key={level.id} 
                                onClick={() => handleLevelClick(level)}
                                className={`relative flex items-center gap-4 cursor-pointer group transition-all ${!isUnlocked ? 'opacity-50 pointer-events-none' : ''}`}
                            >
                                {/* Circle Node */}
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 z-10 transition-all ${
                                    isCompleted ? 'bg-green-500 border-green-200 text-white' : 
                                    isCurrent ? 'bg-indigo-600 border-indigo-200 text-white scale-110 shadow-lg' : 
                                    isUnlocked ? 'bg-white border-indigo-500 text-indigo-600' : 'bg-gray-200 border-gray-300 text-gray-400'
                                }`}>
                                    {isCompleted ? <i className="fas fa-check"></i> : level.id}
                                </div>

                                {/* Label Card */}
                                <div className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                                    isCurrent ? 'bg-white border-indigo-500 shadow-md transform translate-x-2' : 
                                    'bg-white border-gray-200 group-hover:border-indigo-300'
                                }`}>
                                    <h4 className={`font-bold text-sm ${isCurrent ? 'text-indigo-700' : 'text-gray-700'}`}>{level.title}</h4>
                                    <p className="text-[10px] text-gray-500 line-clamp-1">{level.desc}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* RIGHT: GAME AREA */}
        <div className="flex-1 flex flex-col bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden relative">
            {currentLevel ? (
                <>
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                        <div>
                            <h3 className="font-black text-gray-800 text-lg">Level {currentLevel.id}: {currentLevel.title}</h3>
                            <p className="text-xs text-gray-600 font-medium bg-white px-2 py-1 rounded border inline-block mt-1">
                                <i className="fas fa-lightbulb text-yellow-500 mr-1"></i> Gợi ý: {currentLevel.hint}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold uppercase text-gray-400">Nhiệm vụ</p>
                            <p className="text-sm font-bold text-gray-700 max-w-md line-clamp-2" title={currentLevel.desc}>{currentLevel.desc}</p>
                        </div>
                    </div>

                    {/* Editor */}
                    <div className="flex-1 bg-[#1e1e1e] flex flex-col relative group">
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
                        <div className="absolute top-4 right-4 z-20">
                            <button 
                                onClick={handleRunCode}
                                disabled={isRunning}
                                className={`px-6 py-2 rounded-full font-bold text-white shadow-lg transition-all flex items-center ${isRunning ? 'bg-gray-500 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500 hover:scale-105 active:scale-95'}`}
                            >
                                {isRunning ? <i className="fas fa-spinner fa-spin mr-2"></i> : <i className="fas fa-play mr-2"></i>}
                                Chạy Code
                            </button>
                        </div>
                    </div>

                    {/* Console Output */}
                    <div className="h-48 bg-[#252526] border-t border-gray-700 flex flex-col">
                        <div className="px-4 py-2 bg-[#333] text-gray-400 text-xs font-bold uppercase flex justify-between">
                            <span><i className="fas fa-terminal mr-2"></i> Terminal Output</span>
                            {result && <span className={result.score === 100 ? 'text-green-400' : 'text-red-400'}>{result.status}</span>}
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto font-mono text-sm">
                            {result ? (
                                <div className="space-y-2">
                                    {result.score === 100 ? (
                                        <div className="text-green-400">
                                            <p>✅ Chính xác! Code chạy đúng yêu cầu.</p>
                                            <p className="text-gray-400 text-xs mt-1">AI Feedback: {result.feedback}</p>
                                        </div>
                                    ) : (
                                        <div className="text-red-400">
                                            <p>❌ Chưa chính xác. Điểm: {result.score}/100</p>
                                            <p className="text-gray-300 mt-1">Lỗi: {result.status}</p>
                                            <div className="bg-black/30 p-2 rounded mt-2 border border-red-900/50 text-xs text-gray-400">
                                                {result.feedback}
                                            </div>
                                            {result.hints && (
                                                <p className="text-yellow-500 mt-2 text-xs">💡 Gợi ý: {result.hints[0]}</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <p className="text-gray-500 italic">Nhấn "Chạy Code" để kiểm tra kết quả...</p>
                            )}
                        </div>
                    </div>

                    {/* Victory Overlay */}
                    {showVictory && (
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-center animate-fade-in">
                            <div className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center text-5xl text-white shadow-[0_0_50px_rgba(34,197,94,0.5)] mb-6 animate-bounce">
                                <i className="fas fa-check"></i>
                            </div>
                            <h2 className="text-4xl font-black text-white mb-2">XUẤT SẮC!</h2>
                            <p className="text-gray-300 mb-8">Bạn đã vượt qua ải này.</p>
                            
                            {currentLevel.id < GAME_LEVELS.length ? (
                                <button 
                                    onClick={handleNextLevel}
                                    className="px-8 py-3 bg-white text-green-700 rounded-xl font-black text-lg hover:bg-green-50 hover:scale-105 transition-all shadow-xl"
                                >
                                    Màn tiếp theo <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            ) : (
                                <div className="text-yellow-400 text-xl font-bold">
                                    <i className="fas fa-crown mr-2"></i> BẠN ĐÃ PHÁ ĐẢO GAME!
                                </div>
                            )}
                        </div>
                    )}
                </>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-gray-50">
                    <div className="w-32 h-32 bg-indigo-100 rounded-full flex items-center justify-center text-6xl text-indigo-500 mb-6">
                        <i className="fas fa-gamepad"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800">Sẵn sàng thử thách?</h3>
                    <p className="text-gray-500 mt-2 max-w-sm">Chọn một màn chơi (Level) ở bên trái để bắt đầu viết code Python.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default CodeChallenge;
