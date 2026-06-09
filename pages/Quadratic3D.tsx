import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Line, Sphere, Text, Grid } from '@react-three/drei';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';

const Parabola = ({ a, b, c }: { a: number, b: number, c: number }) => {
    const points = useMemo(() => {
        const pts = [];
        for (let x = -10; x <= 10; x += 0.1) {
            const y = a * x * x + b * x + c;
            // Limit y to avoid huge lines
            if (y >= -15 && y <= 15) {
                pts.push(new THREE.Vector3(x, y, 0));
            }
        }
        return pts;
    }, [a, b, c]);

    if (points.length === 0) return null;

    return (
        <Line points={points} color="#3b82f6" lineWidth={3} />
    );
};

const Roots = ({ a, b, c }: { a: number, b: number, c: number }) => {
    const delta = b * b - 4 * a * c;
    
    if (a === 0) {
        if (b !== 0) {
            const x = -c / b;
            return (
                <group>
                    <Sphere args={[0.3, 16, 16]} position={[x, 0, 0]}>
                        <meshStandardMaterial color="#ef4444" />
                    </Sphere>
                    <Text position={[x, -0.8, 0]} fontSize={0.4} color="#ef4444">
                        x = {x.toFixed(2)}
                    </Text>
                </group>
            );
        }
        return null;
    }

    if (delta > 0) {
        const x1 = (-b + Math.sqrt(delta)) / (2 * a);
        const x2 = (-b - Math.sqrt(delta)) / (2 * a);
        return (
            <group>
                <Sphere args={[0.3, 16, 16]} position={[x1, 0, 0]}>
                    <meshStandardMaterial color="#ef4444" />
                </Sphere>
                <Text position={[x1, -0.8, 0]} fontSize={0.4} color="#ef4444">
                    x1 = {x1.toFixed(2)}
                </Text>
                <Sphere args={[0.3, 16, 16]} position={[x2, 0, 0]}>
                    <meshStandardMaterial color="#ef4444" />
                </Sphere>
                <Text position={[x2, -0.8, 0]} fontSize={0.4} color="#ef4444">
                    x2 = {x2.toFixed(2)}
                </Text>
            </group>
        );
    } else if (delta === 0) {
        const x = -b / (2 * a);
        return (
            <group>
                <Sphere args={[0.3, 16, 16]} position={[x, 0, 0]}>
                    <meshStandardMaterial color="#ef4444" />
                </Sphere>
                <Text position={[x, -0.8, 0]} fontSize={0.4} color="#ef4444">
                    x1 = x2 = {x.toFixed(2)}
                </Text>
            </group>
        );
    }
    return null;
};

const Axes = () => (
    <group>
        {/* X Axis */}
        <Line points={[[-15, 0, 0], [15, 0, 0]]} color="#94a3b8" lineWidth={2} />
        {/* Y Axis */}
        <Line points={[[0, -15, 0], [0, 15, 0]]} color="#94a3b8" lineWidth={2} />
        <Text position={[14.5, 0.5, 0]} fontSize={0.4} color="#94a3b8">X</Text>
        <Text position={[0.5, 14.5, 0]} fontSize={0.4} color="#94a3b8">Y</Text>
    </group>
);

