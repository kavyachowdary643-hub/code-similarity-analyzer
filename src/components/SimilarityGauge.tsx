import { motion } from "framer-motion";

interface SimilarityGaugeProps {
  score: number;
  verdict: 'original' | 'suspicious' | 'plagiarized';
}

const SimilarityGauge = ({ score, verdict }: SimilarityGaugeProps) => {
  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (score / 100) * circumference;

  const verdictConfig = {
    original: { label: "Original", color: "text-success", stroke: "hsl(160, 60%, 45%)" },
    suspicious: { label: "Suspicious", color: "text-warning", stroke: "hsl(40, 90%, 50%)" },
    plagiarized: { label: "Plagiarism Detected", color: "text-danger", stroke: "hsl(0, 70%, 55%)" },
  };

  const config = verdictConfig[verdict];

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="70" fill="none" stroke="hsl(220, 15%, 18%)" strokeWidth="8" />
          <motion.circle
            cx="80" cy="80" r="70" fill="none"
            stroke={config.stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-4xl font-bold font-display score-glow text-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {score}%
          </motion.span>
          <span className="text-xs text-muted-foreground font-mono">similarity</span>
        </div>
      </div>
      <motion.div
        className={`text-lg font-semibold font-display ${config.color}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        {config.label}
      </motion.div>
    </div>
  );
};

export default SimilarityGauge;
