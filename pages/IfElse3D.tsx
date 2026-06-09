import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Sphere, Text, Cylinder, Cone } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';

// --- 3D Components: Âm / Dương ---
const SignSim = ({ simState, inputValue, onFinish }: { simState: string, inputValue: number, onFinish: () => void }) => {
    const ballRef = useRef<THREE.Mesh>(null);

    useEffect(() => {
        if (simState === 'idle') {
            if (ballRef.current) ballRef.current.position.set(0, 0.5, 0);
        }
    }, [simState]);

    useFrame((state, delta) => {
        if (simState !== 'running' || !ballRef.current) return;
        const targetX = inputValue > 0 ? 5 : (inputValue < 0 ? -5 : 0);
        const diff = targetX - ballRef.current.position.x;
        
        if (Math.abs(diff) > 0.1) {
            ballRef.current.position.x += Math.sign(diff) * 4 * delta;
        } else {
            onFinish();
        }
    });

    return (
        <group>
            {/* Trục tọa độ */}
            <Box position={[0, 0, 0]} args={[12, 0.05, 0.05]}><meshStandardMaterial color="#94a3b8" /></Box>
            <Box position={[0, 0, 0]} args={[0.05, 1, 0.05]}><meshStandardMaterial color="#94a3b8" /></Box>
            
            <Text position={[5.5, -0.5, 0]} fontSize={0.5} color="#22c55e">Dương (+)</Text>
            <Text position={[-5.5, -0.5, 0]} fontSize={0.5} color="#ef4444">Âm (-)</Text>
            <Text position={[0, -0.5, 0]} fontSize={0.5} color="#ffffff">0</Text>

            <Sphere ref={ballRef} args={[0.5, 32, 32]} position={[0, 0.5, 0]}>
                <meshStandardMaterial color="#3b82f6" />
            </Sphere>
        </group>
    );
};

// --- 3D Components: Chẵn / Lẻ ---
const EvenOddSim = ({ simState, inputValue, onFinish }: { simState: string, inputValue: number, onFinish: () => void }) => {
    const isEven = inputValue % 2 === 0;
    const boxRef = useRef<THREE.Mesh>(null);
    const [color, setColor] = useState('#e2e8f0');

    useEffect(() => {
        if (simState === 'idle') {
            setColor('#e2e8f0');
            if (boxRef.current) boxRef.current.rotation.set(0, 0, 0);
        } else if (simState === 'running') {
            setColor(isEven ? '#22c55e' : '#ef4444');
        }
    }, [simState, isEven]);

    useFrame((state, delta) => {
        if (simState !== 'running' || !boxRef.current) return;
        if (isEven) {
            boxRef.current.rotation.y += delta * 2;
            boxRef.current.rotation.x += delta * 1;
        }
    });

    useEffect(() => {
        if (simState === 'running') {
            const t = setTimeout(onFinish, 2000); // Tự hoàn thành sau 2s
            return () => clearTimeout(t);
        }
    }, [simState, onFinish]);

    return (
        <group>
            <Box ref={boxRef} args={[2, 2, 2]} position={[0, 1, 0]}>
                <meshStandardMaterial color={color} />
            </Box>
            {simState !== 'idle' && (
                <Text position={[0, 3.5, 0]} fontSize={0.8} color={color}>
                    {isEven ? 'SỐ CHẴN' : 'SỐ LẺ'}
                </Text>
            )}
            <gridHelper args={[10, 10, '#333', '#222']} position={[0, 0, 0]} />
        </group>
    );
};

