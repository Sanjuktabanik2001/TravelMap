import { motion } from 'framer-motion';

interface Props {
  text: string;
}

export function StreamingText({ text }: Props) {
  const parsed = (() => {
    try {
      const m = text.match(/"reply"\s*:\s*"([^"]*)"/);
      return m ? m[1] : text;
    } catch {
      return text;
    }
  })();

  return (
    <div className="rounded-lg bg-accent/50 px-4 py-3 text-sm max-w-[85%]">
      <p className="whitespace-pre-wrap leading-relaxed">
        {parsed}
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.7 }}
          className="inline-block w-0.5 h-4 bg-primary ml-0.5 align-text-bottom"
        />
      </p>
    </div>
  );
}
