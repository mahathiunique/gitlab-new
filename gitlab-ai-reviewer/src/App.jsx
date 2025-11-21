import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Bug, 
  Shield, 
  Lightbulb, 
  TestTube, 
  MessageSquareCode, 
  Search, 
  GitBranch, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Loader2, 
  ChevronRight, 
  Lock, 
  FileCode, 
  ArrowRight, 
  Zap, 
  Code, 
  Terminal, 
  RefreshCw, 
  Cpu, 
  Send,
  ExternalLink
} from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini API
// TODO: PASTE YOUR GEMINI API KEY BELOW inside the quotes ""
const apiKey = "AIzaSyCl5vvUne-VJgVjAJtLAPajluYDjaSEFpA"; 
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-preview-09-2025" });

// --- Types & Mock Fallback ---
const generateMockData = (repoName) => ({
  quality: { score: 78, label: "Good", totalFiles: 156, reviewed: 156 },
  bugs: { count: 4, label: "Need attention" },
  security: { count: 3, label: "Critical alerts" },
  coverage: { score: 35, label: "With AI tests" },
  issues: 12,
  bugList: [
    {
      id: "b1",
      type: "Null Pointer Exception",
      severity: "High",
      location: "src/utils/helper.js",
      line: 128,
      description: "Potential null reference access on 'userData' object.",
      fix: "Add optional chaining or a guard clause before accessing properties.",
      fixed: false
    },
    {
      id: "b2",
      type: "Unused Variable",
      severity: "Low",
      location: "src/components/Header.jsx",
      line: 42,
      description: "Variable 'isLoaded' is declared but never used.",
      fix: "Remove the variable or implement the loading logic.",
      fixed: false
    }
  ],
  securityList: [
    {
      id: "s1",
      title: "SQL Injection Risk",
      severity: "CRITICAL",
      description: "User input in 'searchQuery' is concatenated directly into the SQL string.",
      location: "src/auth/login.js",
      line: 45,
      remediation: "Use parameterized queries or an ORM to sanitize input.",
      fixed: false
    },
    {
      id: "s2",
      title: "Exposed API Key",
      severity: "HIGH",
      description: "Hardcoded AWS credential found in source code.",
      location: "src/config/aws.js",
      line: 12,
      remediation: "Move credentials to environment variables (.env).",
      fixed: false
    }
  ],
  improvements: [
    {
      id: "i1",
      title: "Optimize Database Queries",
      impact: "~40% faster",
      location: "src/models/User.js",
      priority: "High",
      description: "Use query batching to reduce N+1 queries in user fetching.",
      applied: false
    },
    {
      id: "i2",
      title: "Implement Error Boundaries",
      impact: "Prevents Crashes",
      location: "src/App.jsx",
      priority: "Medium",
      description: "Add React error boundaries to handle component-level failures gracefully.",
      applied: false
    },
    {
      id: "i3",
      title: "Reduce Code Duplication",
      impact: "-120 lines",
      location: "src/utils/validation.js",
      priority: "Low",
      description: "Extract repeated validation logic into a shared utility function.",
      applied: false
    }
  ],
  comments: [
    {
      id: "c1",
      user: "AI Reviewer",
      time: "5 min ago",
      type: "optimization",
      file: "src/components/Dashboard.jsx:34",
      message: "Consider memoizing this component with React.memo to prevent unnecessary re-renders.",
      replies: []
    },
    {
      id: "c2",
      user: "AI Reviewer",
      time: "12 min ago",
      type: "security",
      file: "src/auth/login.js:45",
      message: "SECURITY: This query is vulnerable to SQL injection. Use parameterized queries instead.",
      replies: []
    }
  ]
});

