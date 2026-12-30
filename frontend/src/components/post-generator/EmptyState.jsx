import { PenLine, WandSparkles } from 'lucide-react';
import { Sparkle } from '../icons.jsx';

const STEPS = ['Enter your topic', 'Pick platform & tone', 'Generate your post'];

export default function EmptyState() {
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center sm:py-12">
      <div className="pg-empty-visual" aria-hidden="true">
        <Sparkle size={18} color="#2684FF" className="pg-empty-sparkle e1" />
        <Sparkle size={12} color="#FFB800" className="pg-empty-sparkle e2" />
        <Sparkle size={14} color="#4D8FFF" className="pg-empty-sparkle e3" />
        <span className="pg-empty-badge-icon"><PenLine size={30} color="#fff" /></span>
        <span className="pg-empty-wand"><WandSparkles size={22} color="#fff" /></span>
      </div>
      <h3 className="pg-font-head mt-6 text-[19px] font-bold text-[#07194F]">Your post will appear here</h3>
      <p className="mt-2 max-w-[420px] text-[14px] leading-relaxed text-[#5B6B8C]">
        Enter a topic above, choose your platform, post length and tone — then press{' '}
        <strong className="font-semibold text-[#24365E]">Generate Post</strong> and your ready-to-share
        post will be previewed right here.
      </p>
      <ol className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {STEPS.map((step, i) => (
          <li key={step} className="pg-empty-chip">
            <span className="pg-empty-chip-num">{i + 1}</span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
