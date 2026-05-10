import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { GitCompare, Zap, LogOut, HistoryIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { AuthDialog } from "@/components/AuthDialog";
import CodeEditor from "@/components/CodeEditor";
import ResultPanel from "@/components/ResultPanel";
import { analyzeCode, type AnalysisResult } from "@/lib/python-analyzer";
import { analysisSupabase } from "@/lib/supabase-client";
import { toast } from "@/components/ui/use-toast";

const SAMPLE_1 = `def calculate_average(numbers):
    total = 0
    count = 0
    for num in numbers:
        total = total + num
        count = count + 1
    average = total / count
    return average

result = calculate_average([10, 20, 30, 40])
print(result)`;

const SAMPLE_2 = `def compute_mean(data):
    s = 0
    n = 0
    for x in data:
        s = s + x
        n = n + 1
    mean = s / n
    return mean

output = compute_mean([10, 20, 30, 40])
print(output)`;

const Index = () => {
  const navigate = useNavigate();
  const { user, logout, isLoading } = useAuth();
  const [code1, setCode1] = useState("");
  const [code2, setCode2] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");

  // Load previous analysis if navigating back from dashboard
  useEffect(() => {
    const savedAnalysis = localStorage.getItem('selectedAnalysis');
    if (savedAnalysis) {
      try {
        const analysis = JSON.parse(savedAnalysis);
        setCode1(analysis.code1);
        setCode2(analysis.code2);
        // Recreate result from saved analysis
        const reconstructedResult: AnalysisResult = {
          similarity: analysis.similarity,
          normalizedCode1: "",
          normalizedCode2: "",
          structuralTokens1: [],
          structuralTokens2: [],
          astSequence1: [],
          astSequence2: [],
          verdict: analysis.similarity >= 70 ? 'plagiarized' : analysis.similarity >= 40 ? 'suspicious' : 'original',
        };
        setResult(reconstructedResult);
        // Clear the stored analysis
        localStorage.removeItem('selectedAnalysis');
      } catch (error) {
        console.error('Error loading saved analysis:', error);
      }
    }
  }, []);

  const handleAnalyze = () => {
    if (!code1.trim() || !code2.trim()) return;
    setAnalyzing(true);
    setTimeout(() => {
      const res = analyzeCode(code1, code2);
      setResult(res);
      setAnalyzing(false);
    }, 800);
  };

  const handleSave = async () => {
    if (!result || !user) return;
    
    setSaving(true);
    try {
      // Ensure user profile exists before saving
      await analysisSupabase.createUserProfile(user.id, user.email || '', user.username || '');
      
      // Save the analysis
      const { error } = await analysisSupabase.save(
        user.id,
        code1,
        code2,
        result.similarity,
        {
          tokenSimilarity: Math.round((result.structuralTokens1.length && result.structuralTokens2.length ? 
            (2 * Math.min(result.structuralTokens1.length, result.structuralTokens2.length)) / 
            (result.structuralTokens1.length + result.structuralTokens2.length) : 0) * 100),
          structureSimilarity: Math.round((result.astSequence1.length && result.astSequence2.length ? 
            (2 * Math.min(result.astSequence1.length, result.astSequence2.length)) / 
            (result.astSequence1.length + result.astSequence2.length) : 0) * 100),
          logicMatch: result.similarity >= 70,
        }
      );

      if (error) {
        toast({
          title: "Error",
          description: error || "Failed to save analysis",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Success",
          description: "Analysis saved to your history!",
        });
      }
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save analysis",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    setCode1("");
    setCode2("");
    setResult(null);
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
  };

  const loadSamples = () => {
    setCode1(SAMPLE_1);
    setCode2(SAMPLE_2);
    setResult(null);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <GitCompare className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold font-display text-foreground">CodeLens</h1>
              <p className="text-xs text-muted-foreground font-mono">AST-based plagiarism detection</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={loadSamples} 
              className="text-xs font-mono text-muted-foreground hover:text-primary transition-colors"
            >
              Load sample →
            </button>
            {user ? (
              <div className="flex items-center gap-3 border-l border-border pl-3">
                <div className="text-xs">
                  <p className="font-medium text-foreground">{user.username}</p>
                  <p className="text-muted-foreground">{user.email}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/dashboard")}
                  title="View history"
                >
                  <HistoryIcon className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <div className="flex gap-2 border-l border-border pl-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setAuthMode("login");
                    setShowAuthDialog(true);
                  }}
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    setAuthMode("register");
                    setShowAuthDialog(true);
                  }}
                >
                  Sign Up
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="container py-8 space-y-8">
        {/* Hero */}
        <motion.div
          className="text-center space-y-3"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="text-3xl font-bold font-display text-foreground">
            Detect logic copying,<br />
            <span className="text-primary">not just text.</span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto">
            Normalizes variables, builds structural ASTs, and compares logic — catches plagiarism even when names change.
          </p>
        </motion.div>

        {/* Editors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <CodeEditor
            value={code1}
            onChange={(v) => { setCode1(v); setResult(null); }}
            label="file_1.py"
            placeholder="Paste first Python program here..."
          />
          <CodeEditor
            value={code2}
            onChange={(v) => { setCode2(v); setResult(null); }}
            label="file_2.py"
            placeholder="Paste second Python program here..."
          />
        </div>

        {/* Analyze Button */}
        <div className="flex justify-center gap-3">
          <Button
            onClick={handleAnalyze}
            disabled={!code1.trim() || !code2.trim() || analyzing}
            size="lg"
            className="font-mono gap-2 px-8"
          >
            <Zap className="w-4 h-4" />
            {analyzing ? "Analyzing..." : "Compare Structure"}
          </Button>
          {user && result && (
            <Button
              onClick={handleSave}
              disabled={saving}
              variant="outline"
              size="lg"
              className="font-mono"
            >
              {saving ? "Saving..." : "Save to History"}
            </Button>
          )}
        </div>

        {/* Results */}
        {result && <ResultPanel result={result} />}
      </main>

      <AuthDialog
        isOpen={showAuthDialog}
        onClose={() => setShowAuthDialog(false)}
        mode={authMode}
      />
    </div>
  );
};

export default Index;
