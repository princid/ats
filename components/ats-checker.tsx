"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Briefcase, CheckCircle2, XCircle, AlertCircle, Sparkles, Upload, X } from "lucide-react";
import SpiderWebBackground from "./spider-web-background";

interface ATSAnalysis {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
  formatIssues: string[];
}

export default function ATSChecker() {
  const [resume, setResume] = useState("");
  const [resumeFileName, setResumeFileName] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [analysis, setAnalysis] = useState<ATSAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploadingPDF, setIsUploadingPDF] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePDFUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file');
      return;
    }

    setIsUploadingPDF(true);
    setResumeFileName(file.name);

    try {
      // Client-side PDF text extraction using pdfjs-dist
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfjsLib: any = await import('pdfjs-dist/legacy/build/pdf.mjs');
      // Use CDN worker to avoid bundling worker and any dynamic import issues
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296/legacy/build/pdf.worker.min.mjs';

      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer, verbosity: pdfjsLib.VerbosityLevel.ERRORS });
      const pdf = await loadingTask.promise;

      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        // Extract plain strings from text items
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const strings = (content.items as any[])
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .filter((it: any) => typeof it?.str === 'string')
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .map((it: any) => it.str as string);
        fullText += strings.join(' ') + '\n\n';
        page.cleanup?.();
      }
      setResume(fullText.trim());
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error('Error parsing PDF:', message);
      alert(`Failed to parse PDF. ${message}`);
      setResumeFileName('');
    } finally {
      setIsUploadingPDF(false);
    }
  };

  const handleRemoveResume = () => {
    setResume('');
    setResumeFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const analyzeATS = () => {
    setIsAnalyzing(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      const resumeWords = resume.toLowerCase().split(/\s+/);
      const jdWords = jobDescription.toLowerCase().split(/\s+/);
      
      // Extract keywords from JD (simple approach - words longer than 4 chars)
      const jdKeywords = [...new Set(
        jdWords.filter(word => 
          word.length > 4 && 
          !['about', 'their', 'where', 'which', 'these', 'those', 'would', 'should', 'could'].includes(word)
        )
      )].slice(0, 20);
      
      const matched: string[] = [];
      const missing: string[] = [];
      
      jdKeywords.forEach(keyword => {
        if (resumeWords.some(word => word.includes(keyword) || keyword.includes(word))) {
          matched.push(keyword);
        } else {
          missing.push(keyword);
        }
      });
      
      const score = Math.round((matched.length / jdKeywords.length) * 100);
      
      const suggestions: string[] = [];
      if (missing.length > 0) {
        suggestions.push(`Add these keywords: ${missing.slice(0, 5).join(', ')}`);
      }
      if (score < 60) {
        suggestions.push("Tailor your resume more closely to the job description");
      }
      if (!resume.includes('•') && !resume.includes('-')) {
        suggestions.push("Use bullet points to improve readability");
      }
      if (resume.length < 300) {
        suggestions.push("Your resume might be too short. Add more details about your experience");
      }
      
      const formatIssues: string[] = [];
      if (resume.includes('\t')) {
        formatIssues.push("Avoid using tabs - use spaces instead");
      }
      if (/[^\x00-\x7F]/.test(resume)) {
        formatIssues.push("Consider using standard ASCII characters for better ATS compatibility");
      }
      
      setAnalysis({
        score,
        matchedKeywords: matched,
        missingKeywords: missing,
        suggestions,
        formatIssues
      });
      
      setIsAnalyzing(false);
    }, 1500);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { text: "Excellent", variant: "default" as const, color: "bg-green-100 text-green-800" };
    if (score >= 60) return { text: "Good", variant: "secondary" as const, color: "bg-yellow-100 text-yellow-800" };
    return { text: "Needs Work", variant: "destructive" as const, color: "bg-red-100 text-red-800" };
  };

  return (
    <>
      <SpiderWebBackground />
      <div className="container relative z-10 mx-auto px-4 py-8 md:py-16 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12 space-y-4 animate-in fade-in slide-in-from-top duration-700">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-full mb-4 hover:bg-slate-800/70 transition-colors duration-300">
          <Sparkles className="w-4 h-4 text-violet-400 animate-pulse" />
          <span className="text-sm font-medium text-slate-300">
            Free ATS Resume Checker
          </span>
        </div>
        <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-linear-to-r from-violet-400 via-indigo-400 to-violet-400 animate-gradient">
          ATS Resume Checker
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
          Optimize your resume for Applicant Tracking Systems and increase your chances of landing interviews
        </p>
      </div>

      {/* Main Content */}
      <div className="space-y-6 mb-8">
        {/* Resume Input - Compact Version */}
        <Card className="border-slate-800 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-slate-900/50 backdrop-blur-sm">
          <CardContent className="py-4">
            {!resume ? (
              <div className="flex items-center gap-4">
                <div 
                  className="flex-1 border-2 border-dashed border-slate-700 rounded-lg p-6 text-center hover:border-violet-500/50 hover:bg-slate-800/30 transition-all cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="flex items-center justify-center gap-4">
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-violet-400 transition-colors" />
                    <div className="text-left">
                      <p className="text-sm font-medium text-slate-300 group-hover:text-violet-300 transition-colors">
                        Upload Resume (PDF)
                      </p>
                      <p className="text-xs text-slate-500">
                        Click to browse or drag and drop
                      </p>
                    </div>
                  </div>
                </div>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handlePDFUpload}
                  className="hidden"
                />
                {isUploadingPDF && (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <div className="w-4 h-4 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between p-3 bg-green-950/30 border border-green-900/50 rounded-lg hover:bg-green-950/40 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-500/10 rounded-lg">
                    <FileText className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-green-100">
                      {resumeFileName || 'Resume uploaded'}
                    </p>
                    <p className="text-xs text-green-400/70">
                      Ready for analysis
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRemoveResume}
                  className="text-green-400 hover:text-green-300 hover:bg-green-900/30 transition-colors"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Job Description Input */}
        <Card className="border-slate-800 shadow-lg hover:shadow-xl transition-shadow duration-300 bg-slate-900/50 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-slate-400" />
              <CardTitle>Job Description</CardTitle>
            </div>
            <CardDescription>Paste the job description you&apos;re applying for</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Textarea
                placeholder="Copy and paste the job description here..."
                className="min-h-[300px] max-h-[300px] resize-none font-mono text-sm overflow-y-auto scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-800/50 hover:scrollbar-thumb-slate-600 transition-colors"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
              />
            </div>
            <div className="mt-2 text-xs text-slate-500">
              {jobDescription.length} characters
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analyze Button */}
      <div className="flex justify-center mb-8">
        <Button
          size="lg"
          className="px-8 py-6 text-lg text-light font-semibold shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500"
          onClick={analyzeATS}
          disabled={!resume || !jobDescription || isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Check ATS Score
            </>
          )}
        </Button>
      </div>

      {/* Results */}
      {analysis && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Score Card */}
          <Card className="border-slate-800 shadow-2xl bg-linear-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-sm hover:shadow-violet-500/20 transition-all duration-500">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl">ATS Compatibility Score</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center gap-4">
                <div className={`text-7xl font-bold ${getScoreColor(analysis.score)} animate-in zoom-in duration-500`}>
                  {analysis.score}%
                </div>
                <Badge className={getScoreBadge(analysis.score).color}>
                  {getScoreBadge(analysis.score).text}
                </Badge>
                <Progress value={analysis.score} className="w-full max-w-md h-3" />
              </div>
            </CardContent>
          </Card>

          {/* Detailed Analysis */}
          <Tabs defaultValue="keywords" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="keywords">Keywords</TabsTrigger>
              <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
              <TabsTrigger value="format">Format</TabsTrigger>
            </TabsList>

            <TabsContent value="keywords" className="space-y-4 mt-6">
              <Card className="border-green-900/50 bg-green-950/30 backdrop-blur-sm hover:bg-green-950/40 transition-colors duration-300">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <CardTitle className="text-lg">Matched Keywords ({analysis.matchedKeywords.length})</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysis.matchedKeywords.length > 0 ? (
                      analysis.matchedKeywords.map((keyword, idx) => (
                        <Badge key={idx} variant="outline" className="bg-green-100 text-green-800 border-green-300">
                          {keyword}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-slate-600">No keywords matched</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-900/50 bg-red-950/30 backdrop-blur-sm hover:bg-red-950/40 transition-colors duration-300">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <CardTitle className="text-lg">Missing Keywords ({analysis.missingKeywords.length})</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {analysis.missingKeywords.length > 0 ? (
                      analysis.missingKeywords.map((keyword, idx) => (
                        <Badge key={idx} variant="outline" className="bg-red-100 text-red-800 border-red-300">
                          {keyword}
                        </Badge>
                      ))
                    ) : (
                      <p className="text-slate-600">All keywords matched!</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="suggestions" className="mt-6">
              <Card className="border-blue-900/50 bg-blue-950/30 backdrop-blur-sm hover:bg-blue-950/40 transition-colors duration-300">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-500" />
                    <CardTitle className="text-lg">Recommendations</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {analysis.suggestions.length > 0 ? (
                      analysis.suggestions.map((suggestion, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full bg-blue-200 dark:bg-blue-900 flex items-center justify-center shrink-0 mt-0.5">
                            <span className="text-xs font-bold text-blue-700 dark:text-blue-300">{idx + 1}</span>
                          </div>
                          <span className="text-slate-700 dark:text-slate-300">{suggestion}</span>
                        </li>
                      ))
                    ) : (
                      <p className="text-slate-600">Great job! No major suggestions at this time.</p>
                    )}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="format" className="mt-6">
              <Card className="border-purple-900/50 bg-purple-950/30 backdrop-blur-sm hover:bg-purple-950/40 transition-colors duration-300">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-purple-500" />
                    <CardTitle className="text-lg">Format Analysis</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {analysis.formatIssues.length > 0 ? (
                    <ul className="space-y-3">
                      {analysis.formatIssues.map((issue, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                          <span className="text-slate-700 dark:text-slate-300">{issue}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
                      <CheckCircle2 className="w-5 h-5" />
                      <span>Your resume format looks good for ATS systems!</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}

      {/* Footer Info */}
      <div className="mt-16 text-center">
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm hover:bg-slate-900/70 transition-all duration-300">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-lg mb-3 text-slate-200">How It Works</h3>
            <div className="grid md:grid-cols-3 gap-6 text-sm text-slate-400">
              <div className="group">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <span className="text-2xl font-bold text-white">1</span>
                </div>
                <p>Paste your resume and the job description</p>
              </div>
              <div className="group">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <span className="text-2xl font-bold text-white">2</span>
                </div>
                <p>Our algorithm analyzes keyword matches and formatting</p>
              </div>
              <div className="group">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-violet-600 to-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <span className="text-2xl font-bold text-white">3</span>
                </div>
                <p>Get actionable insights to improve your ATS score</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      </div>
    </>
  );
}
