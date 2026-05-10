import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { analysisSupabase } from '@/lib/supabase-client';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Loader2, Trash2, Eye, ArrowLeft, LogOut, GitCompare } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';

interface Analysis {
  id: string;
  similarity: number;
  code1: string;
  code2: string;
  details: {
    tokenSimilarity: number;
    structureSimilarity: number;
    logicMatch: boolean;
  };
  created_at: string;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHistory = async () => {
    if (!user) return;
    
    setLoading(true);
    setError('');
    const { data, error: err } = await analysisSupabase.getHistory(user.id);
    if (err) {
      setError(err);
    } else if (data && Array.isArray(data)) {
      setAnalyses(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchHistory();
  }, [user, navigate]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this analysis?')) return;
    const { error } = await analysisSupabase.delete(id);
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
    } else {
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      toast({
        title: 'Deleted',
        description: 'Analysis has been removed from your history.',
      });
    }
  };

  const handleLogout = () => {
    logout();
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out.',
    });
    navigate('/');
  };

  const handleViewAnalysis = (analysis: Analysis) => {
    // Store analysis in localStorage temporarily
    localStorage.setItem('selectedAnalysis', JSON.stringify(analysis));
    navigate('/');
  };

  const getVerdict = (similarity: number) => {
    if (similarity >= 70) return { label: 'Plagiarism', variant: 'destructive' as const };
    if (similarity >= 40) return { label: 'Suspicious', variant: 'default' as const };
    return { label: 'Original', variant: 'outline' as const };
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Please login to view this page.</p>
      </div>
    );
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
              <p className="text-xs text-muted-foreground font-mono">Analysis History</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
              className="gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Analyzer
            </Button>
            <div className="text-xs border-l border-border pl-3">
              <p className="font-medium text-foreground">{user.username}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="p-4 bg-destructive/10 border border-destructive/30 rounded-md">
            <p className="text-sm text-destructive">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={fetchHistory}
            >
              Try Again
            </Button>
          </div>
        ) : analyses.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No analyses yet. Create one to get started!
            </p>
            <Button onClick={() => navigate('/')}>Go to Analyzer</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold mb-1">Your Analysis History</h2>
              <p className="text-sm text-muted-foreground">{analyses.length} analysis(es) saved</p>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Similarity</TableHead>
                  <TableHead>Verdict</TableHead>
                  <TableHead>Structure</TableHead>
                  <TableHead>Tokens</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analyses.map((analysis) => {
                  const verdict = getVerdict(analysis.similarity);
                  return (
                    <TableRow key={analysis.id}>
                      <TableCell className="font-mono text-sm font-semibold">
                        {analysis.similarity.toFixed(1)}%
                      </TableCell>
                      <TableCell>
                        <Badge variant={verdict.variant}>{verdict.label}</Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {analysis.details.structureSimilarity.toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {analysis.details.tokenSimilarity.toFixed(1)}%
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(analysis.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewAnalysis(analysis)}
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(analysis.id)}
                            title="Delete"
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