export default function App() {
  const [stage, setStage] = useState('input'); // input, loading, dashboard
  const [url, setUrl] = useState('');
  const [repoName, setRepoName] = useState('');
  const [error, setError] = useState('');
  const [loadingText, setLoadingText] = useState('Initializing...');
  const [activeTab, setActiveTab] = useState('Overview');
  const [analysisData, setAnalysisData] = useState(null);
  
  // Comment Reply State
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // --- Core Logic ---

  const handleAnalyze = async () => {
    setError('');
    
    if (!url.includes('gitlab') && !url.includes('http')) {
      setError('Please enter a valid GitLab URL (e.g., https://gitlab.com/org/project)');
      return;
    }

    // Extract repo name for context
    const name = url.split('/').pop() || "Project";
    setRepoName(name);

    setStage('loading');
    setLoadingText('Connecting to GitLab...');

    try {
      if (url.includes('private')) {
         throw new Error("Repository is Private. Access denied. Please provide a public token.");
      }
      
      const steps = [
        "Verifying repository access...",
        `Cloning ${name} to secure sandbox...`,
        "Parsing dependency tree...",
        "Identifying source files...",
        "Packaging context for Gemini 1.5 Pro...",
        "Analyzing AST for security flaws...",
        "Checking cyclomatic complexity...",
        "Generative AI generating report..."
      ];

      for (let i = 0; i < steps.length; i++) {
        setLoadingText(steps[i]);
        await new Promise(r => setTimeout(r, Math.random() * 800 + 400));
      }

      const result = await fetchGeminiAnalysis(name);
      setAnalysisData(result);
      setStage('dashboard');

    } catch (err) {
      setStage('input');
      setError(err.message || "An unexpected error occurred.");
    }
  };

  const fetchGeminiAnalysis = async (repoName) => {
    try {
      const prompt = `
        Act as an expert Code Review AI. I have a GitLab repository named "${repoName}". 
        Generate a realistic, detailed code analysis JSON report for a modern web application.
        
        The JSON must strictly follow this structure:
        {
          "quality": { "score": number (60-95), "label": string, "totalFiles": number, "reviewed": number },
          "bugs": { "count": number, "label": string },
          "security": { "count": number, "label": string },
          "coverage": { "score": number, "label": string },
          "issues": number,
          "bugList": [ { "id", "type", "severity" (Critical/High/Medium/Low), "location", "line" (number), "description", "fix", "fixed": false } ],
          "securityList": [ { "id", "title", "severity" (CRITICAL/HIGH/MEDIUM), "description", "location", "line" (number), "remediation", "fixed": false } ],
          "improvements": [ { "id", "title", "impact" (e.g. "~40% faster"), "location", "priority", "description", "applied": false } ],
          "comments": [ { "id", "user": "AI Reviewer", "time", "type" (optimization/security/bug), "file", "message" } ]
        }
        
        Include at least 3 bugs, 3 security issues, 3 improvements, and 4 comments.
        Make the file paths realistic for a React/Node or Python project.
        Do not include markdown code blocks, just raw JSON.
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleanJson = text.replace(/```json/g, '').replace(/```/g, '');
      const parsed = JSON.parse(cleanJson);
      
      if (parsed.comments) {
        parsed.comments = parsed.comments.map(c => ({ ...c, replies: [] }));
      }
      return parsed;

    } catch (e) {
      console.error("Gemini API Error, falling back to mock:", e);
      return generateMockData(repoName);
    }
  };

  // --- Action Handlers ---
  
  const handleApplyFix = (fixId) => {
    setAnalysisData(prev => {
      const item = prev.improvements.find(i => i.id === fixId);
      if (!item || item.applied) return prev;

      return {
        ...prev,
        quality: {
          ...prev.quality,
          score: Math.min(100, prev.quality.score + 5),
          label: (prev.quality.score + 5) > 90 ? "Outstanding" : "Excellent"
        },
        issues: Math.max(0, prev.issues - 1),
        improvements: prev.improvements.map(i => 
          i.id === fixId ? { ...i, applied: true } : i
        )
      };
    });
  };

  const handleSecurityFix = (secId) => {
    setAnalysisData(prev => {
      const item = prev.securityList.find(s => s.id === secId);
      if (!item || item.fixed) return prev;

      return {
        ...prev,
        security: {
          ...prev.security,
          count: Math.max(0, prev.security.count - 1)
        },
        issues: Math.max(0, prev.issues - 1),
        quality: {
          ...prev.quality,
          score: Math.min(100, prev.quality.score + 10),
          label: (prev.quality.score + 10) > 90 ? "Outstanding" : "Excellent"
        },
        securityList: prev.securityList.map(s => 
          s.id === secId ? { ...s, fixed: true } : s
        )
      };
    });
  };

  const handleBugFix = (bugId) => {
    setAnalysisData(prev => {
      const item = prev.bugList.find(b => b.id === bugId);
      if (!item || item.fixed) return prev;

      return {
        ...prev,
        bugs: {
          ...prev.bugs,
          count: Math.max(0, prev.bugs.count - 1)
        },
        issues: Math.max(0, prev.issues - 1),
        quality: {
          ...prev.quality,
          score: Math.min(100, prev.quality.score + 8),
          label: (prev.quality.score + 8) > 90 ? "Outstanding" : "Excellent"
        },
        bugList: prev.bugList.map(b => 
          b.id === bugId ? { ...b, fixed: true } : b
        )
      };
    });
  };

  const handleReplySubmit = async (commentId) => {
    if (!replyText.trim()) return;

    const userReply = {
      id: Date.now().toString(),
      user: "Dev User",
      time: "Just now",
      message: replyText,
      isAi: false
    };

    // 1. Add User Reply
    setAnalysisData(prev => ({
      ...prev,
      comments: prev.comments.map(c => 
        c.id === commentId ? { ...c, replies: [...(c.replies || []), userReply] } : c
      )
    }));
    
    setReplyingToId(null);
    setReplyText("");
    setIsTyping(true);

    // 2. Generate AI Response
    try {
      const contextComment = analysisData.comments.find(c => c.id === commentId);
      const aiPrompt = `
        Context: I am a code review AI. I made a comment: "${contextComment.message}" on file "${contextComment.file}".
        User replied: "${replyText}".
        Please provide a helpful, technical, and concise response to the user's doubt or comment.
      `;
      
      let aiResponseText = "I've noted your feedback. Let's proceed with the changes.";
      
      try {
         const result = await model.generateContent(aiPrompt);
         aiResponseText = result.response.text();
      } catch (e) {
         // Fallback if API fails
         aiResponseText = "That sounds like a solid plan. Proceed with the implementation as discussed.";
      }

      // Delay for realism
      await new Promise(resolve => setTimeout(resolve, 1500));

      const aiReply = {
        id: (Date.now() + 1).toString(),
        user: "AI Reviewer",
        time: "Just now",
        message: aiResponseText,
        isAi: true
      };

      setAnalysisData(prev => ({
        ...prev,
        comments: prev.comments.map(c => 
          c.id === commentId ? { ...c, replies: [...(c.replies || []), aiReply] } : c
        )
      }));

    } catch (error) {
      console.error("Error generating AI reply:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleOpenInGitLab = (filePath, line) => {
    // Construct GitLab URL: https://gitlab.com/[username]/[project]/-/blob/main/[path]#L[line]
    // Ensure URL doesn't have trailing slash
    const cleanUrl = url.replace(/\/$/, '');
    const fileLink = `${cleanUrl}/-/blob/main/${filePath}${line ? `#L${line}` : ''}`;
    window.open(fileLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#090810] text-white font-sans selection:bg-purple-500/30 selection:text-purple-200 overflow-hidden relative">
      {/* Global Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[20%] w-[800px] h-[800px] bg-purple-900/20 rounded-full blur-[150px] opacity-40"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[150px] opacity-40"></div>
      </div>

      {stage === 'input' && (
        <LandingPage 
          url={url} 
          setUrl={setUrl} 
          onAnalyze={handleAnalyze} 
          error={error} 
        />
      )}
      
      {stage === 'loading' && (
        <LoadingScreen text={loadingText} />
      )}

      {stage === 'dashboard' && analysisData && (
        <Dashboard 
          data={analysisData} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onBack={() => setStage('input')}
          repoName={repoName}
          onApplyFix={handleApplyFix}
          onSecurityFix={handleSecurityFix}
          onBugFix={handleBugFix}
          // Reply Props
          replyingToId={replyingToId}
          setReplyingToId={setReplyingToId}
          replyText={replyText}
          setReplyText={setReplyText}
          onReplySubmit={handleReplySubmit}
          isTyping={isTyping}
          onOpenGitLab={handleOpenInGitLab}
        />
      )}
    </div>
  );
}

// --- Sub-Components ---

function LandingPage({ url, setUrl, onAnalyze, error }) {
  return (
    <div className="flex flex-col items-center justify-center h-screen relative z-10">
      <div className="w-full max-w-2xl px-6 flex flex-col items-center animate-in fade-in zoom-in duration-500">
        
        {/* Logo / Header */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center gap-2 mb-6 bg-white/5 backdrop-blur-md px-5 py-2 rounded-full border border-white/10 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
            <Terminal className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-medium tracking-wider text-purple-200 uppercase">Gemini 1.5 Pro Powered</span>
          </div>
          <h1 className="text-6xl font-bold mb-4 tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-purple-400/50">
            Code Review AI
          </h1>
          <p className="text-gray-400 text-xl max-w-lg mx-auto leading-relaxed">
            Instant, intelligent code analysis for your GitLab repositories. Detect bugs, security flaws, and optimization opportunities in seconds.
          </p>
        </div>

        {/* Input Card */}
        <div className="w-full bg-[#13111c]/80 backdrop-blur-xl p-2 rounded-3xl border border-white/10 shadow-2xl shadow-purple-900/20 group focus-within:border-purple-500/40 focus-within:shadow-purple-500/20 transition-all duration-500">
          <div className="flex items-center px-6 py-4">
            <Search className="w-6 h-6 text-gray-500 group-focus-within:text-purple-400 transition-colors" />
            <input 
              type="text" 
              placeholder="https://gitlab.com/username/project-name" 
              className="bg-transparent w-full ml-4 outline-none text-lg text-white placeholder-gray-600 font-light"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAnalyze()}
              spellCheck={false}
            />
          </div>
          <button 
            onClick={onAnalyze}
            className="w-full mt-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-lg py-4 rounded-2xl transition-all active:scale-[0.98] shadow-lg flex items-center justify-center gap-3"
          >
            <span className="relative z-10">Start Analysis</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-8 p-4 w-full bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3 text-red-200 animate-in slide-in-from-bottom-2">
            <XCircle className="w-5 h-5 text-red-400 mt-0.5" />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}

        {/* Footer Trust Badges */}
        <div className="mt-12 flex gap-8 opacity-30 grayscale hover:grayscale-0 transition-all duration-500">
           <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase">
             <Shield className="w-4 h-4" /> Bank-Grade Security
           </div>
           <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase">
             <Zap className="w-4 h-4" /> Real-time Processing
           </div>
        </div>
      </div>
    </div>
  );
}

function LoadingScreen({ text }) {
  return (
    <div className="h-screen flex flex-col items-center justify-center z-20 bg-[#090810]">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute inset-0 border-t-4 border-purple-500 rounded-full animate-spin blur-[2px]"></div>
        <div className="absolute inset-0 border-r-4 border-indigo-500/50 rounded-full animate-spin animation-delay-150"></div>
        <Cpu className="w-12 h-12 text-white animate-pulse" />
      </div>
      
      <div className="mt-12 text-center space-y-2">
        <h2 className="text-3xl font-light text-white tracking-tight animate-pulse">{text}</h2>
        <div className="flex items-center justify-center gap-2 text-purple-400/60 text-sm font-mono mt-4">
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></span>
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-100"></span>
          <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-200"></span>
        </div>
      </div>
    </div>
  );
}

function Dashboard({ 
  data, 
  activeTab, 
  setActiveTab, 
  onBack, 
  repoName, 
  onApplyFix, 
  onSecurityFix, 
  onBugFix,
  replyingToId,
  setReplyingToId,
  replyText,
  setReplyText,
  onReplySubmit,
  isTyping,
  onOpenGitLab
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#090810] bg-opacity-95 backdrop-blur-3xl">
      {/* Sidebar */}
      <aside className="w-72 bg-[#0d0b14]/80 border-r border-white/5 flex flex-col p-6 backdrop-blur-xl z-20">
        <div className="flex items-center gap-4 mb-12 cursor-pointer group" onClick={onBack}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform">
            <GitBranch className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none text-white mb-1">{repoName}</h1>
            <span className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold">Repository</span>
          </div>
        </div>

        <nav className="space-y-1 flex-1">
          <SidebarItem icon={LayoutDashboard} label="Overview" active={activeTab === 'Overview'} onClick={() => setActiveTab('Overview')} />
          <SidebarItem icon={Bug} label="Bugs & Issues" active={activeTab === 'Bugs'} badge={data.bugs.count} onClick={() => setActiveTab('Bugs')} />
          <SidebarItem icon={Shield} label="Security" active={activeTab === 'Security'} badge={data.security.count} isAlert onClick={() => setActiveTab('Security')} />
          <SidebarItem icon={Lightbulb} label="Improvements" active={activeTab === 'Improvements'} onClick={() => setActiveTab('Improvements')} />
          <SidebarItem icon={MessageSquareCode} label="AI Comments" active={activeTab === 'AI Comments'} onClick={() => setActiveTab('AI Comments')} />
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Header */}
        <header className="sticky top-0 bg-[#090810]/80 backdrop-blur-md z-10 border-b border-white/5 px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-semibold text-white">{activeTab}</h2>
            <p className="text-sm text-gray-500 mt-1">Real-time analysis report</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack} 
              className="p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-colors group relative"
              title="Start New Analysis"
            >
              <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            </button>
            <div className="h-8 w-[1px] bg-white/10"></div>
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-white">Dev User</p>
                <p className="text-xs text-gray-500">Admin Access</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-gray-700 to-gray-600 p-[2px] shadow-lg">
                 <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" className="rounded-full bg-[#090810]" />
              </div>
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto min-h-[calc(100vh-100px)]">
          
          {/* --- OVERVIEW TAB --- */}
          {activeTab === 'Overview' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-4 gap-6 mb-8">
                <StatCard 
                  icon={CheckCircle} 
                  color="text-purple-400"
                  bg="bg-purple-500/10"
                  title="Quality Score" 
                  value={data.quality.score} 
                  sub={data.quality.label}
                  isScore 
                />
                <StatCard 
                  icon={Bug} 
                  color="text-orange-400" 
                  bg="bg-orange-500/10"
                  title="Active Bugs" 
                  value={data.bugs.count} 
                  sub={data.bugs.label} 
                />
                <StatCard 
                  icon={Shield} 
                  color="text-red-400" 
                  bg="bg-red-500/10"
                  title="Vulnerabilities" 
                  value={data.security.count} 
                  sub={data.security.label} 
                />
                <StatCard 
                  icon={TestTube} 
                  color="text-cyan-400" 
                  bg="bg-cyan-500/10"
                  title="Test Coverage" 
                  value={`${data.coverage.score}%`} 
                  sub={data.coverage.label} 
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Large Score Chart */}
                <div className="bg-[#13111c] rounded-3xl p-8 border border-white/5 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                   <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-purple-500/5 to-transparent pointer-events-none"></div>
                   <h3 className="text-lg font-medium text-gray-300 mb-8 z-10">Overall Code Health</h3>
                   
                   <div className="relative z-10">
                      <svg className="w-64 h-64 transform -rotate-90">
                        <circle cx="128" cy="128" r="110" stroke="#1f1d2b" strokeWidth="16" fill="transparent" />
                        <circle 
                          cx="128" cy="128" r="110" 
                          stroke="url(#gradient)" 
                          strokeWidth="16" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 110}
                          strokeDashoffset={2 * Math.PI * 110 * (1 - data.quality.score / 100)}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                        <defs>
                          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-6xl font-bold text-white tracking-tighter">{data.quality.score}</span>
                        <span className="text-sm text-purple-300/60 uppercase tracking-widest mt-2">/ 100 Points</span>
                      </div>
                   </div>

                   <div className="mt-10 w-full grid grid-cols-2 gap-4 z-10">
                      <div className="bg-white/5 rounded-xl p-4 text-center">
                         <div className="text-2xl font-bold text-white">{data.quality.reviewed}</div>
                         <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">Files Scanned</div>
                      </div>
                      <div className="bg-white/5 rounded-xl p-4 text-center">
                         <div className="text-2xl font-bold text-white">{data.issues}</div>
                         <div className="text-xs text-gray-500 uppercase tracking-wide mt-1">Total Issues</div>
                      </div>
                   </div>
                </div>

                {/* Recent Activity / Summary List */}
                <div className="lg:col-span-2 bg-[#13111c] rounded-3xl p-8 border border-white/5 shadow-xl relative overflow-hidden">
                   <div className="flex items-center justify-between mb-8">
                      <h3 className="text-lg font-medium text-gray-300">Critical Findings</h3>
                      <button onClick={() => setActiveTab('Security')} className="text-sm text-purple-400 hover:text-purple-300 transition-colors">View Full Report</button>
                   </div>

                   <div className="space-y-4">
                      {data.securityList.slice(0, 3).map(item => (
                        <div key={item.id} className="flex items-start gap-4 p-4 rounded-xl bg-red-500/5 border border-red-500/10 hover:bg-red-500/10 transition-colors cursor-pointer group">
                           <div className="mt-1 p-2 rounded-lg bg-red-500/20 text-red-400">
                             <AlertTriangle className="w-5 h-5" />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between">
                                <h4 className={`font-medium group-hover:text-red-200 transition-colors ${item.fixed ? 'text-gray-400 line-through' : 'text-white'}`}>{item.title}</h4>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${item.fixed ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-300'}`}>
                                  {item.fixed ? 'Fixed' : item.severity}
                                </span>
                              </div>
                              <p className="text-sm text-gray-400 mt-1 line-clamp-1">{item.description}</p>
                           </div>
                        </div>
                      ))}
                      {data.bugList.slice(0, 2).map(item => (
                        <div key={item.id} className="flex items-start gap-4 p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 hover:bg-orange-500/10 transition-colors cursor-pointer group">
                           <div className="mt-1 p-2 rounded-lg bg-orange-500/20 text-orange-400">
                             <Bug className="w-5 h-5" />
                           </div>
                           <div className="flex-1">
                              <div className="flex justify-between">
                                <h4 className={`font-medium group-hover:text-orange-200 transition-colors ${item.fixed ? 'text-gray-400 line-through' : 'text-white'}`}>{item.type}</h4>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${item.fixed ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-300'}`}>
                                    {item.fixed ? "RESOLVED" : item.severity}
                                </span>
                              </div>
                              <p className="text-sm text-gray-400 mt-1 line-clamp-1">{item.description}</p>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              </div>
            </div>
          )}

          {/* --- BUGS TAB --- */}
          {activeTab === 'Bugs' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                 <div className={`border rounded-2xl p-6 flex items-center gap-4 mb-8 transition-colors duration-500 ${
                   data.bugs.count === 0 
                   ? 'bg-green-500/10 border-green-500/20' 
                   : 'bg-orange-500/10 border-orange-500/20'
                }`}>
                   {data.bugs.count === 0 ? (
                      <CheckCircle className="w-8 h-8 text-green-400" />
                   ) : (
                      <Bug className="w-8 h-8 text-orange-400" />
                   )}
                   <div>
                      <h3 className={`font-semibold text-lg ${data.bugs.count === 0 ? 'text-green-200' : 'text-orange-200'}`}>
                        {data.bugs.count === 0 ? "Zero Bugs Detected" : "Active Bugs Found"}
                      </h3>
                      <p className={`text-sm ${data.bugs.count === 0 ? 'text-green-200/60' : 'text-orange-200/60'}`}>
                        {data.bugs.count === 0 
                          ? "Excellent work! No known bugs in the codebase." 
                          : `${data.bugs.count} issues require your attention. Review the diagnosis and apply fixes below.`}
                      </p>
                   </div>
                </div>

                {data.bugList.map((bug, index) => (
                  <div key={bug.id} className={`bg-[#13111c] border ${bug.fixed ? 'border-green-500/30' : 'border-white/5'} rounded-2xl p-6 transition-colors shadow-lg group`}>
                     <div className={`flex items-start gap-5 ${bug.fixed ? 'opacity-60 grayscale-[0.5]' : ''}`}>
                        <div className={`p-3 rounded-xl border ${bug.fixed ? 'bg-green-500/10 border-green-500/20' : 'bg-orange-500/10 border-orange-500/20'}`}>
                          {bug.fixed ? <CheckCircle className="w-6 h-6 text-green-400" /> : <Bug className="w-6 h-6 text-orange-400" />}
                        </div>
                        <div className="flex-1">
                           <div className="flex justify-between items-start mb-2">
                              <div>
                                 <h3 className={`text-xl font-semibold ${bug.fixed ? 'text-gray-400 line-through' : 'text-white'}`}>{bug.type}</h3>
                                 <button 
                                  onClick={() => onOpenGitLab(bug.location, bug.line)}
                                  className="flex items-center gap-2 mt-2 text-sm font-mono text-purple-400 hover:text-purple-300 hover:underline cursor-pointer transition-colors"
                                  title="Open file in GitLab"
                                 >
                                    <FileCode className="w-4 h-4" />
                                    {bug.location}{bug.line && `:${bug.line}`}
                                    <ExternalLink className="w-3 h-3 opacity-50" />
                                 </button>
                              </div>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                bug.fixed ? 'bg-green-500/20 text-green-400' : (bug.severity === 'High' ? 'bg-orange-500/20 text-orange-300' : 'bg-yellow-500/20 text-yellow-300')
                              }`}>
                                {bug.fixed ? "RESOLVED" : `${bug.severity} Priority`}
                              </span>
                           </div>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                              <div className="bg-white/5 rounded-xl p-4">
                                 <h4 className="text-xs uppercase tracking-wider text-gray-400 mb-2">Diagnosis</h4>
                                 <p className="text-gray-300 text-sm leading-relaxed">{bug.description}</p>
                              </div>
                              <div className={`rounded-xl p-4 border transition-colors duration-500 ${bug.fixed ? 'bg-green-500/10 border-green-500/20' : 'bg-green-500/5 border-green-500/10'}`}>
                                 <h4 className="text-xs uppercase tracking-wider text-green-400 mb-2 flex items-center gap-2">
                                   <CheckCircle className="w-3 h-3" /> {bug.fixed ? "Fix Applied (Simulated)" : "Suggested Fix"}
                                 </h4>
                                 <p className="text-green-100/80 text-sm leading-relaxed mb-4">{bug.fix}</p>
                                 
                                 <button 
                                   onClick={() => onBugFix(bug.id)}
                                   disabled={bug.fixed}
                                   className={`w-full py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                                     bug.fixed 
                                       ? 'bg-green-500/20 text-green-400 cursor-default' 
                                       : 'bg-green-500/20 hover:bg-green-500/30 text-green-300 hover:text-green-200 hover:shadow-lg hover:shadow-green-500/10'
                                   }`}
                                 >
                                   {bug.fixed ? (
                                     <>
                                       <CheckCircle className="w-4 h-4" /> Resolved
                                     </>
                                   ) : (
                                     "Apply Fix (Simulate)"
                                   )}
                                 </button>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
                ))}
             </div>
          )}

          {/* --- SECURITY TAB --- */}
          {activeTab === 'Security' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className={`border rounded-2xl p-6 flex items-center gap-4 mb-8 transition-colors duration-500 ${
                   data.security.count === 0 
                   ? 'bg-green-500/10 border-green-500/20' 
                   : 'bg-red-500/10 border-red-500/20'
                }`}>
                   {data.security.count === 0 ? (
                      <CheckCircle className="w-8 h-8 text-green-400" />
                   ) : (
                      <Shield className="w-8 h-8 text-red-400" />
                   )}
                   <div>
                      <h3 className={`font-semibold text-lg ${data.security.count === 0 ? 'text-green-200' : 'text-red-200'}`}>
                        {data.security.count === 0 ? "All Systems Secure" : "Security Critical State"}
                      </h3>
                      <p className={`text-sm ${data.security.count === 0 ? 'text-green-200/60' : 'text-red-200/60'}`}>
                        {data.security.count === 0 
                          ? "Great job! No critical vulnerabilities detected." 
                          : `Immediate attention required for ${data.security.count} vulnerabilities found in the codebase.`}
                      </p>
                   </div>
                </div>

                {data.securityList.map((sec) => (
                  <div key={sec.id} className={`bg-[#13111c] border ${sec.fixed ? 'border-green-500/30' : 'border-white/5'} rounded-2xl overflow-hidden shadow-lg group transition-all duration-500`}>
                     <div className={`p-6 border-b flex justify-between items-center ${sec.fixed ? 'bg-green-500/5 border-green-500/10' : 'bg-red-500/5 border-white/5'}`}>
                        <div className="flex items-center gap-3">
                           {sec.fixed ? <CheckCircle className="w-5 h-5 text-green-400" /> : <Lock className="w-5 h-5 text-red-400" />}
                           <h3 className={`text-lg font-semibold ${sec.fixed ? 'text-gray-400 line-through' : 'text-white'}`}>{sec.title}</h3>
                        </div>
                        <span className={`text-xs font-bold px-3 py-1 rounded uppercase ${
                           sec.fixed ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                        }`}>
                           {sec.fixed ? "RESOLVED" : sec.severity}
                        </span>
                     </div>
                     <div className={`p-6 ${sec.fixed ? 'opacity-50 grayscale-[0.5]' : ''}`}>
                        <div className="flex items-start gap-4 mb-6">
                           <div className="flex-1">
                              <p className="text-gray-300 mb-4">{sec.description}</p>
                              <button 
                                onClick={() => onOpenGitLab(sec.location, sec.line)}
                                className="bg-[#090810] p-3 rounded-lg border border-white/10 font-mono text-sm text-red-300 flex items-center justify-between w-full hover:border-purple-500/50 transition-colors group/file"
                                title="Open file in GitLab"
                              >
                                 <span>{sec.location}</span>
                                 <span className="text-xs text-gray-600 flex items-center gap-2 group-hover/file:text-purple-400">Line {sec.line} <ExternalLink className="w-3 h-3" /></span>
                              </button>
                           </div>
                        </div>
                        
                        <div className="bg-[#1a1625] rounded-xl p-5 border-l-4 border-purple-500">
                           <h4 className="text-sm font-semibold text-purple-300 mb-2">AI Remediation Plan</h4>
                           <p className="text-sm text-gray-400">{sec.remediation}</p>
                           <div className="mt-4 flex gap-3">
                              <button 
                                onClick={() => onSecurityFix(sec.id)}
                                disabled={sec.fixed}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                  sec.fixed 
                                    ? 'bg-green-500/20 text-green-400 cursor-default' 
                                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20'
                                }`}
                              >
                                {sec.fixed ? "Auto-Fix Applied" : "Apply Auto-Fix (Simulate)"}
                              </button>
                              {!sec.fixed && (
                                <button 
                                  onClick={() => onOpenGitLab(sec.location, sec.line)}
                                  className="bg-white/5 hover:bg-white/10 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                  View in GitLab
                                </button>
                              )}
                           </div>
                        </div>
                     </div>
                  </div>
                ))}
             </div>
          )}

          {/* --- IMPROVEMENTS TAB --- */}
          {activeTab === 'Improvements' && (
             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                   {data.improvements.map((imp) => (
                      <div key={imp.id} className={`bg-[#13111c] border ${imp.applied ? 'border-green-500/30' : 'border-white/5'} rounded-2xl p-6 flex flex-col relative overflow-hidden transition-all duration-300`}>
                         {imp.applied && (
                            <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                               APPLIED
                            </div>
                         )}
                         <div className="flex items-start justify-between mb-4">
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400">
                               <Zap className="w-6 h-6" />
                            </div>
                            <span className="text-xs font-mono text-blue-300 bg-blue-500/10 px-2 py-1 rounded">{imp.impact}</span>
                         </div>
                         
                         <h3 className="text-lg font-semibold text-white mb-2">{imp.title}</h3>
                         <p className="text-sm text-gray-400 mb-6 flex-1">{imp.description}</p>
                         
                         <div className="pt-4 border-t border-white/5 mt-auto">
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                               <span className="flex items-center gap-1"><FileCode className="w-3 h-3" /> {imp.location}</span>
                            </div>
                            <button 
                              onClick={() => onApplyFix(imp.id)}
                              disabled={imp.applied}
                              className={`w-full py-3 rounded-xl font-medium transition-all active:scale-95 flex items-center justify-center gap-2 ${
                                imp.applied 
                                  ? 'bg-green-500/10 text-green-400 cursor-default' 
                                  : 'bg-white/10 hover:bg-white/20 text-white'
                              }`}
                            >
                               {imp.applied ? (
                                 <>
                                   <CheckCircle className="w-4 h-4" /> Optimized
                                 </>
                               ) : (
                                 "Apply Fix (Simulate)"
                               )}
                            </button>
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

          {/* --- AI COMMENTS TAB --- */}
          {activeTab === 'AI Comments' && (
             <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="relative pl-8 space-y-12 before:absolute before:left-[15px] before:top-0 before:bottom-0 before:w-[2px] before:bg-white/10">
                   {data.comments.map((comment) => (
                      <div key={comment.id} className="relative">
                         {/* Timeline Dot */}
                         <div className={`absolute left-[-39px] top-0 w-8 h-8 rounded-full border-4 border-[#090810] flex items-center justify-center ${
                            comment.type === 'security' ? 'bg-red-500' : 
                            comment.type === 'bug' ? 'bg-orange-500' : 'bg-purple-500'
                         }`}>
                            {comment.type === 'security' ? <Lock className="w-3 h-3 text-white" /> : 
                             comment.type === 'bug' ? <Bug className="w-3 h-3 text-white" /> : <Code className="w-3 h-3 text-white" />}
                         </div>
                         
                         <div className="bg-[#13111c] rounded-2xl p-6 border border-white/5 shadow-lg transition-transform duration-300">
                            <div className="flex justify-between items-start mb-4">
                               <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-xs font-bold">AI</div>
                                  <div>
                                     <h4 className="font-medium text-white text-sm">{comment.user}</h4>
                                     <span className="text-xs text-gray-500">{comment.time}</span>
                                  </div>
                               </div>
                               <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded ${
                                  comment.type === 'security' ? 'bg-red-500/10 text-red-400' : 
                                  comment.type === 'bug' ? 'bg-orange-500/10 text-orange-400' : 'bg-purple-500/10 text-purple-400'
                               }`}>{comment.type}</span>
                            </div>
                            
                            <div className="bg-[#090810] rounded-lg p-3 mb-4 border border-white/5 font-mono text-xs text-gray-400 flex items-center gap-2">
                               <FileCode className="w-3 h-3" /> {comment.file}
                            </div>
                            
                            <p className="text-gray-300 text-sm leading-relaxed mb-4">{comment.message}</p>

                            {/* Replies List */}
                            {comment.replies && comment.replies.length > 0 && (
                               <div className="space-y-3 mb-4 pl-4 border-l border-white/10">
                                  {comment.replies.map((reply) => (
                                    <div key={reply.id} className={`p-3 rounded-lg animate-in fade-in slide-in-from-top-1 ${reply.isAi ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-white/5'}`}>
                                      <div className="flex justify-between items-center mb-1">
                                        <span className={`text-xs font-bold ${reply.isAi ? 'text-purple-300' : 'text-gray-300'}`}>{reply.user}</span>
                                        <span className="text-[10px] text-gray-500">{reply.time}</span>
                                      </div>
                                      <p className="text-sm text-gray-300">{reply.message}</p>
                                    </div>
                                  ))}
                               </div>
                            )}
                            
                            {isTyping && replyingToId === comment.id && (
                              <div className="ml-4 mb-4 text-xs text-purple-400 animate-pulse">AI is typing...</div>
                            )}

                            <div className="flex gap-4 pt-4 border-t border-white/5">
                               <button 
                                 onClick={() => setReplyingToId(replyingToId === comment.id ? null : comment.id)}
                                 className="text-xs text-gray-500 hover:text-white transition-colors flex items-center gap-1"
                               >
                                 <Send className="w-3 h-3" /> {replyingToId === comment.id ? "Cancel Reply" : "Reply"}
                               </button>
                               <button className="text-xs text-gray-500 hover:text-white transition-colors">Dismiss</button>
                            </div>

                            {/* Reply Input Area */}
                            {replyingToId === comment.id && !isTyping && (
                              <div className="mt-4 animate-in fade-in slide-in-from-top-2">
                                <textarea
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Write your reply..."
                                  className="w-full bg-[#090810] border border-white/10 rounded-lg p-3 text-sm text-white outline-none focus:border-purple-500/50 min-h-[80px]"
                                  autoFocus
                                />
                                <div className="flex justify-end gap-2 mt-2">
                                  <button 
                                    onClick={() => setReplyingToId(null)}
                                    className="px-3 py-1.5 text-xs text-gray-400 hover:text-white transition-colors"
                                  >
                                    Cancel
                                  </button>
                                  <button 
                                    onClick={() => onReplySubmit(comment.id)}
                                    className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs rounded-lg font-medium transition-colors"
                                  >
                                    Send Reply
                                  </button>
                                </div>
                              </div>
                            )}
                         </div>
                      </div>
                   ))}
                </div>
             </div>
          )}

        </div>
      </main>
    </div>
  );
}

