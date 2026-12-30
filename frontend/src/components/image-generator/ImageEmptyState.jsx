import { ImagePlus, WandSparkles } from 'lucide-react';
import { Sparkle } from '../icons.jsx';

export default function ImageEmptyState() {
  return (
    <div className="ig-empty-state">
      <div className="pg-empty-visual" aria-hidden="true">
        <Sparkle size={18} color="#2684FF" className="pg-empty-sparkle e1" />
        <Sparkle size={12} color="#FFB800" className="pg-empty-sparkle e2" />
        <Sparkle size={14} color="#4D8FFF" className="pg-empty-sparkle e3" />
        <span className="pg-empty-badge-icon"><ImagePlus size={32} color="#fff" /></span>
        <span className="pg-empty-wand"><WandSparkles size={21} color="#fff" /></span>
      </div>
      <h3 className="pg-font-head mt-5 text-[18px] font-bold text-[#07194F]">Your generated image will appear here</h3>
      <p className="mt-2 max-w-[440px] text-[14px] leading-relaxed text-[#5B6B8C]">
        Describe your image above, pick a platform and size, then press{' '}
        <strong className="font-semibold text-[#24365E]">Generate Image</strong> and your creation will be
        previewed right here.
      </p>
    </div>
  );
}
