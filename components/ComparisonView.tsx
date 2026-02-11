
import React, { useState, useMemo } from 'react';
import { 
  Copy, 
  Check, 
  ShieldCheck,
  Zap,
  Target,
  FileBox,
  Printer
} from 'lucide-react';
import { TransformationExample } from '../types';

declare const html2pdf: any;

interface ComparisonViewProps {
  originalText: string;
  originalFileUrl: string | null;
  fileType: string;
  transformedText: string;
  examples: TransformationExample[];
  originalPageCount?: number;
}

const ComparisonView: React.FC<ComparisonViewProps> = ({ 
  transformedText, 
  examples,
  originalPageCount = 1
}) => {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState<null | 'pdf' | 'docx'>(null);

  const clean = (text: string) => {
    return text.replace(/\*\*/g, '').replace(/\*/g, '').replace(/_/g, '').trim();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(transformedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPdf = async () => {
    const element = document.getElementById('transformed-cv-document');
    const portal = document.getElementById('pdf-capture-portal');
    if (!element || !portal) return;
    
    setIsExporting('pdf');
    portal.innerHTML = '';
    
    const clone = element.cloneNode(true) as HTMLElement;
    clone.id = 'pdf-render-target';
    clone.className = 'printable-cv capture-mode';
    
    // Set width and basic styles for capture
    clone.style.width = '210mm';
    clone.style.margin = '0';
    clone.style.padding = '12.7mm 17mm';
    clone.style.minHeight = '297mm';
    clone.style.height = 'auto'; // Allow height to grow for multiple pages
    clone.style.overflow = 'visible';

    portal.appendChild(clone);
    
    // Wait for fonts and layout to settle in the off-screen portal
    await new Promise(resolve => setTimeout(resolve, 1000));

    const opt = {
      margin: 0,
      filename: `CV_Optimized_${new Date().toISOString().slice(0,10)}.pdf`,
      image: { type: 'jpeg', quality: 1.0 },
      html2canvas: { 
        scale: 4, 
        useCORS: true, 
        letterRendering: true, 
        width: 794,
        scrollY: 0,
        scrollX: 0,
        backgroundColor: '#ffffff',
        logging: false
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    try {
      await html2pdf().set(opt).from(clone).save();
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      portal.innerHTML = '';
      setIsExporting(null);
    }
  };

  const handleExportDocx = () => {
    setIsExporting('docx');
    
    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <title>Optimized Resume</title>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page Section1 { size: 595.3pt 841.9pt; margin: 0.5in 0.75in 0.5in 0.75in; mso-header-margin: 35.4pt; mso-footer-margin: 35.4pt; mso-paper-source: 0; }
          div.Section1 { page: Section1; }
          body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; color: black; line-height: 1.15; }
          h1 { font-size: 20pt; text-align: center; text-transform: uppercase; margin-bottom: 2pt; font-weight: bold; }
          .contact { text-align: center; font-size: 10pt; margin-bottom: 12pt; }
          h2 { font-size: 11pt; border-bottom: 1px solid black; text-transform: uppercase; margin-top: 12pt; margin-bottom: 4pt; font-weight: bold; width: 100%; display: block; }
          p { margin: 0 0 4pt 0; text-align: justify; }
          .role-table { width: 100%; border-collapse: collapse; margin-top: 4pt; margin-bottom: 2pt; }
          .role-table td { width: 50%; padding: 0; vertical-align: top; }
          .company { font-weight: bold; text-align: left; }
          .dates { font-weight: bold; text-align: right; }
          .title { font-style: italic; text-align: left; }
          .location { font-style: italic; text-align: right; }
          ul { margin-top: 2pt; margin-bottom: 4pt; padding-left: 18pt; list-style-type: disc; }
          li { margin-bottom: 2pt; text-align: justify; }
        </style>
      </head>
      <body>
        <div class="Section1">
    `;
    
    let content = "";
    transformedSections.forEach((section, idx) => {
      if (idx === 0 && !section.title) {
        const lines = section.content.filter(l => l.trim().length > 0);
        content += `<h1>${clean(lines[0])}</h1>`;
        content += `<div class='contact'>${lines.slice(1).map(l => clean(l)).join(' | ')}</div>`;
      } else {
        if (section.title) {
          content += `<h2>${section.title}</h2>`;
        }
        
        let inList = false;
        section.content.forEach((line, i) => {
          const trimmed = line.trim();
          if (!trimmed) return;

          // Header Logic - Detection of split line (at least 3 spaces)
          const splitMatch = line.match(/\s{3,}/);
          if (splitMatch) {
            if (inList) { content += "</ul>"; inList = false; }
            const parts = line.split(/\s{3,}/).filter(p => p.trim() !== '');
            if (parts.length >= 2) {
               const isOrgRow = i === 0 || (i > 0 && !section.content[i-1].match(/\s{3,}/));
               if (isOrgRow) {
                 content += `<table class='role-table'><tr><td class='company'>${clean(parts[0])}</td><td class='dates'>${clean(parts[1])}</td></tr></table>`;
               } else {
                 content += `<table class='role-table'><tr><td class='title'>${clean(parts[0])}</td><td class='location'>${clean(parts[1])}</td></tr></table>`;
               }
               return;
            }
          }

          if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
            if (!inList) { content += "<ul>"; inList = true; }
            content += `<li>${clean(trimmed.substring(1))}</li>`;
          } else {
            if (inList) { content += "</ul>"; inList = false; }
            content += `<p>${clean(line)}</p>`;
          }
        });
        if (inList) content += "</ul>";
      }
    });

    const footer = `</div></body></html>`;
    const blob = new Blob(['\ufeff', header + content + footer], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CV_Optimized_${new Date().toISOString().slice(0,10)}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIsExporting(null);
  };

  const transformedSections = useMemo(() => {
    const lines = transformedText.split('\n');
    const sections: { title?: string; content: string[] }[] = [];
    let currentSection: { title?: string; content: string[] } = { content: [] };

    const sectionHeaders = [
      'SUMMARY', 'PROFESSIONAL SKILLS', 'PROFESSIONAL EXPERIENCE', 
      'EDUCATION', 'CURRENT PROJECTS', 'TECHNICAL SKILLS', 'ADDITIONAL INFORMATION',
      'PROJECTS', 'CERTIFICATIONS', 'CORE COMPETENCIES', 'EXPERIENCE', 'EXPERTISE'
    ];

    lines.forEach(line => {
      const trimmed = line.trim();
      const cleanLine = trimmed.replace(/^#+\s*/, '').replace(/\*/g, '').replace(/_/g, '').trim().toUpperCase();
      const isHeader = sectionHeaders.some(h => cleanLine === h) && trimmed.length < 45;

      if (isHeader) {
        if (currentSection.content.length > 0 || currentSection.title) sections.push(currentSection);
        currentSection = { title: cleanLine, content: [] };
      } else {
        if (trimmed.length > 0 || currentSection.content.length > 0) {
          currentSection.content.push(line);
        }
      }
    });
    if (currentSection.content.length > 0 || currentSection.title) sections.push(currentSection);
    return sections;
  }, [transformedText]);

  return (
    <div className="space-y-12 pb-24 w-full">
      {/* Narrative Section */}
      <section className="no-print max-w-4xl mx-auto px-4">
        <div className="flex flex-col items-center mb-10">
          <div className="bg-slate-900 p-4 rounded-3xl shadow-xl mb-6">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight text-center">Elite Professional Pivot</h2>
          <p className="text-slate-500 font-bold text-xs uppercase tracking-[0.3em] mt-2">Enhanced Performance Bullets</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {examples.slice(0, 4).map((ex, i) => (
            <div key={i} className="bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm hover:shadow-2xl transition-all duration-500">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 bg-slate-200 rounded-full"></div>
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Baseline Content</span>
              </div>
              <p className="text-slate-500 text-xs italic mb-8 leading-relaxed">"{clean(ex.before)}"</p>
              
              <div className="flex items-center gap-2 mb-4">
                <Zap className="w-3.5 h-3.5 text-blue-600" />
                <span className="text-[10px] font-black uppercase text-blue-600 tracking-widest">Optimized Outcome</span>
              </div>
              <p className="text-slate-900 text-sm font-bold leading-relaxed">"{clean(ex.after)}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* CV Preview & Export */}
      <section className="no-print w-full px-4 max-w-6xl mx-auto">
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[210mm] flex flex-col sm:flex-row items-center justify-between mb-10 bg-white p-6 rounded-[3rem] border border-slate-200 shadow-2xl shadow-slate-200/50 gap-6">
            <div className="flex items-center gap-5">
              <div className="bg-blue-600 p-3 rounded-2xl text-white">
                <Target className="w-6 h-6" />
              </div>
              <div>
                <span className="text-sm font-black text-slate-900 block uppercase tracking-tight">Executive Layout</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">A4 Wall Street Standard</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button 
                onClick={handleCopy}
                className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-100 transition-all active:scale-95"
                title="Copy Clean Text"
              >
                {copied ? <Check className="w-6 h-6 text-green-600" /> : <Copy className="w-6 h-6" />}
              </button>
              
              <div className="h-12 w-px bg-slate-100 mx-2 hidden sm:block"></div>
              
              <button 
                onClick={handleExportDocx}
                disabled={isExporting !== null}
                className="flex items-center gap-3 px-8 py-4 rounded-2xl border border-slate-200 text-xs font-black uppercase tracking-widest text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50 shadow-sm"
              >
                <FileBox className="w-5 h-5" />
                Word
              </button>
              
              <button 
                id="main-export-btn"
                onClick={handleExportPdf}
                disabled={isExporting !== null}
                className="bg-slate-900 text-white px-10 py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-black transition-all flex items-center gap-3 shadow-2xl disabled:opacity-50 active:scale-95"
              >
                {isExporting === 'pdf' ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Printer className="w-5 h-5" />
                )}
                Generate PDF
              </button>
            </div>
          </div>

          <div id="transformed-cv-document" className="printable-cv screen-preview-cv">
            <div className="w-full">
              {transformedSections.map((section, idx) => {
                if (idx === 0 && !section.title) {
                  const lines = section.content.filter(l => l.trim().length > 0);
                  const nameLine = lines[0];
                  const infoLines = lines.slice(1);
                  return (
                    <div key={idx} className="text-center mb-8">
                      <h1 className="text-[20pt] font-bold uppercase mb-1 tracking-tight text-black font-serif">
                        {clean(nameLine).toUpperCase()}
                      </h1>
                      <div className="text-[10pt] text-black font-serif italic tracking-wide">
                        {infoLines.map(l => clean(l)).join(' | ')}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={idx} className="mb-6 w-full last:mb-0" style={{ pageBreakInside: 'avoid' }}>
                    {section.title && (
                      <div className="w-full border-b-[1pt] border-black mb-2 mt-4 first:mt-0">
                        <h2 className="text-[11pt] font-bold text-black uppercase tracking-[0.08em] font-serif leading-none pb-1.5">
                          {section.title}
                        </h2>
                      </div>
                    )}
                    <div className="space-y-1.5">
                      {section.content.map((c, i) => {
                        const trimmed = c.trim();
                        if (!trimmed) return null;
                        
                        // Robust Role Header Handling (Organization & Date on Line 1, Title & Loc on Line 2)
                        const splitMatch = c.match(/\s{3,}/);
                        if (splitMatch) {
                          const parts = c.split(/\s{3,}/).filter(p => p.trim() !== '');
                          if (parts.length >= 2) {
                            const isBullet = trimmed.startsWith('-') || trimmed.startsWith('•');
                            if (!isBullet) {
                              const isOrganizationRow = i === 0 || (i > 0 && !section.content[i-1].match(/\s{3,}/));
                              return (
                                <div key={i} className={`flex justify-between w-full items-baseline ${isOrganizationRow ? 'font-bold mt-2.5' : 'italic text-black/90 mb-1'}`} style={{ pageBreakAfter: 'avoid' }}>
                                  <span className="text-[11pt] font-serif">{clean(parts[0])}</span>
                                  <span className="text-[10.5pt] font-serif text-right">{clean(parts[1])}</span>
                                </div>
                              );
                            }
                          }
                        }

                        // Elite Impact Bullets
                        if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
                          const bulletContent = trimmed.replace(/^[-•]\s*/, '').trim();
                          return (
                            <div key={i} className="flex gap-4 pl-5 mb-1 text-black" style={{ pageBreakInside: 'avoid' }}>
                              <span className="text-[10pt] mt-1.5 font-bold flex-shrink-0 select-none">•</span>
                              <p className="text-[11pt] font-serif text-justify leading-snug flex-1">
                                {clean(bulletContent)}
                              </p>
                            </div>
                          );
                        }

                        // Summary & General Paragraphs
                        return (
                          <p key={i} className="text-[11pt] font-serif mb-1 leading-normal text-justify" style={{ pageBreakInside: 'avoid' }}>
                            {clean(c)}
                          </p>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComparisonView;