// --- 3D Components: Điểm số ---
const ScoreSim = ({ simState, inputValue, onFinish }: { simState: string, inputValue: number, onFinish: () => void }) => {
    const isHigh = inputValue >= 8;
    const yTarget = Math.max(0, inputValue); // Phóng cao theo điểm
    const rocketRef = useRef<THREE.Group>(null);
    const [color, setColor] = useState('#94a3b8');

    useEffect(() => {
        if (simState === 'idle') {
            setColor('#94a3b8');
            if (rocketRef.current) rocketRef.current.position.y = 0;
        } else if (simState === 'running') {
            setColor(isHigh ? '#eab308' : '#3b82f6'); 
        }
    }, [simState, isHigh]);

    useFrame((state, delta) => {
        if (simState !== 'running' || !rocketRef.current) return;
        if (rocketRef.current.position.y < yTarget) {
            rocketRef.current.position.y += delta * 4 * (inputValue / 5); // Phóng nhanh hơn nếu điểm cao
        } else {
            onFinish();
        }
    });

    const isFlying = simState === 'running' && rocketRef.current && rocketRef.current.position.y < yTarget;

    return (
        <group>
            {/* Bệ phóng */}
            <Box args={[4, 0.5, 4]} position={[0, -0.25, 0]}>
                <meshStandardMaterial color="#475569" />
            </Box>

            {/* Tên lửa */}
            <group ref={rocketRef} position={[0, 0, 0]}>
                <Cylinder args={[0.5, 0.5, 2]} position={[0, 1, 0]}>
                    <meshStandardMaterial color={color} />
                </Cylinder>
                <Cone args={[0.6, 1]} position={[0, 2.5, 0]}>
                    <meshStandardMaterial color="#ef4444" />
                </Cone>
                {/* Lửa tên lửa */}
                {isFlying && (
                    <Cone args={[0.4, 1.5]} position={[0, -0.75, 0]} rotation={[Math.PI, 0, 0]}>
                        <meshStandardMaterial color="#f97316" transparent opacity={0.8} />
                    </Cone>
                )}
            </group>

            {simState !== 'idle' && (
               <Text position={[0, yTarget + 4, 0]} fontSize={0.6} color={isHigh ? "#eab308" : "#3b82f6"}>
                   {isHigh ? "XUẤT SẮC!" : "CỐ GẮNG NỮA NHÉ"}
               </Text>
            )}
        </group>
    );
};

// --- Main Page Component ---
type SimMode = 'sign' | 'even_odd' | 'score';

