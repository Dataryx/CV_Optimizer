
import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  ResponsiveContainer, 
  Cell,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { 
  CheckCircle2, 
  Target, 
  Trophy, 
  TrendingUp, 
  Lightbulb,
  Linkedin,
  Users,
  Zap,
  AlertCircle,
  Briefcase,
  Medal,
  Activity,
  Layers,
  Search,
  Check
} from 'lucide-react';
import { TransformedCVResult } from '../types';

interface DashboardProps {
  result: TransformedCVResult;
}

const Dashboard: React.FC<DashboardProps> = ({ result }) => {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const chartData = [
    { name: 'Keywords', val: result.ats_scores.after.breakdown.keyword_match, max: 30 },
    { name: 'Format', val: result.ats_scores.after.breakdown.format_compatibility, max: 25 },
    { name: 'Sections', val: result.ats_scores.after.breakdown.section_completeness, max: 20 },
    { name: 'Reading', val: result.ats_scores.after.breakdown.readability, max: 15 },
    { name: 'Impact', val: result.ats_scores.after.breakdown.impact, max: 10 },
  ].map(item => ({ ...item, percentage: (item.val / item.max) * 100 }));

  const scoreImprovement = result.ats_scores.after.total - result.ats_scores.before.total;
  const isEliteMatch = result.match_analysis.overall_percentage >= 90;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-700">
      
      {/* Primary Metrics Row */}
      <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* ATS Integrity Hero - High Contrast Dark */}
        <div className="bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl shadow-slate-900/30 relative overflow-hidden group border border-slate-800">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-10">
              <div className="flex flex-col">
                <span className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mb-1">Neural Benchmarking</span>
                <h4 className="text-white font-bold text-xl">ATS Integrity</h4>
              </div>
              <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md group-hover:rotate-12 transition-transform">
                <Trophy className="text-white w-6 h-6" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mb-6">
              <div className="text-8xl font-black text-white tracking-tighter">{result.ats_scores.after.total}</div>
              <div className="text-white/30 font-black text-2xl">/100</div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-emerald-400 font-black text-[10px] bg-white/5 px-4 py-2 rounded-full border border-white/10 uppercase tracking-widest">
                <TrendingUp className="w-3.5 h-3.5" />
                +{scoreImprovement} Precision Gain
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-blue-500/10 rounded-full blur-[100px]"></div>
        </div>

        {/* Market Match Hero - Dynamic Emerald */}
        <div className={`p-10 rounded-[3.5rem] shadow-2xl relative overflow-hidden group border ${isEliteMatch ? 'bg-emerald-950 border-emerald-900 shadow-emerald-950/20' : 'bg-white border-slate-200 shadow-slate-200/40'}`}>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-10">
              <div className="flex flex-col">
                <span className={`${isEliteMatch ? 'text-emerald-400' : 'text-slate-400'} font-black text-[10px] uppercase tracking-[0.3em] mb-1`}>Requirement Mapping</span>
                <h4 className={`${isEliteMatch ? 'text-white' : 'text-slate-900'} font-bold text-xl`}>Market Alignment</h4>
              </div>
              <div className={`${isEliteMatch ? 'bg-emerald-500/20' : 'bg-slate-100'} p-3 rounded-2xl group-hover:scale-110 transition-transform`}>
                {isEliteMatch ? <Medal className="text-emerald-400 w-6 h-6" /> : <Target className="text-slate-900 w-6 h-6" />}
              </div>
            </div>
            <div className={`text-8xl font-black ${isEliteMatch ? 'text-emerald-400' : 'text-slate-900'} tracking-tighter mb-6`}>
              {result.match_analysis.overall_percentage}<span className="text-3xl">%</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${isEliteMatch ? 'bg-emerald-400' : 'bg-blue-600'} animate-pulse`}></div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${isEliteMatch ? 'text-emerald-400' : 'text-slate-500'}`}>
                Positioning: {result.match_analysis.competitive_position}
              </span>
            </div>
          </div>
          {isEliteMatch && (
            <div className="absolute bottom-0 right-0 -mr-16 -mb-16 w-48 h-48 bg-emerald-400/5 rounded-full blur-[80px]"></div>
          )}
        </div>

        {/* Keyword Saturation - Modern Blueprint */}
        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-10">
              <div className="flex flex-col">
                <span className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] mb-1">Semantic Density</span>
                <h4 className="text-slate-900 font-bold text-xl">Keyword Saturation</h4>
              </div>
              <div className="bg-blue-50 p-3 rounded-2xl group-hover:-rotate-12 transition-transform">
                <Search className="text-blue-600 w-6 h-6" />
              </div>
            </div>
            <div className="text-8xl font-black text-slate-900 tracking-tighter mb-6">
              {Object.keys(result.job_analysis.critical_keywords).length}<span className="text-3xl text-slate-300">/</span>{result.job_analysis.keyword_match_before > 0 ? Math.round(Object.keys(result.job_analysis.critical_keywords).length / (result.job_analysis.keyword_match_before/100)) : '∞'}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
                Critical Keywords Tailored
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Analysis Column */}
      <div className="lg:col-span-8 space-y-8">
        {/* ATS Dimension Visualization */}
        <div className="bg-white p-12 rounded-[4rem] border border-slate-200 shadow-2xl shadow-slate-200/30 overflow-hidden min-w-0">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-5">
              <div className="bg-slate-900 p-4 rounded-3xl">
                <Layers className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">Performance Audit</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Multi-Dimensional Scoring Analysis</p>
              </div>
            </div>
          </div>
          
          <div className="h-[400px] w-full mb-12 min-w-0" style={{ minHeight: '400px' }}>
            {isMounted && (
              <ResponsiveContainer width="100%" height="100%" debounce={100}>
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }} barSize={60}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 900, textAnchor: 'middle' }}
                    dy={15}
                  />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 p-5 rounded-2xl shadow-2xl border border-slate-800">
                            <p className="text-white font-black text-xs uppercase tracking-widest mb-2">{data.name}</p>
                            <p className="text-blue-400 font-black text-2xl">{data.val}<span className="text-xs text-white/30 ml-1">/ {data.max}</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="percentage" radius={[12, 12, 12, 12]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#0f172a' : '#2563eb'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {chartData.map((item, i) => (
              <div key={i} className="flex flex-col p-6 rounded-[2rem] bg-slate-50 border border-slate-100 group hover:border-blue-200 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-black text-slate-900 uppercase tracking-tight">{item.name} Accuracy</span>
                  <span className="text-sm font-black text-blue-600">{item.val}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-900 rounded-full group-hover:bg-blue-600 transition-all duration-500" style={{ width: `${item.percentage}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Competency Anchor Audit */}
        <div className="bg-white p-12 rounded-[4rem] border border-slate-200 shadow-2xl shadow-slate-200/30">
          <div className="flex items-center gap-5 mb-12">
            <div className="bg-blue-50 p-4 rounded-3xl">
              <Briefcase className="w-7 h-7 text-blue-600" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Competency Anchoring</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Direct Requirement Validation</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {result.job_analysis.must_have_requirements.map((req, i) => {
              const isMet = result.transformed_cv_text.toLowerCase().includes(req.toLowerCase().split(' ')[0]);
              return (
                <div key={i} className={`flex items-start gap-4 p-6 rounded-3xl border transition-all ${isMet ? 'bg-emerald-50/30 border-emerald-100' : 'bg-slate-50 border-slate-100'}`}>
                  <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center ${isMet ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-400'}`}>
                    {isMet ? <Check className="w-4 h-4" /> : <Activity className="w-4 h-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-slate-800 leading-snug mb-2">{req}</p>
                    <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${isMet ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {isMet ? 'Verification Successful' : 'Contextually Integrated'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tactical Strategy Column */}
      <div className="lg:col-span-4 space-y-8">
        {/* Strategic Roadmap - Modern Accent */}
        <div className="bg-slate-900 p-10 rounded-[3.5rem] shadow-2xl shadow-slate-900/20 border border-slate-800 text-white">
          <div className="flex items-center gap-4 mb-10">
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md">
              <Lightbulb className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-xl font-black tracking-tight">Deployment Strategy</h3>
          </div>
          <div className="space-y-8">
            {result.recommendations.immediate_actions.map((action, i) => (
              <div key={i} className="flex gap-5 group">
                <div className="w-8 h-8 rounded-xl bg-white text-slate-900 flex items-center justify-center flex-shrink-0 text-[10px] font-black shadow-lg shadow-white/10 group-hover:bg-amber-400 transition-colors">
                  0{i + 1}
                </div>
                <p className="text-slate-300 text-xs font-bold leading-relaxed group-hover:text-white transition-colors">{action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Alignment */}
        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-200 shadow-xl shadow-slate-200/40">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-blue-50 p-3 rounded-2xl">
              <Linkedin className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-black text-slate-900 tracking-tight">Platform Alignment</h3>
          </div>
          <div className="space-y-4">
            {result.recommendations.linkedin_alignment.map((item, i) => (
              <div key={i} className="flex items-start gap-3 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                <CheckCircle2 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <span className="text-[11px] font-bold text-slate-500 leading-relaxed italic">"{item}"</span>
              </div>
            ))}
          </div>
        </div>

        {/* Interview Focus - High Engagement */}
        <div className="bg-blue-600 p-10 rounded-[3.5rem] shadow-2xl shadow-blue-600/20 text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <Users className="w-6 h-6 text-white" />
            </div>
            <h3 className="text-lg font-black tracking-tight">Interview Defense</h3>
          </div>
          <div className="space-y-4">
            {result.recommendations.interview_prep.slice(0, 3).map((item, i) => (
              <div key={i} className="group cursor-default bg-white/10 p-6 rounded-3xl border border-white/10 hover:bg-white hover:text-slate-900 transition-all duration-300">
                <span className="text-white/40 group-hover:text-blue-600 font-black mb-2 uppercase tracking-widest text-[9px] block">Strategic Pivot</span>
                <p className="text-[11px] font-bold leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
