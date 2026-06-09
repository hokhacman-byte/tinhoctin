import React, { useState, useEffect } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useApp } from '../context/AppContext';
import { Role } from '../types';

interface AttendanceRecord {
    id: string;
    studentId: string;
    studentName: string;
    timestamp: string;
    status: 'PRESENT' | 'LATE';
}

const Attendance = () => {
    const { currentUser } = useApp();
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [isScanning, setIsScanning] = useState(false);
    const [lastScanned, setLastScanned] = useState<string | null>(null);
    const [message, setMessage] = useState<{text: string, type: 'success' | 'error'} | null>(null);

    // Mock student database
    const mockStudents: Record<string, string> = {
        'HS001': 'Nguyễn Văn A',
        'HS002': 'Trần Thị B',
        'HS003': 'Lê Hoàng C',
        'HS004': 'Phạm D',
    };

    const handleScan = (result: any) => {
        if (result && result.length > 0) {
            const scannedText = result[0].rawValue;
            
            if (scannedText === lastScanned) return; // Prevent duplicate rapid scans
            
            setLastScanned(scannedText);
            
            // Assume QR code contains student ID
            const studentName = mockStudents[scannedText];
            
            if (studentName) {
                const isDuplicate = records.some(r => r.studentId === scannedText);
                if (isDuplicate) {
                    setMessage({ text: `Học sinh ${studentName} đã được điểm danh trước đó!`, type: 'error' });
                } else {
                    const newRecord: AttendanceRecord = {
                        id: Date.now().toString(),
                        studentId: scannedText,
                        studentName: studentName,
                        timestamp: new Date().toISOString(),
                        status: new Date().getHours() >= 8 ? 'LATE' : 'PRESENT' // Late if after 8 AM
                    };
                    setRecords(prev => [newRecord, ...prev]);
                    setMessage({ text: `Điểm danh thành công: ${studentName}`, type: 'success' });
                }
            } else {
                setMessage({ text: `Mã QR không hợp lệ hoặc không tìm thấy học sinh: ${scannedText}`, type: 'error' });
            }

            // Clear message after 3 seconds
            setTimeout(() => {
                setMessage(null);
                setLastScanned(null);
            }, 3000);
        }
    };

    const isTeacherOrAdmin = currentUser?.role === Role.TEACHER || currentUser?.role === Role.ADMIN;

    if (!isTeacherOrAdmin) {
        return (
            <div className="p-6 text-center">
                <h2 className="text-2xl font-bold text-red-600">Không có quyền truy cập</h2>
                <p className="text-gray-600 mt-2">Chỉ giáo viên và quản trị viên mới có thể sử dụng chức năng điểm danh.</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-6xl mx-auto animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 flex items-center">
                        <i className="fas fa-camera text-brand-600 mr-3"></i>
                        Điểm danh bằng Camera
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Quét mã QR thẻ học sinh để điểm danh tự động</p>
                </div>
                <button 
                    onClick={() => setIsScanning(!isScanning)}
                    className={`px-4 py-2 rounded-lg font-bold text-white transition-colors flex items-center ${isScanning ? 'bg-red-500 hover:bg-red-600' : 'bg-brand-600 hover:bg-brand-700'}`}
                >
                    <i className={`fas ${isScanning ? 'fa-stop' : 'fa-qrcode'} mr-2`}></i>
                    {isScanning ? 'Dừng quét' : 'Bắt đầu quét'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Camera Section */}
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
                        <div className="p-4 border-b border-gray-100 bg-gray-50">
                            <h3 className="font-bold text-gray-800">Camera Scanner</h3>
                        </div>
                        <div className="p-4 flex-1 flex flex-col items-center justify-center bg-gray-900 relative min-h-[300px]">
                            {isScanning ? (
                                <div className="w-full h-full max-w-sm rounded-lg overflow-hidden">
                                    <Scanner 
                                        onScan={handleScan}
                                        formats={['qr_code']}
                                    />
                                    {/* Scanner Overlay */}
                                    <div className="absolute inset-0 pointer-events-none border-[40px] border-black/50 z-10">
                                        <div className="w-full h-full border-2 border-brand-500 relative">
                                            <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-brand-500 -mt-1 -ml-1"></div>
                                            <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-brand-500 -mt-1 -mr-1"></div>
                                            <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-brand-500 -mb-1 -ml-1"></div>
                                            <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-brand-500 -mb-1 -mr-1"></div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500">
                                    <i className="fas fa-camera text-4xl mb-3 opacity-50"></i>
                                    <p>Nhấn "Bắt đầu quét" để mở camera</p>
                                </div>
                            )}
                        </div>
                        {message && (
                            <div className={`p-3 text-sm font-bold text-center ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {message.type === 'success' ? <i className="fas fa-check-circle mr-2"></i> : <i className="fas fa-exclamation-circle mr-2"></i>}
                                {message.text}
                            </div>
                        )}
                    </div>
                </div>

                {/* Records Section */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden h-full flex flex-col">
                        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="font-bold text-gray-800">Danh sách điểm danh ({records.length})</h3>
                            <button 
                                onClick={() => {
                                    if(window.confirm('Bạn có chắc muốn xóa toàn bộ danh sách điểm danh hiện tại?')) {
                                        setRecords([]);
                                    }
                                }}
                                disabled={records.length === 0}
                                className="text-xs text-red-600 hover:text-red-700 disabled:opacity-50 font-bold"
                            >
                                Xóa danh sách
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto p-0">
                            {records.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 py-12">
                                    <i className="fas fa-clipboard-list text-4xl mb-3 opacity-30"></i>
                                    <p>Chưa có học sinh nào được điểm danh</p>
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500">
                                            <th className="p-3 font-bold">Thời gian</th>
                                            <th className="p-3 font-bold">Mã HS</th>
                                            <th className="p-3 font-bold">Họ và tên</th>
                                            <th className="p-3 font-bold">Trạng thái</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {records.map((record) => (
                                            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                                                <td className="p-3 text-sm text-gray-600">
                                                    {new Date(record.timestamp).toLocaleTimeString()}
                                                </td>
                                                <td className="p-3 text-sm font-mono text-gray-800">
                                                    {record.studentId}
                                                </td>
                                                <td className="p-3 text-sm font-bold text-gray-800">
                                                    {record.studentName}
                                                </td>
                                                <td className="p-3">
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                                        record.status === 'PRESENT' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                        {record.status === 'PRESENT' ? 'Có mặt' : 'Đi trễ'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="mt-6 bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-800">
                <h4 className="font-bold mb-1"><i className="fas fa-info-circle mr-2"></i>Hướng dẫn thử nghiệm</h4>
                <p>Để thử nghiệm tính năng này, bạn có thể tạo mã QR chứa nội dung là một trong các mã học sinh sau: <strong>HS001, HS002, HS003, HS004</strong> và dùng camera quét.</p>
            </div>
        </div>
    );
};

export default Attendance;
