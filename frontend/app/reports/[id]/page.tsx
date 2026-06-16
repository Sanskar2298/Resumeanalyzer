"use client";

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { 
  ArrowLeft, Brain, Award, AlertCircle, FileText, CheckCircle2,
  ListChecks, Loader2, Download
} from 'lucide-react';
import Navbar from '../../../components/Navbar';
import SkillPill from '../../../components/SkillPill';
import api from '../../../lib/api';
import { MatchReport } from '../../../types';

export default function ReportPage() {
  const router = useRouter();
  const params = useParams();
  const reportId = params.id as string;

  const [report, setReport] = useState<MatchReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    if (!reportId) return;

    const fetchReport = async () => {
      try {
        const response = await api.get<MatchReport>(`/matches/report/${reportId}`);
        setReport(response.data);
      } catch (err: any) {
        console.error('Error fetching report:', err);
        setError(err.response?.data?.message || 'Failed to fetch match report.');
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [reportId, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col font-sans">
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-10 w-10 text-indigo-500 animate-spin" />
            <p className="text-slate-400 text-sm font-semibold">Analyzing report metrics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
        <Navbar />
        <main className="flex-grow max-w-2xl mx-auto w-full px-4 py-16 text-center">
          <AlertCircle className="h-14 w-14 text-rose-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold">Failed to load report</h1>
          <p className="text-slate-400 text-sm mt-2">{error || 'Report does not exist or access is restricted.'}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-6 inline-flex items-center space-x-1.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Dashboard</span>
          </button>
        </main>
      </div>
    );
  }

  const isHigh = report.matchScore >= 70;
  const isMid = report.matchScore >= 40 && report.matchScore < 70;
  
  let scoreColor = 'text-rose-400 border-rose-900/60 bg-rose-955/20';
  let barColor = 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.5)]';
  
  if (isHigh) {
    scoreColor = 'text-emerald-400 border-emerald-900/60 bg-emerald-955/20';
    barColor = 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)]';
  } else if (isMid) {
    scoreColor = 'text-amber-400 border-amber-900/60 bg-amber-955/20';
    barColor = 'bg-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.5)]';
  }

  const backendUrl = process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '') : 'http://localhost:5000';
  const downloadLink = report.resumeId ? `${backendUrl}${report.resumeId.filePath}` : '#';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <main className="flex-grow max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </button>
          
          {report.resumeId && (
            <a
              href={downloadLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:text-white text-slate-300 text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm transition-all"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className={`p-8 border rounded-xl shadow-xl flex flex-col items-center justify-center text-center ${scoreColor}`}>
              <Award className="h-10 w-10 mb-2" />
              <p className="text-xs uppercase font-extrabold tracking-widest opacity-80">Match Strength</p>
              <h2 className="text-6xl font-black mt-2 tracking-tight">{report.matchScore}%</h2>
              
              <div className="w-full bg-slate-950/80 border border-slate-900 rounded-full h-3 mt-6 p-0.5">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${barColor}`}
                  style={{ width: `${report.matchScore}%` }}
                />
              </div>
              
              <p className="text-[11px] text-slate-450 mt-4 leading-relaxed font-medium">
                {isHigh 
                  ? 'Strong alignment with core requirements. High probability of clearing automated filters.' 
                  : isMid 
                  ? 'Moderate alignment. Consider updating resume text to reflect target keywords.'
                  : 'Low alignment. Custom adaptations are highly recommended before submitting.'
                }
              </p>
            </div>

            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md">
              <h3 className="text-sm font-bold flex items-center gap-2 mb-4 text-slate-200">
                <FileText className="h-4 w-4 text-indigo-400" />
                <span>Resume Details</span>
              </h3>
              <div className="space-y-3 text-xs font-medium">
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">File Name:</span>
                  <span className="text-slate-200 font-bold truncate max-w-[160px]">{report.resumeId?.fileName || 'Deleted'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-850 pb-2">
                  <span className="text-slate-400">Match Date:</span>
                  <span className="text-slate-200">{new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-slate-400">Report ID:</span>
                  <span className="text-slate-500 font-mono text-[10px] select-all">{report._id}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md">
              <h3 className="text-md font-bold flex items-center gap-2 mb-6 text-slate-100 border-b border-slate-850 pb-3">
                <ListChecks className="h-5 w-5 text-indigo-400" />
                <span>Skills Alignment & Gaps</span>
              </h3>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 mb-3 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Matched Skills ({report.matchedSkills.length})</span>
                  </h4>
                  {report.matchedSkills.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No matching tech skills parsed from job post details.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {report.matchedSkills.map((skill) => (
                        <SkillPill key={skill} name={skill} type="matched" />
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-400 mb-3 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>Missing Skills ({report.missingSkills.length})</span>
                  </h4>
                  {report.missingSkills.length === 0 ? (
                    <p className="text-xs text-slate-505 italic">Excellent! No missing technical skills identified.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {report.missingSkills.map((skill) => (
                        <SkillPill key={skill} name={skill} type="missing" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md">
              <h3 className="text-md font-bold flex items-center gap-2 mb-4 text-slate-100 border-b border-slate-850 pb-3">
                <Brain className="h-5 w-5 text-purple-400" />
                <span>Actionable Improvement Advice</span>
              </h3>
              
              <ul className="space-y-3.5 text-sm font-medium">
                {report.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start space-x-3 text-slate-350 text-sm">
                    <span className="flex items-center justify-center h-5 w-5 rounded-full bg-purple-900/40 border border-purple-800 text-purple-400 text-xs font-bold shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{suggestion}</span>
                  </li>
                ))}
              </ul>
              
              {report.atsKeywords.length > 0 && (
                <div className="mt-6 bg-slate-950 border border-slate-850 p-4.5 rounded-lg">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 mb-2">
                    High Priority ATS Target Keywords
                  </h4>
                  <p className="text-xs text-slate-450 leading-relaxed mb-3 font-medium">
                    Integrate these specific terms directly in your summary, work description bullets, or skills sections to clear keyword scanners:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {report.atsKeywords.map((kw) => (
                      <span key={kw} className="bg-indigo-950/45 text-indigo-400 border border-indigo-900/50 text-[11px] px-2 py-0.5 rounded font-mono font-semibold">
                        {kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 shadow-md">
              <h3 className="text-md font-bold text-slate-200 mb-3 border-b border-slate-850 pb-3">
                Scanned Job Description Context
              </h3>
              <div className="bg-slate-950 border border-slate-850 p-4 rounded-lg max-h-[220px] overflow-y-auto">
                <p className="text-xs text-slate-450 whitespace-pre-wrap leading-relaxed">
                  {report.jobDescription}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
