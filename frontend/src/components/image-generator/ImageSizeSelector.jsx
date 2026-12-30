import { IMAGE_SIZES } from './imageSizes.js';

function ShapeIcon({ shape }) {
  return <span className={`ig-size-shape ig-size-shape-${shape}`} aria-hidden="true" />;
}

export default function ImageSizeSelector({ value, onChange }) {
  return (
    <div>
      <span className="pg-label" id="image-size-label">
        4. Image Size <span className="text-[#F43F5E]" aria-hidden="true">*</span>
      </span>
      <div className="flex gap-2.5" role="radiogroup" aria-labelledby="image-size-label">
        {IMAGE_SIZES.map((size) => {
          const selected = size.value === value;
          return (
            <button
              key={size.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={`${size.label} (${size.sub})`}
              onClick={() => onChange(size.value)}
              className={`ig-size-option ${selected ? 'is-selected' : ''}`}
            >
              <ShapeIcon shape={size.shape} />
              <span className="leading-none">
                <span className="block text-[14.5px] font-bold text-[#24365E]">{size.label}</span>
                <span className="mt-0.5 block text-[10.5px] font-medium text-[#93A7D9]">{size.sub}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
