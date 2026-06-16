"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Radar, Sparkles, Brain, CheckCircle, Upload, ArrowRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import { User } from '../types';

export default function Home() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('user');
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans">
      <Navbar />

      <section className="relative flex-grow flex items-center py-20 md:py-28 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
          <div className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-full mb-6 shadow-inner">
            <Sparkles className="h-4 w-4 text-indigo-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-300">Advanced Semantic Matching Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none bg-gradient-to-b from-white via-slate-105 to-slate-400 bg-clip-text text-transparent font-sans">
            Optimize Your Resume for the <br className="hidden md:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI-Driven Hiring Era
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium font-sans">
            Scan your resume against any job description, evaluate semantic alignment using SentenceTransformers, map skills gaps, and optimize formatting before submitting.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-550 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all cursor-pointer font-sans"
              >
                <span>Access Dashboard</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-all cursor-pointer font-sans"
                >
                  <span>Get Started for Free</span>
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="w-full sm:w-auto flex items-center justify-center bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 font-bold px-8 py-3.5 rounded-xl shadow-sm transition-all cursor-pointer font-sans"
                >
                  <span>Sign In</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="bg-slate-950 border-t border-slate-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-sans">
              Precision Engineering Features
            </h2>
            <p className="text-slate-400 text-sm mt-2 max-w-xl mx-auto font-medium">
              We leverage modern language models and parsing strategies to bypass legacy keyword checkers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-900/40 border border-slate-905 p-8 rounded-xl shadow-md flex flex-col items-start hover:-translate-y-0.5 transition-all">
              <div className="p-3 bg-indigo-950/60 text-indigo-400 border border-indigo-900 rounded-xl mb-6">
                <Upload className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">1. Upload PDF Resume</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed font-medium">
                Upload your raw PDF resume. We extract text contents locally on the server using secure PDF parser streams and save metadata inside MongoDB.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-905 p-8 rounded-xl shadow-md flex flex-col items-start hover:-translate-y-0.5 transition-all">
              <div className="p-3 bg-purple-950/60 text-purple-400 border border-purple-900 rounded-xl mb-6">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">2. Semantic Comparison</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed font-medium">
                Our FastAPI microservice maps your resume text and job post details inside a high-dimensional vector space using the lightweight SentenceTransformer model to compute authentic similarities.
              </p>
            </div>

            <div className="bg-slate-900/40 border border-slate-905 p-8 rounded-xl shadow-md flex flex-col items-start hover:-translate-y-0.5 transition-all">
              <div className="p-3 bg-emerald-950/60 text-emerald-400 border border-emerald-900 rounded-xl mb-6">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-100">3. Actionable Gap Reports</h3>
              <p className="text-slate-400 text-sm mt-3 leading-relaxed font-medium">
                View matching credentials and missing technical skills. Receive concrete feedback suggestions and high priority target keywords to satisfy applicant screening metrics.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 border-t border-slate-900 py-8 text-center text-xs text-slate-500 font-semibold tracking-wider uppercase">
        <div className="max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} ResumeRadar. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
