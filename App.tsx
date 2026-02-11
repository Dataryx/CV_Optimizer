
import React, { useState } from 'react';
import { 
  Upload, 
  Briefcase, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle,
  Download,
  ArrowRightLeft,
  LayoutDashboard,
  ShieldCheck,
  Zap,
  Star,
  FileDown,
  RefreshCcw,
  Clock
} from 'lucide-react';
import { AppStep, TransformedCVResult } from './types';
import { transformCV } from './services/geminiService';
import Dashboard from './components/Dashboard';
import ComparisonView from './components/ComparisonView';

declare const pdfjsLib: any;

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>(AppStep.UPLOAD);
  const [cvContent, setCvContent] = useState<string>('');
  const [originalPageCount, setOriginalPageCount] = useState<number>(1);
  const [originalFileUrl, setOriginalFileUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [result, setResult] = useState<TransformedCVResult | null>(null);
  const [error, setError] = useState<{ message: string; type: 'general' | 'quota' | 'key' } | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'comparison'>('dashboard');

  const extractTextFromPdf = async (file: File): Promise<{text: string, pages: number}> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map((item: any) => item.str).join(" ");
      fullText += pageText + "\n";
    }
    return { text: fullText, pages: pdf.numPages };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      setError({ message: "File size must be less than 15MB", type: 'general' });
      return;
    }

    setFileType(file.type);
    
    const url = URL.createObjectURL(file);
    setOriginalFileUrl(url);

    try {
      let text = "";
      let pages = 1;
      if (file.type === 'application/pdf') {
        const extraction = await extractTextFromPdf(file);
        text = extraction.text;
        pages = extraction.pages;
      } else {
        text = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target?.result as string);
          reader.onerror = () => reject("Failed to read text file");
          reader.readAsText(file);
        });
        pages = Math.max(1, Math.ceil(text.split(/\s+/).length / 500));
      }

      if (!text || text.trim().length < 50) {
        throw new Error("Could not extract enough text from the CV. Please try a different file.");
      }

      setCvContent(text);
      setOriginalPageCount(pages);
      setStep(AppStep.JOB_DESC);
      setError(null);
    } catch (err: any) {
      setError({ message: err.message || "Failed to process CV file.", type: 'general' });
    }
  };

  const handleTransform = async () => {
    if (jobDescription.trim().length < 30) {
      setError({ message: "Please provide a more detailed job description for better tailoring.", type: 'general' });
      return;
    }

    setIsProcessing(true);
    setError(null);
    setStep(AppStep.TRANSFORMING);

    try {
      const data = await transformCV(cvContent, jobDescription, originalPageCount);
      setResult(data);
      setStep(AppStep.RESULTS);
      setActiveTab('dashboard');
    } catch (err: any) {
      if (err.message === 'QUOTA_EXCEEDED') {
        setError({ 
          message: "API Rate Limit Exceeded. You have surpassed your current Gemini API quota. Please wait a few minutes before retrying or check your billing plan.", 
          type: 'quota' 
        });
      } else if (err.message === 'INVALID_API_KEY') {
        setError({ message: "Invalid API Key detected. Please verify your environment configuration.", type: 'key' });
      } else {
        setError({ message: err.message || "An error occurred during transformation.", type: 'general' });
      }
      setStep(AppStep.JOB_DESC);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    if (originalFileUrl) URL.revokeObjectURL(originalFileUrl);
    setStep(AppStep.UPLOAD);
    setCvContent('');
    setJobDescription('');
    setOriginalFileUrl(null);
    setResult(null);
    setError(null);
    setOriginalPageCount(1);
  };

  const handleDownload = () => {
    setActiveTab('comparison');
    setTimeout(() => {
      const exportBtn = document.getElementById('main-export-btn');
      if (exportBtn) {
        exportBtn.click();
      }
    }, 300);
  };

  const navSteps = [
    { id: AppStep.UPLOAD, label: 'Source' },
    { id: AppStep.JOB_DESC, label: 'Context' },
    { id: AppStep.TRANSFORMING, label: 'Processing' },
    { id: AppStep.RESULTS, label: 'Delivery' }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 no-print">
        <div className="max-w-[1600px] mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group" onClick={reset}>
            <div className="bg-slate-900 p-2.5 rounded-2xl group-hover:rotate-6 transition-transform shadow-lg shadow-slate-900/20">
              <ShieldCheck className="text-white w-7 h-7" />
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tighter">ElevateCV</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-2">
            {navSteps.map((s) => (
              <span 
                key={s.id} 
                className={`px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${
                  step === s.id ? "bg-slate-900 text-white shadow-lg" : "text-slate-400"
                }`}
              >
                {s.label}
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            {step === AppStep.RESULTS && (
              <button 
                onClick={handleDownload}
                className="bg-slate-900 hover:bg-black text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.15em] flex items-center gap-3 transition-all shadow-xl active:scale-95"
              >
                <FileDown className="w-4 h-4" />
                Export Profile
              </button>
            )}
          </div>
        </div>
      </header>

      <main className={`flex-1 w-full p-4 md:p-8 transition-all duration-700 ${step === AppStep.RESULTS ? 'max-w-[1600px]' : 'max-w-7xl'} mx-auto`}>
        {error && (
          <div className={`mb-8 p-6 rounded-3xl border shadow-xl animate-in fade-in zoom-in duration-300 no-print ${
            error.type === 'quota' ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-red-50 border-red-200 text-red-900'
          }`}>
            <div className="flex items-start gap-5">
              <div className={`p-3 rounded-2xl ${error.type === 'quota' ? 'bg-amber-200' : 'bg-red-200'}`}>
                {error.type === 'quota' ? <Clock className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
              </div>
              <div className="flex-1">
                <h4 className="text-lg font-black uppercase tracking-tight mb-1">
                  {error.type === 'quota' ? 'API Quota Limit Reached' : 'System Alert'}
                </h4>
                <p className="text-sm font-bold opacity-80 leading-relaxed max-w-2xl mb-4">{error.message}</p>
                {error.type === 'quota' && (
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={handleTransform}
                      className="bg-amber-900 text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 hover:bg-amber-800 transition-colors"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" /> Retry Now
                    </button>
                    <a 
                      href="https://ai.google.dev/gemini-api/docs/rate-limits" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[10px] font-black uppercase tracking-widest underline underline-offset-4"
                    >
                      View Quota Docs
                    </a>
                  </div>
                )}
              </div>
              <button onClick={() => setError(null)} className="p-2 hover:bg-black/5 rounded-full">
                <AlertCircle className="w-5 h-5 rotate-45" />
              </button>
            </div>
          </div>
        )}

        {step === AppStep.UPLOAD && (
          <div className="max-w-3xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-16">
              <h1 className="text-6xl font-black text-slate-900 mb-8 tracking-tighter leading-none">
                From Static Data to <br/><span className="text-blue-600">Dynamic Impact.</span>
              </h1>
              <p className="text-slate-500 text-xl max-w-xl mx-auto leading-relaxed font-medium">
                Our AI architectural engine re-engineers your professional narrative for elite technical and leadership roles.
              </p>
            </div>

            <label className="group relative block bg-white border-2 border-dashed border-slate-300 rounded-[3.5rem] p-20 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/50 transition-all duration-500 shadow-2xl shadow-slate-200/40">
              <input type="file" className="hidden" accept=".txt,.pdf,.docx" onChange={handleFileUpload} />
              <div className="flex flex-col items-center">
                <div className="w-28 h-28 bg-blue-100 rounded-[2.5rem] flex items-center justify-center mb-10 group-hover:rotate-12 group-hover:scale-110 transition-all shadow-inner">
                  <Upload className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-3">Begin Transformation</h3>
                <p className="text-slate-500 text-sm mb-10 font-bold uppercase tracking-[0.2em]">Source Input Engine</p>
                <div className="inline-flex items-center gap-3 px-12 py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest group-hover:bg-blue-600 transition-all shadow-2xl shadow-slate-900/20 active:scale-95">
                  Select Source File
                </div>
              </div>
            </label>

            <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                { icon: <Zap className="w-7 h-7 text-amber-500" />, title: "KPI Synthesis", desc: "Injects quantifiable performance metrics into your professional history." },
                { icon: <ShieldCheck className="w-7 h-7 text-blue-500" />, title: "ATS Shield", desc: "Proprietary formatting ensures 100% extraction accuracy by neural parsers." },
                { icon: <Star className="w-7 h-7 text-purple-500" />, title: "Seniority Tone", desc: "Elevates language to match high-tier executive and senior engineering levels." },
              ].map((feature, idx) => (
                <div key={idx} className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-300">
                  <div className="mb-8 bg-slate-50 w-fit p-5 rounded-2xl border border-slate-100">{feature.icon}</div>
                  <h4 className="font-black text-slate-900 text-lg mb-3 tracking-tight">{feature.title}</h4>
                  <p className="text-sm text-slate-500 leading-relaxed font-medium">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === AppStep.JOB_DESC && (
          <div className="max-w-4xl mx-auto py-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="bg-slate-900 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-800 overflow-hidden">
              <div className="p-16 border-b border-slate-800">
                <div className="flex items-center gap-4 mb-4">
                  <div className="bg-white/10 p-3 rounded-2xl text-white backdrop-blur-md">
                    <Briefcase className="w-6 h-6" />
                  </div>
                  <h2 className="text-4xl font-black text-white tracking-tight">Market Target</h2>
                </div>
                <p className="text-white/60 font-bold text-xs uppercase tracking-[0.2em]">Contextual Calibration Engine</p>
              </div>
              
              <div className="p-16">
                <div className="mb-10">
                  <textarea 
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the target Job Description or technical requirements here..."
                    className="w-full h-[450px] p-10 rounded-[2.5rem] bg-slate-800 border-2 border-slate-700 focus:ring-8 focus:ring-blue-900/30 focus:border-blue-500 transition-all outline-none text-white placeholder-slate-500 resize-none font-sans leading-relaxed text-lg no-scrollbar shadow-inner"
                  />
                </div>

                <div className="flex items-center justify-between pt-6">
                  <button 
                    onClick={() => setStep(AppStep.UPLOAD)}
                    className="px-10 py-5 text-slate-500 font-black hover:text-white transition-colors uppercase tracking-[0.2em] text-[10px]"
                  >
                    Return to Source
                  </button>
                  <button 
                    onClick={handleTransform}
                    disabled={isProcessing || jobDescription.length < 10}
                    className="bg-white hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 px-16 py-6 rounded-3xl font-black text-xl flex items-center gap-4 transition-all shadow-2xl active:scale-95"
                  >
                    Initiate Tailoring
                    <ChevronRight className="w-7 h-7" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === AppStep.TRANSFORMING && (
          <div className="flex flex-col items-center justify-center py-20 min-h-[70vh]">
            <div className="relative w-64 h-64 mb-20">
              <div className="absolute inset-0 border-[12px] border-blue-50 rounded-full"></div>
              <div className="absolute inset-0 border-[12px] border-slate-900 rounded-full border-t-transparent animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <ShieldCheck className="w-24 h-24 text-slate-900 animate-pulse" />
              </div>
            </div>
            <h2 className="text-5xl font-black text-slate-900 mb-6 text-center tracking-tight">Architecting Professional Identity</h2>
            <div className="max-w-2xl text-center">
              <p className="text-slate-500 text-2xl mb-16 leading-relaxed font-medium">
                Our model is currently synthesizing your raw data points into a high-velocity narrative optimized for market benchmarks.
              </p>
            </div>
          </div>
        )}

        {step === AppStep.RESULTS && result && (
          <div className="space-y-16 animate-in fade-in duration-1000 w-full">
            <div className="flex items-center justify-center bg-white p-2.5 rounded-[3rem] border border-slate-200 w-fit mx-auto shadow-2xl tabs-selector no-print">
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-4 px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.15em] transition-all ${activeTab === 'dashboard' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                <LayoutDashboard className="w-5 h-5" />
                Strategic Insight
              </button>
              <button 
                onClick={() => setActiveTab('comparison')}
                className={`flex items-center gap-4 px-12 py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.15em] transition-all ${activeTab === 'comparison' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:bg-slate-50'}`}
              >
                <ArrowRightLeft className="w-5 h-5" />
                Narrative Review
              </button>
            </div>

            <div className={activeTab === 'dashboard' ? 'block' : 'hidden'}>
              <Dashboard result={result} />
            </div>
            
            <div className={activeTab === 'comparison' ? 'block' : 'hidden'}>
              <ComparisonView 
                originalText={cvContent} 
                originalFileUrl={originalFileUrl}
                fileType={fileType}
                transformedText={result.transformed_cv_text} 
                examples={result.transformation_examples}
                originalPageCount={originalPageCount}
              />
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-20 no-print mt-auto">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-16">
          <div className="flex flex-col gap-6 items-center md:items-start max-w-md">
             <div className="flex items-center gap-3">
               <ShieldCheck className="w-8 h-8 text-slate-900" />
               <span className="font-black text-2xl text-slate-900 tracking-tighter">ElevateCV</span>
             </div>
             <p className="text-slate-400 text-base font-medium text-center md:text-left leading-relaxed">
               An enterprise-grade platform engineered to secure premium leadership opportunities.
             </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
