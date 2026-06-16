"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import Navbar from '../../components/Navbar';
import api from '../../lib/api';

export default function UploadPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (!token || !user) {
      router.push('/login');
      return;
    }
    try {
      const parsedUser = JSON.parse(user);
      if (parsedUser.role !== 'jobseeker') {
        router.push('/dashboard');
      }
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    setError(null);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (selectedFile.type !== "application/pdf") {
        setError("Only PDF resumes are supported.");
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File size cannot exceed 10MB.");
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    setError(null);
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type !== "application/pdf") {
        setError("Only PDF resumes are supported.");
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File size cannot exceed 10MB.");
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setError(null);
    setLoading(true);

    const formData = new FormData();
    formData.append('resume', file);

    try {
      await api.post('/resumes/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setSuccess("Resume uploaded and parsed successfully!");
      setFile(null);
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload and parse resume. Make sure your ML service is online.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow max-w-2xl mx-auto w-full px-4 py-12 flex flex-col justify-center">
        <div className="mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-8 shadow-xl">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Upload PDF Resume
            </h1>
            <p className="text-slate-400 text-xs mt-1.5">
              We will extract text from your PDF, index it inside MongoDB, and run automated skills parsing.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-950/40 border border-red-900/60 p-3.5 rounded-lg flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <span className="text-sm text-red-300 font-medium leading-tight">{error}</span>
              </div>
            )}

            {success && (
              <div className="bg-emerald-950/40 border border-emerald-900/60 p-3.5 rounded-lg flex items-start space-x-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="text-sm text-emerald-300 font-medium leading-tight">{success}</span>
              </div>
            )}

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all flex flex-col items-center justify-center min-h-[220px] relative ${
                dragActive
                  ? 'border-indigo-500 bg-indigo-950/20'
                  : 'border-slate-800 bg-slate-950 hover:bg-slate-900/50'
              }`}
            >
              <input
                type="file"
                id="file-upload"
                multiple={false}
                onChange={handleChange}
                accept="application/pdf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={loading}
              />
              
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-indigo-400 mb-4 shadow-inner">
                <Upload className="h-6 w-6" />
              </div>
              
              {file ? (
                <div className="w-full max-w-xs">
                  <div className="flex items-center space-x-2 justify-center bg-slate-900/80 border border-slate-850 px-3 py-2 rounded-lg">
                    <FileText className="h-5 w-5 text-indigo-400 shrink-0" />
                    <span className="text-sm font-bold text-slate-200 truncate">{file.name}</span>
                  </div>
                  <p className="text-[10px] text-slate-550 mt-2 font-semibold uppercase">
                    {(file.size / 1024).toFixed(0)} KB
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm font-bold text-slate-200">
                    Drag and drop your resume here
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    or click to search files
                  </p>
                  <p className="text-[10px] text-slate-600 mt-4 uppercase font-semibold">
                    Supported Format: PDF (max 10MB)
                  </p>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={!file || loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer font-sans"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Extracting Resume Content...
                </>
              ) : (
                'Upload and Analyze Resume'
              )}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
