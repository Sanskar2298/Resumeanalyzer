"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  FileText, BarChart2, Plus, Brain, TrendingUp, 
  Trash2, Eye, Award, User as UserIcon, Loader2, ArrowRight
} from 'lucide-react';
import Navbar from '../../components/Navbar';
import ScoreCard from '../../components/ScoreCard';
import api from '../../lib/api';
import { User, Resume, MatchReport, MatchStats } from '../../types';

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [history, setHistory] = useState<MatchReport[]>([]);
  const [stats, setStats] = useState<MatchStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    if (!token || !storedUser) {
      router.push('/login');
      return;
    }

    try {
      setUser(JSON.parse(storedUser));
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      try {
        const [resumesRes, historyRes, statsRes] = await Promise.all([
          api.get<Resume[]>('/resumes'),
          api.get<MatchReport[]>('/matches/history'),
          api.get<MatchStats>('/matches/stats')
        ]);

        setResumes(resumesRes.data);
        setHistory(historyRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDeleteResume = async (id: string) => {
    if (!confirm('Are you sure you want to delete this resume? This will also remove any associated match reports.')) {
      return;
    }

    setDeletingId(id);
    try {
      await api.delete(`/resumes/${id}`);
      
      setResumes((prev) => prev.filter((r) => r._id !== id));
      setHistory((prev) => prev.filter((h) => h.resumeId && h.resumeId._id !== id));
      
      const statsRes = await api.get<MatchStats>('/matches/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error deleting resume:', err);
      alert('Failed to delete resume.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
            <p className="text-slate-400 text-sm font-semibold">Loading dashboard metadata...</p>
          </div>
        </div>
      </div>
    );
  }

  const averageScore = stats?.averageScore || 0;
  const totalMatches = stats?.totalMatches || 0;
  const highestScore = stats?.highestScore || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-slate-800/80">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Hello, {user.name}!
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {user.role === 'recruiter' 
                ? 'Candidate matching database overview' 
                : 'Upload, analyze, and map your resumes against target careers.'
              }
            </p>
          </div>
          
          {user.role === 'jobseeker' && (
            <div className="mt-4 md:mt-0 flex gap-3">
              <Link
                href="/upload"
                className="flex items-center space-x-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold px-4 py-2.5 rounded-lg shadow-md transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Upload PDF</span>
              </Link>
              <Link
                href="/match"
                className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-755 text-slate-200 border border-slate-700 text-sm font-bold px-4 py-2.5 rounded-lg shadow-sm transition-all cursor-pointer"
              >
                <Brain className="h-4 w-4 text-indigo-400" />
                <span>Match Resume</span>
              </Link>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <ScoreCard 
            title="Total Matches Run" 
            value={totalMatches} 
            icon={Brain} 
            description="Overall scanning operations" 
            color="indigo" 
          />
          <ScoreCard 
            title="Average Match Rate" 
            value={`${averageScore}%`} 
            icon={TrendingUp} 
            description="Typical compatibility score" 
            color="emerald" 
          />
          <ScoreCard 
            title="Top Compatibility" 
            value={`${highestScore}%`} 
            icon={Award} 
            description="Best matching candidate score" 
            color="purple" 
          />
          <ScoreCard 
            title="Total Uploaded Resumes" 
            value={resumes.length} 
            icon={FileText} 
            description="Current database cache size" 
            color="rose" 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-100">
                <FileText className="h-5 w-5 text-indigo-400" />
                <span>{user.role === 'recruiter' ? 'All Candidates' : 'My Resumes'}</span>
              </h2>
              <span className="bg-slate-800 text-slate-300 text-xs px-2.5 py-0.5 rounded-full font-semibold">
                {resumes.length}
              </span>
            </div>
            
            {resumes.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-slate-700 mb-3" />
                <p className="text-slate-400 text-sm font-medium">No resumes uploaded yet</p>
                {user.role === 'jobseeker' && (
                  <Link href="/upload" className="text-indigo-400 hover:text-indigo-300 text-xs font-semibold mt-2 flex items-center gap-0.5">
                    Upload your first PDF <ArrowRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            ) : (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                {resumes.map((resume) => (
                  <div key={resume._id} className="p-3.5 bg-slate-950 border border-slate-850 hover:border-slate-750 transition-all rounded-lg flex items-center justify-between group">
                    <div className="min-w-0 flex-grow mr-3">
                      <p className="text-sm font-bold text-slate-200 truncate">{resume.fileName}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-[10px] text-slate-500 font-semibold uppercase">
                          {(resume.fileSize / 1024).toFixed(0)} KB
                        </span>
                        <span className="text-[10px] text-slate-600">•</span>
                        <span className="text-[10px] text-slate-500 font-semibold">
                          {new Date(resume.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 shrink-0">
                      {user.role === 'jobseeker' && (
                        <button
                          disabled={deletingId === resume._id}
                          onClick={() => handleDeleteResume(resume._id)}
                          className="p-1.5 bg-slate-900 border border-slate-805 text-slate-450 hover:text-red-400 hover:bg-red-950/20 rounded-md transition-all cursor-pointer disabled:opacity-50"
                        >
                          {deletingId === resume._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4 text-slate-100">
              <BarChart2 className="h-5 w-5 text-emerald-400" />
              <span>Match History & Analysis Reports</span>
            </h2>

            {history.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Brain className="h-12 w-12 text-slate-750 mb-3" />
                <p className="text-slate-400 text-sm font-medium">No match comparisons generated yet</p>
                <p className="text-slate-500 text-xs mt-1">Select a resume and paste a job description in the matching engine.</p>
                <Link href="/match" className="bg-indigo-600/20 text-indigo-400 border border-indigo-900/40 hover:bg-indigo-600/30 text-xs font-bold px-4 py-2 rounded-lg mt-4 transition-all">
                  Launch Match Engine
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      {user.role === 'recruiter' && <th className="pb-3 pr-2">Candidate</th>}
                      <th className="pb-3 pr-2">Resume File</th>
                      <th className="pb-3 pr-2">Job Description</th>
                      <th className="pb-3 pr-2 text-center">Score</th>
                      <th className="pb-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {history.map((report) => (
                      <tr key={report._id} className="text-slate-350 hover:bg-slate-850/30 transition-all">
                        {user.role === 'recruiter' && (
                          <td className="py-3.5 pr-2 font-medium">
                            <span className="flex items-center space-x-1 text-slate-300">
                              <UserIcon className="h-3.5 w-3.5 text-indigo-400" />
                              <span className="text-xs truncate max-w-[120px]">
                                {typeof report.userId === 'object' && report.userId ? report.userId.name : 'Unknown'}
                              </span>
                            </span>
                          </td>
                        )}
                        <td className="py-3.5 pr-2 font-medium">
                          <span className="text-sm text-slate-200 truncate max-w-[150px] block font-bold">
                            {report.resumeId?.fileName || 'Deleted Resume'}
                          </span>
                        </td>
                        <td className="py-3.5 pr-2">
                          <span className="text-xs text-slate-450 line-clamp-1 max-w-[200px]">
                            {report.jobDescription}
                          </span>
                        </td>
                        <td className="py-3.5 pr-2 text-center">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold border ${
                            report.matchScore >= 70 
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800' 
                              : report.matchScore >= 40 
                              ? 'bg-amber-950/60 text-amber-400 border-amber-800' 
                              : 'bg-rose-950/60 text-rose-400 border-rose-800'
                          }`}>
                            {report.matchScore}%
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            href={`/reports/${report._id}`}
                            className="inline-flex items-center space-x-1 text-xs text-indigo-400 hover:text-indigo-300 font-bold bg-indigo-950/40 border border-indigo-900/40 hover:bg-indigo-900/40 px-2.5 py-1 rounded-md transition-all cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>View Report</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