const Quadratic3D = () => {
    const navigate = useNavigate();
    const [a, setA] = useState(1);
    const [b, setB] = useState(-3);
    const [c, setC] = useState(2);

    const delta = b * b - 4 * a * c;

    return (
        <div className="max-w-7xl mx-auto animate-fade-in-up h-[calc(100vh-100px)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 flex items-center">
                        <i className="fas fa-chart-line text-brand-600 mr-3"></i>
                        VPython 3D: Phương trình bậc hai
                    </h1>
                    <p className="text-gray-500 mt-1">Trực quan hóa đồ thị Parabol và nghiệm của phương trình ax² + bx + c = 0.</p>
                </div>
                <button 
                    onClick={() => navigate(-1)}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors font-bold"
                >
                    <i className="fas fa-arrow-left mr-2"></i> Quay lại
                </button>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
                {/* Left Panel: Controls & Code */}
                <div className="lg:col-span-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-2">
                    {/* Controls */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
                        <h3 className="font-bold text-gray-800 mb-4 text-lg">Thiết lập hệ số</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Hệ số a: {a}</label>
                                <input 
                                    type="range" min="-5" max="5" step="0.1" 
                                    value={a} 
                                    onChange={(e) => setA(parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Hệ số b: {b}</label>
                                <input 
                                    type="range" min="-10" max="10" step="0.5" 
                                    value={b} 
                                    onChange={(e) => setB(parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Hệ số c: {c}</label>
                                <input 
                                    type="range" min="-10" max="10" step="0.5" 
                                    value={c} 
                                    onChange={(e) => setC(parseFloat(e.target.value))}
                                    className="w-full"
                                />
                            </div>
                            
                            <div className="pt-4 border-t border-gray-100">
                                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                                    <p className="text-sm text-blue-800 font-bold mb-1">Phương trình:</p>
                                    <p className="text-lg text-blue-900 font-mono">
                                        {a}x² {b >= 0 ? '+' : '-'} {Math.abs(b)}x {c >= 0 ? '+' : '-'} {Math.abs(c)} = 0
                                    </p>
                                    <p className="text-sm text-blue-800 font-bold mt-2 mb-1">Delta (Δ):</p>
                                    <p className="text-lg text-blue-900 font-mono">
                                        Δ = {b}² - 4({a})({c}) = {delta.toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Code Display */}
                    <div className="bg-dark-800 p-6 rounded-2xl shadow-sm border border-dark-700 flex-1 flex flex-col">
                        <h3 className="font-bold text-white mb-4 text-lg flex items-center">
                            <i className="fab fa-python text-yellow-400 mr-2"></i> Code VPython tương ứng
                        </h3>
                        <div className="bg-dark-900 rounded-xl p-4 font-mono text-sm overflow-x-auto flex-1 border border-dark-700">
                            <div className="text-gray-400">from <span className="text-purple-400">vpython</span> import *</div>
                            <br/>
                            <div className="text-gray-500"># Thiết lập hệ số</div>
                            <div className="text-blue-300">a <span className="text-white">=</span> <span className="text-orange-300">{a}</span></div>
                            <div className="text-blue-300">b <span className="text-white">=</span> <span className="text-orange-300">{b}</span></div>
                            <div className="text-blue-300">c <span className="text-white">=</span> <span className="text-orange-300">{c}</span></div>
                            <div className="text-blue-300">delta <span className="text-white">=</span> b<span className="text-white">**</span><span className="text-orange-300">2</span> <span className="text-white">-</span> <span className="text-orange-300">4</span><span className="text-white">*</span>a<span className="text-white">*</span>c</div>
                            <br/>
                            <div className="text-gray-500"># Vẽ đồ thị Parabol</div>
                            <div className="text-blue-300">parabola <span className="text-white">=</span> curve(color=color.blue)</div>
                            <div className="text-purple-400 font-bold">for <span className="text-white font-normal">x</span> in <span className="text-yellow-200">arange</span><span className="text-white">(-10, 10, 0.1):</span></div>
                            <div className="pl-4 text-blue-300">
                                y <span className="text-white">=</span> a<span className="text-white">*</span>x<span className="text-white">**</span><span className="text-orange-300">2</span> <span className="text-white">+</span> b<span className="text-white">*</span>x <span className="text-white">+</span> c<br/>
                                parabola.append(vector(x, y, <span className="text-orange-300">0</span>))
                            </div>
                            <br/>

                            <div className="text-gray-500"># Tìm và hiển thị nghiệm</div>
                            
                            {a === 0 ? (
                                <div className="text-gray-400"># a = 0, phương trình bậc nhất</div>
                            ) : (
                                <>
                                    <div className={`${delta > 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">if</span> delta <span className="text-white">&gt;</span> <span className="text-orange-300">0</span>:
                                    </div>
                                    <div className={`pl-4 ${delta > 0 ? 'bg-green-500/20 border-l-2 border-green-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># 2 nghiệm phân biệt</span><br/>
                                        x1 <span className="text-white">=</span> (-b + sqrt(delta)) / (2*a)<br/>
                                        x2 <span className="text-white">=</span> (-b - sqrt(delta)) / (2*a)<br/>
                                        sphere(pos=vector(x1, <span className="text-orange-300">0</span>, <span className="text-orange-300">0</span>), color=color.red, radius=<span className="text-orange-300">0.3</span>)<br/>
                                        sphere(pos=vector(x2, <span className="text-orange-300">0</span>, <span className="text-orange-300">0</span>), color=color.red, radius=<span className="text-orange-300">0.3</span>)
                                    </div>
                                    
                                    <div className={`${delta === 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">elif</span> delta <span className="text-white">==</span> <span className="text-orange-300">0</span>:
                                    </div>
                                    <div className={`pl-4 ${delta === 0 ? 'bg-green-500/20 border-l-2 border-green-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Nghiệm kép</span><br/>
                                        x <span className="text-white">=</span> -b / (2*a)<br/>
                                        sphere(pos=vector(x, <span className="text-orange-300">0</span>, <span className="text-orange-300">0</span>), color=color.red, radius=<span className="text-orange-300">0.3</span>)
                                    </div>
                                    
                                    <div className={`${delta < 0 ? 'bg-white/10 rounded px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-purple-400 font-bold">else</span>:
                                    </div>
                                    <div className={`pl-4 ${delta < 0 ? 'bg-red-500/20 border-l-2 border-red-500 rounded-r px-1 -mx-1 py-0.5' : ''}`}>
                                        <span className="text-gray-500"># Vô nghiệm</span><br/>
                                        <span className="text-yellow-200">print</span>(<span className="text-green-300">"Vô nghiệm"</span>)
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
                    
                    <Canvas camera={{ position: [0, 0, 15], fov: 50 }}>
                        <ambientLight intensity={0.5} />
                        <directionalLight position={[10, 10, 5]} intensity={1} />
                        
                        <Axes />
                        <Parabola a={a} b={b} c={c} />
                        <Roots a={a} b={b} c={c} />
                        
                        <OrbitControls enablePan={true} />
                        <Grid args={[30, 30]} position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]} cellColor="#333" sectionColor="#444" fadeDistance={30} />
                    </Canvas>
                </div>
            </div>
        </div>
    );
};

export default Quadratic3D;