const IfElse3D = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState<SimMode>('sign');
    const [simState, setSimState] = useState<'idle' | 'running' | 'finished'>('idle');

    // States for different modes
    const [signInput, setSignInput] = useState<number>(0);
    const [evenOddInput, setEvenOddInput] = useState<number>(2);
    const [scoreInput, setScoreInput] = useState<number>(8);

    const handleRun = () => setSimState('running');
    const handleReset = () => setSimState('idle');
    const handleFinish = () => setSimState('finished');

    const handleModeChange = (newMode: SimMode) => {
        setMode(newMode);
        setSimState('idle');
    };

    return (
        <div className="max-w-7xl mx-auto animate-fade-in-up h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 flex items-center">
                        <i className="fas fa-cube text-brand-600 mr-3"></i>
                        VPython 3D: Quy đổi Logic thành Không gian
                    </h1>
                    <p className="text-gray-500 mt-1">Trực quan hóa luồng thực thi của cấu trúc rẽ nhánh thành các mô phỏng vật lý tương tác.</p>
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors font-bold"
                >
                    <i className="fas fa-arrow-left mr-2"></i> Quay lại
                </button>
            </div>

            <div className="mb-4">
                <select 
                    value={mode} 
                    onChange={(e) => handleModeChange(e.target.value as SimMode)}
                    className="p-3 bg-white border border-gray-200 rounded-xl font-bold text-gray-800 shadow-sm outline-none focus:ring-2 focus:ring-brand-500"
                >
                    <option value="sign">1. Kiểm tra Âm/Dương: Tọa độ Không gian</option>
                    <option value="even_odd">2. Kiểm tra Chẵn/Lẻ: Biến đổi Trạng thái Vật thể</option>
                    <option value="score">3. Bài toán Phân loại: Tên lửa và Học lực</option>
                </select>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                {/* Left Panel: Controls & Code */}
                <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
                    {/* Controls */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4 text-lg">Khởi tạo tham số</h3>
                        
                        <div className="space-y-4">
                            {mode === 'sign' && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Nhập số n:</label>
                                    <input 
                                        type="number" 
                                        value={signInput}
                                        onChange={(e) => setSignInput(Number(e.target.value))}
                                        disabled={simState !== 'idle'}
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none disabled:bg-gray-100"
                                    />
                                    <p className="text-xs text-gray-500 mt-2">Dương bay sang phải, Âm bay sang trái.</p>
                                </div>
                            )}

                            {mode === 'even_odd' && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Nhập số nguyên n:</label>
                                    <input 
                                        type="number" 
                                        value={evenOddInput}
                                        onChange={(e) => setEvenOddInput(Math.round(Number(e.target.value)))}
                                        disabled={simState !== 'idle'}
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none disabled:bg-gray-100"
                                    />
                                    <p className="text-xs text-gray-500 mt-2">Chẵn: Xanh + Quay tròn. Lẻ: Đỏ + Đứng yên.</p>
                                </div>
                            )}

                            {mode === 'score' && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Nhập điểm (0 - 10):</label>
                                    <input 
                                        type="number" 
                                        min="0" max="10" step="0.5"
                                        value={scoreInput}
                                        onChange={(e) => setScoreInput(Math.min(10, Math.max(0, Number(e.target.value))))}
                                        disabled={simState !== 'idle'}
                                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none disabled:bg-gray-100"
                                    />
                                    <p className="text-xs text-gray-500 mt-2">{'>='} 8 (Giỏi): Tên lửa chuyển vàng sáng và bay cực cao.</p>
                                </div>
                            )}

                            <div className="pt-4 border-t border-gray-100">
                                {simState === 'idle' || simState === 'finished' ? (
                                    <button onClick={simState === 'finished' ? handleReset : handleRun} className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-colors shadow-md flex items-center justify-center">
                                        {simState === 'finished' ? <><i className="fas fa-redo mr-2"></i> Đặt lại</> : <><i className="fas fa-play mr-2"></i> Chạy mô phỏng VPython</>}
                                    </button>
                                ) : (
                                    <button disabled className="w-full py-3 bg-gray-400 text-white rounded-xl font-bold flex items-center justify-center cursor-not-allowed">
                                        <i className="fas fa-spinner fa-spin mr-2"></i> Đang mô phỏng...
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Code Display */}
                    <div className="bg-dark-800 p-6 rounded-2xl shadow-sm border border-dark-700 flex-1 flex flex-col">
                        <h3 className="font-bold text-white mb-4 text-lg flex items-center">
                            <i className="fab fa-python text-yellow-400 mr-2"></i> Code VPython tương ứng
                        </h3>
                        <div className="bg-dark-900 rounded-xl p-4 font-mono text-sm overflow-x-auto flex-1 border border-dark-700 space-y-1">
                            
                            {mode === 'sign' && (
                                <>
                                    <div className="text-gray-400">from <span className="text-purple-400">vpython</span> import *</div>
                                    <br/>
                                    <div className="text-blue-300">n <span className="text-white">=</span> <span className="text-orange-300">{signInput}</span></div>
                                    <div className="text-blue-300">ball <span className="text-white">=</span> sphere(pos=vector(<span className="text-orange-300">0</span>, <span className="text-orange-300">0</span>, <span className="text-orange-300">0</span>))</div>
                                    <br/>
                                    <div className={`${simState !== 'idle' && signInput > 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">if</span> n <span className="text-white">&gt;</span> <span className="text-orange-300">0</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && signInput > 0 ? 'bg-green-500/20 border-l-2 border-green-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Dịch chuyển sang P_HẢI (Tọa độ dương)</span><br/>
                                        ball.pos.x <span className="text-white">=</span> <span className="text-orange-300">5</span>
                                    </div>
                                    <div className={`${simState !== 'idle' && signInput < 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">elif</span> n <span className="text-white">&lt;</span> <span className="text-orange-300">0</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && signInput < 0 ? 'bg-red-500/20 border-l-2 border-red-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Dịch chuyển sang TRÁI (Tọa độ âm)</span><br/>
                                        ball.pos.x <span className="text-white">=</span> <span className="text-orange-300">-5</span>
                                    </div>
                                    <div className={`${simState !== 'idle' && signInput === 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">else</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && signInput === 0 ? 'bg-gray-500/20 border-l-2 border-gray-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Nằm yên tại gốc tọa độ</span><br/>
                                        ball.pos.x <span className="text-white">=</span> <span className="text-orange-300">0</span>
                                    </div>
                                </>
                            )}

                            {mode === 'even_odd' && (
                                <>
                                    <div className="text-gray-400">from <span className="text-purple-400">vpython</span> import *</div>
                                    <br/>
                                    <div className="text-blue-300">n <span className="text-white">=</span> <span className="text-orange-300">{evenOddInput}</span></div>
                                    <div className="text-blue-300">my_box <span className="text-white">=</span> box()</div>
                                    <br/>
                                    <div className={`${simState !== 'idle' && evenOddInput % 2 === 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">if</span> n <span className="text-white">%</span> <span className="text-orange-300">2</span> <span className="text-white">==</span> <span className="text-orange-300">0</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && evenOddInput % 2 === 0 ? 'bg-green-500/20 border-l-2 border-green-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Màu xanh và quay tròn</span><br/>
                                        my_box.color <span className="text-white">=</span> color.green<br/>
                                        my_box.rotate(angle=<span className="text-orange-300">0.05</span>, axis=vector(<span className="text-orange-300">0</span>,<span className="text-orange-300">1</span>,<span className="text-orange-300">0</span>))
                                    </div>
                                    <div className={`${simState !== 'idle' && evenOddInput % 2 !== 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">else</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && evenOddInput % 2 !== 0 ? 'bg-red-500/20 border-l-2 border-red-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Màu đỏ và đứng yên</span><br/>
                                        my_box.color <span className="text-white">=</span> color.red
                                    </div>
                                </>
                            )}

                            {mode === 'score' && (
                                <>
                                    <div className="text-gray-400">from <span className="text-purple-400">vpython</span> import *</div>
                                    <br/>
                                    <div className="text-blue-300">score <span className="text-white">=</span> <span className="text-orange-300">{scoreInput}</span></div>
                                    <div className="text-blue-300">rocket <span className="text-white">=</span> cylinder()</div>
                                    <br/>
                                    <div className={`${simState !== 'idle' && scoreInput >= 8 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">if</span> score <span className="text-white">&gt;=</span> <span className="text-orange-300">8</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && scoreInput >= 8 ? 'bg-green-500/20 border-l-2 border-green-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Đổi màu sặc sỡ và phóng cao vút</span><br/>
                                        rocket.color <span className="text-white">=</span> color.yellow<br/>
                                        rocket.pos.y <span className="text-white">=</span> score <span className="text-white">*</span> <span className="text-orange-300">2</span>
                                    </div>
                                    <div className={`${simState !== 'idle' && scoreInput < 8 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">else</span>:
                                    </div>
                                    <div className={`pl-4 ${simState !== 'idle' && scoreInput < 8 ? 'bg-blue-500/20 border-l-2 border-blue-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Màu bình thường, phóng thấp</span><br/>
                                        rocket.color <span className="text-white">=</span> color.blue<br/>
                                        rocket.pos.y <span className="text-white">=</span> score
                                    </div>
                                </>
                            )}

                        </div>
                    </div>
                </div>

                {/* Right Panel: 3D Canvas */}
                <div className="lg:col-span-2 bg-gray-900 rounded-2xl shadow-inner overflow-hidden relative border-4 border-gray-800">
                    <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-md text-white px-4 py-2 rounded-lg text-sm font-bold border border-white/10">
                        <i className="fas fa-mouse mr-2"></i> Kéo chuột để xoay góc nhìn | Cuộn để thu phóng
                    </div>
                    
                    <Canvas camera={{ position: [0, 5, 15], fov: 50 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
                        <pointLight position={[-10, 10, -10]} intensity={0.5} />
                        
                        {mode === 'sign' && <SignSim simState={simState} inputValue={signInput} onFinish={handleFinish} />}
                        {mode === 'even_odd' && <EvenOddSim simState={simState} inputValue={evenOddInput} onFinish={handleFinish} />}
                        {mode === 'score' && <ScoreSim simState={simState} inputValue={scoreInput} onFinish={handleFinish} />}
                        
                        <OrbitControls enablePan={true} maxPolarAngle={Math.PI / 2 + 0.1} minDistance={5} maxDistance={30} />
                    </Canvas>
                </div>
            </div>
        </div>
    );
};

export default IfElse3D;
