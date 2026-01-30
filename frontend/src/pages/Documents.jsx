import React, { useState } from 'react';
import { Upload, File } from 'lucide-react';

const Documents = () => {
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.file) {
                setFiles(prev => [...prev, data.file]);
            }
        } catch (err) {
            console.error(err);
            alert('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-gray-900">Document Station</h2>
                <p className="text-gray-500 mt-2">Upload lecture notes, PDFs, or research papers.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Upload Card */}
                <div className="md:col-span-1 border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center p-8 transition-colors hover:border-blue-400 hover:bg-blue-50 cursor-pointer relative">
                    <input
                        type="file"
                        onChange={handleFileUpload}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        accept=".pdf,.txt,.md"
                    />
                    <div className="p-4 bg-blue-100 text-blue-600 rounded-full mb-4">
                        <Upload size={32} />
                    </div>
                    <p className="font-semibold text-gray-700">Click to Upload</p>
                    <p className="text-sm text-gray-400 mt-1">PDF, TXT support</p>
                    {uploading && <p className="text-blue-600 mt-2 text-sm animate-pulse">Processing...</p>}
                </div>

                {/* File List */}
                <div className="md:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold mb-4">Library</h3>
                    {files.length === 0 ? (
                        <div className="text-center py-10 text-gray-400">
                            No documents uploaded yet.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {files.map((file, idx) => (
                                <div key={idx} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg border border-transparent hover:border-gray-200 transition-all">
                                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                                        <File size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-gray-800">{file.originalname}</p>
                                        <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(1)} KB</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Documents;
