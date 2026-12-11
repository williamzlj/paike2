import { useState } from 'react';

interface NumberFieldProps {
  value: number;
  defaultValue: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 输入框宽度（px） */
  width?: number;
}

/**
 * 数字输入框：聚焦时在上方浮出滑动条和“恢复默认”按钮，失焦后收起。
 * 用于设置面板里的所有数值项。
 */
const NumberField = ({ value, defaultValue, onChange, min = 0, max = 300, step = 1, width = 64 }: NumberFieldProps) => {
  const [showSlider, setShowSlider] = useState(false);

  const clamp = (raw: number) => Math.max(min, Math.min(max, Number.isNaN(raw) ? min : raw));

  return (
    <div
      className="relative inline-flex"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setShowSlider(false);
      }}
    >
      {showSlider && (
        <div className="absolute bottom-full left-0 mb-2 z-50 flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-2.5 py-2 shadow-lg">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(clamp(parseInt(e.target.value, 10)))}
            className="w-32 accent-amber-500"
          />
          <button
            type="button"
            onClick={() => onChange(defaultValue)}
            className="flex h-6 w-6 items-center justify-center rounded border border-gray-300 text-xs text-gray-500 hover:border-amber-400 hover:text-amber-600"
            title={`恢复默认值（${defaultValue}px）`}
          >
            ↺
          </button>
        </div>
      )}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ width: `${width}px` }}
        onFocus={() => setShowSlider(true)}
        onChange={(e) => {
          const next = parseInt(e.target.value, 10);
          if (!Number.isNaN(next)) onChange(clamp(next));
        }}
        className="rounded border border-gray-300 px-2 py-1 text-sm focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
      />
    </div>
  );
};

export default NumberField;
