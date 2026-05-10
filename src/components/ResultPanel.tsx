import { motion } from "framer-motion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AnalysisResult } from "@/lib/python-analyzer";
import SimilarityGauge from "./SimilarityGauge";

interface ResultPanelProps {
  result: AnalysisResult;
}

const ResultPanel = ({ result }: ResultPanelProps) => {
  return (
    <motion.div
      className="card-glass p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="flex-shrink-0">
          <SimilarityGauge score={result.similarity} verdict={result.verdict} />
        </div>

        <div className="flex-1 min-w-0">
          <Tabs defaultValue="normalized" className="w-full">
            <TabsList className="bg-muted w-full justify-start">
              <TabsTrigger value="normalized" className="font-mono text-xs">Normalized</TabsTrigger>
              <TabsTrigger value="ast" className="font-mono text-xs">AST Structure</TabsTrigger>
              <TabsTrigger value="tokens" className="font-mono text-xs">Tokens</TabsTrigger>
            </TabsList>

            <TabsContent value="normalized" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-muted-foreground font-mono mb-2 block">File 1 — Normalized</span>
                  <pre className="code-editor text-xs overflow-auto max-h-64">{result.normalizedCode1}</pre>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground font-mono mb-2 block">File 2 — Normalized</span>
                  <pre className="code-editor text-xs overflow-auto max-h-64">{result.normalizedCode2}</pre>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ast" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-muted-foreground font-mono mb-2 block">File 1 — AST Sequence</span>
                  <pre className="code-editor text-xs overflow-auto max-h-64">
                    {result.astSequence1.join('\n')}
                  </pre>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground font-mono mb-2 block">File 2 — AST Sequence</span>
                  <pre className="code-editor text-xs overflow-auto max-h-64">
                    {result.astSequence2.join('\n')}
                  </pre>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tokens" className="mt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[result.structuralTokens1, result.structuralTokens2].map((tokens, i) => (
                  <div key={i}>
                    <span className="text-xs text-muted-foreground font-mono mb-2 block">File {i + 1} — Tokens</span>
                    <div className="code-editor overflow-auto max-h-64 flex flex-wrap gap-1">
                      {tokens.filter(t => t.type !== 'INDENT').map((t, j) => (
                        <span key={j} className="inline-block px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground text-xs font-mono">
                          {t.type}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </motion.div>
  );
};

export default ResultPanel;
