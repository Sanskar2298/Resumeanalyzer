"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Brain, ArrowLeft, Loader2, AlertCircle, FileText, Sparkles } from 'lucide-react';
import Navbar from '../../components/Navbar';
import api from '../../lib/api';
import { Resume } from '../../types';

export default function MatchPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingResumes, setFetchingResumes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchResumes = async () => {
      try {
        const response = await api.get<Resume[]>('/resumes');
        setResumes(response.data);
        if (response.data.length > 0) {
          setSelectedResumeId(response.data[0]._id);
        }
      } catch (err) {
        console.error('Error fetching resumes for match selection:', err);
        setError('Failed to load resumes list.');
      } finally {
        setFetchingResumes(false);
      }
    };

    fetchResumes();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResumeId || !jobDescription.trim()) {
      setError('Please select a resume and paste a job description.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await api.post('/matches/compare', {
        resumeId: selectedResumeId,
        jobDescription: jobDescription.trim()
      });
      
      const newReportId = response.data.report._id;
      router.push(`/reports/${newReportId}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Comparison failed. Verify both backend and ML service are running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow max-w-4xl mx-auto w-full px-4 py-8">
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
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2.5 bg-indigo-900/30 text-indigo-400 border border-indigo-805 rounded-lg">
              <Brain className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent font-sans">
                Job Match Engine
              </h1>
              <p className="text-slate-400 text-xs mt-0.5">
                Run semantic matching and keyword extraction using the AI SentenceTransformer model.
              </p>
            </div>
          </div>

          {error && (
            <div className="bg-red-950/40 border border-red-900/60 p-3.5 rounded-lg flex items-start space-x-2 mb-6">
              <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
              <span className="text-sm text-red-300 font-medium leading-tight">{error}</span>
            </div>
          )}

          {fetchingResumes ? (
            <div className="py-12 flex items-center justify-center space-x-2 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
              <span className="text-sm font-semibold">Fetching resumes database...</span>
            </div>
          ) : resumes.length === 0 ? (
            <div className="text-center py-12 bg-slate-950 border border-slate-850 rounded-xl">
              <FileText className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm font-semibold">No resumes found in database</p>
              <p className="text-slate-505 text-xs mt-1">Please upload at least one PDF resume to activate the matcher.</p>
              <button
                onClick={() => router.push('/upload')}
                className="mt-4 inline-flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-md transition-all cursor-pointer"
              >
                <span>Upload PDF</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="resume" className="block text-sm font-bold text-slate-300 mb-2">
                  Select Target Resume
                </label>
                <select
                  id="resume"
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                  className="block w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-205 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-bold cursor-pointer"
                  disabled={loading}
                >
                  {resumes.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.fileName} ({new Date(r.createdAt).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="jobDescription" className="block text-sm font-bold text-slate-300 mb-2">
                  Job Description / Role Requirements
                </label>
                <textarea
                  id="jobDescription"
                  rows={8}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the target job description details, qualifications, and role specifics here..."
                  className="block w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all text-sm font-medium leading-relaxed"
                  disabled={loading}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !jobDescription.trim()}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group font-sans"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    Running AI Semantic Matcher (may take a moment)...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2 text-indigo-300" />
                    Compare & Generate Report
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