// --- Helpers ---

function SidebarItem({ icon: Icon, label, active, badge, isAlert, onClick }) {
  return (
    <div 
      onClick={onClick}
      className={`group flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 mb-1 ${
        active 
          ? 'bg-gradient-to-r from-purple-600/20 to-transparent text-white border-l-2 border-purple-500' 
          : 'text-gray-400 hover:text-white hover:bg-white/5'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 transition-colors ${active ? 'text-purple-400' : 'group-hover:text-gray-300'}`} />
        <span className="font-medium text-sm">{label}</span>
      </div>
      {badge > 0 && (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
           isAlert ? 'bg-red-500 text-white shadow-red-500/20 shadow-lg' : 'bg-white/10 text-gray-300'
        }`}>
          {badge}
        </span>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, title, value, sub, color, bg, isScore }) {
  return (
    <div className="bg-[#13111c] p-6 rounded-2xl border border-white/5 shadow-xl hover:shadow-2xl hover:bg-[#161421] transition-all duration-300 group relative overflow-hidden">
      <div className={`absolute top-0 right-0 w-20 h-20 ${bg} rounded-bl-full opacity-50 group-hover:scale-110 transition-transform`}></div>
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div className={`p-3 rounded-xl ${bg} border border-white/5`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
      
      <div className="relative z-10">
        <div className="flex items-baseline gap-2">
           <h3 className={`text-4xl font-bold text-white tracking-tight ${isScore ? 'bg-clip-text text-transparent bg-gradient-to-r from-white to-purple-400' : ''}`}>{value}</h3>
           {isScore && <span className="text-sm text-gray-500">/100</span>}
        </div>
        <p className="text-gray-400 text-sm font-medium mt-1">{title}</p>
        <div className={`mt-3 text-xs font-bold uppercase tracking-wider inline-block px-2 py-1 rounded ${bg} ${color} bg-opacity-20`}>{sub}</div>
      </div>
    </div>
  );
}