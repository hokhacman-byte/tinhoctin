import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const FloatingAccessibility = () => {
    const { a11ySettings, updateA11ySettings } = useApp();
    const [isOpen, setIsOpen] = useState(false);

    const toggle = () => setIsOpen(!isOpen);

    // Text to Speech logic
    useEffect(() => {
        if (!a11ySettings.textToSpeech) {
            window.speechSynthesis.cancel();
            return;
        }

        const handleMouseUp = () => {
            const selectedText = window.getSelection()?.toString();
            if (selectedText && selectedText.trim().length > 0) {
                window.speechSynthesis.cancel(); // Stop current speech
                const utterance = new SpeechSynthesisUtterance(selectedText);
                utterance.lang = 'vi-VN'; // Vietnamese voice
                
                // Try to find a specific Vietnamese voice explicitly for better compatibility
                const voices = window.speechSynthesis.getVoices();
                const viVoice = voices.find(voice => voice.lang.includes('vi') || voice.lang.includes('VI'));
                if (viVoice) {
                    utterance.voice = viVoice;
                }

                window.speechSynthesis.speak(utterance);
            }
        };

        // Load voices initially to ensure they are available
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };

        document.addEventListener('mouseup', handleMouseUp);
        
        return () => {
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, [a11ySettings.textToSpeech]);

    const ToggleBtn = ({ label, icon, isOn, onToggle, description }: { label: string, icon: string, isOn: boolean, onToggle: () => void, description?: string }) => (
        <div className="mb-2">
            <button 
                onClick={onToggle}
                className={`flex items-center justify-between w-full px-4 py-3 rounded-xl transition-all ${
                    isOn 
                    ? 'bg-violet-600 text-white shadow-md' 
                    : 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-dark-600'
                }`}
            >
                <div className="flex items-center">
                    <i className={`fas ${icon} w-6 text-center mr-2 ${isOn ? 'text-white' : 'text-violet-500'}`}></i>
                    <span className="font-semibold text-sm">{label}</span>
                </div>
                <div className={`w-10 h-5 rounded-full relative transition-colors ${isOn ? 'bg-violet-400' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all ${isOn ? 'left-5.5 right-0.5' : 'left-0.5'}`} style={{ transform: isOn ? 'translateX(18px)' : 'translateX(0)' }}></div>
                </div>
            </button>
            {description && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-4">{description}</p>
            )}
        </div>
    );

    return (
        <div className="fixed top-24 right-4 md:bottom-6 md:top-auto md:right-6 z-[60]">
            {/* Toggle Button */}
            <button 
                onClick={toggle}
                className="w-14 h-14 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full shadow-2xl flex items-center justify-center text-white text-2xl hover:scale-110 active:scale-95 transition-all outline-none focus:ring-4 focus:ring-blue-300"
                title="Accessibility Menu (Hỗ trợ học sinh hòa nhập)"
            >
                <i className="fas fa-universal-access"></i>
            </button>

            {/* Menu Panel */}
            {isOpen && (
                <div className="absolute top-16 right-0 md:bottom-16 md:top-auto md:right-0 mb-4 w-72 bg-white dark:bg-dark-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-dark-700 p-5 animate-fade-in-up origin-bottom-right">
                    <div className="flex items-center space-x-3 mb-4 border-b border-gray-100 dark:border-dark-700 pb-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                            <i className="fas fa-wheelchair text-xl"></i>
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-800 dark:text-white">Giáo dục Hòa nhập</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Tùy chỉnh hỗ trợ học tập</p>
                        </div>
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto custom-scrollbar">
                        <ToggleBtn 
                            label="Chữ lớn (Large Text)" 
                            icon="fa-text-height" 
                            isOn={a11ySettings.largeText} 
                            onToggle={() => updateA11ySettings({ largeText: !a11ySettings.largeText })} 
                        />
                        <ToggleBtn 
                            label="Tương phản cao" 
                            icon="fa-adjust" 
                            isOn={a11ySettings.highContrast} 
                            onToggle={() => updateA11ySettings({ highContrast: !a11ySettings.highContrast })} 
                        />
                        <ToggleBtn 
                            label="Font dễ đọc (Dyslexia)" 
                            icon="fa-font" 
                            isOn={a11ySettings.dyslexiaFont} 
                            onToggle={() => updateA11ySettings({ dyslexiaFont: !a11ySettings.dyslexiaFont })} 
                        />
                        <ToggleBtn 
                            label="Đọc văn bản (TTS)" 
                            icon="fa-volume-up" 
                            isOn={a11ySettings.textToSpeech} 
                            onToggle={() => updateA11ySettings({ textToSpeech: !a11ySettings.textToSpeech })}
                            description="(Bôi đen đoạn văn bản để nghe đọc)"
                        />
                        <ToggleBtn 
                            label="Giãn tiến độ bài tập" 
                            icon="fa-hourglass-half" 
                            isOn={a11ySettings.relaxedPacing} 
                            onToggle={() => updateA11ySettings({ relaxedPacing: !a11ySettings.relaxedPacing })} 
                        />
                    </div>
                    
                    <button 
                        onClick={toggle}
                        className="w-full mt-4 py-2 text-sm text-center text-gray-500 hover:text-gray-800 dark:hover:text-white font-medium transition-colors"
                    >
                        Đóng cài đặt
                    </button>
                </div>
            )}
        </div>
    );
};

export default FloatingAccessibility;
