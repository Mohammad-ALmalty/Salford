import React, { useId, useState } from 'react';
import { Upload } from 'lucide-react';
import { apiService } from '../../services/apiService';
import { errorMessage, SERVER_URL } from '../../api/client';

export const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div {...props} className={`bg-white border border-[#E2E8F0] rounded-2xl shadow-sm ${className}`}>
    {children}
  </div>
);

export const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  className = "",
  type = "button",
  disabled = false,
  ariaLabel
}: { 
  children: React.ReactNode, 
  onClick?: () => void, 
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost',
  className?: string,
  type?: "button" | "submit" | "reset",
  disabled?: boolean,
  ariaLabel?: string
}) => {
  const variants = {
    primary: 'bg-[#3B82F6] text-white hover:bg-blue-600',
    secondary: 'bg-white text-[#475569] border border-[#E2E8F0] hover:bg-slate-50',
    danger: 'bg-rose-500 text-white hover:bg-rose-600',
    ghost: 'bg-transparent text-slate-500 hover:bg-slate-100',
  };

  return (
    <button 
      type={type}
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export const Input = ({ label, ...props }: any) => (
  <div className="space-y-1.5 flex-1 text-left">
    {label && <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">{label}</label>}
    <input 
      {...props} 
      className="w-full px-4 py-2.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all text-[#1E293B]"
    />
  </div>
);

export const Select = ({ label, options, ...props }: any) => (
  <div className="space-y-1.5 flex-1 text-left">
    {label && <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">{label}</label>}
    <select 
      {...props} 
      className="w-full px-4 py-2.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all bg-white text-[#1E293B]"
    >
      {options.map((opt: any) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

export const Checkbox = ({ label, checked, onChange }: { label: string, checked: boolean, onChange: (checked: boolean) => void }) => (
  <label className="flex items-center gap-2 cursor-pointer">
    <input type="checkbox" className="w-4 h-4 accent-[#3B82F6]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span className="text-sm font-medium text-[#475569]">{label}</span>
  </label>
);

/** رابط أو رفع ملف من الجهاز. القيم التي تبدأ بـ local: صور مدمجة داخل التطبيق */
export const MediaInput = ({ label, value, onChange, kind = 'image', required = false }: {
  label: string, value: string, onChange: (value: string) => void, kind?: 'image' | 'video', required?: boolean
}) => {
  const id = useId();
  const [uploading, setUploading] = useState(false);
  const preview = kind === 'image' && /^(\/|https?:)/.test(value) ? (value.startsWith('/') ? SERVER_URL + value : value) : null;

  const upload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await apiService.uploadFile(file));
    } catch (error) {
      alert(errorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-1.5 text-left min-w-0">
      <label htmlFor={id} className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">{label}</label>
      <div className="flex gap-2">
        {preview && <img src={preview} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />}
        <input
          id={id}
          value={value}
          required={required}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL or upload"
          className="w-full min-w-0 px-4 py-2.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] text-[#1E293B]"
        />
        <label title={`Upload ${kind}`} className="shrink-0 w-11 h-11 flex items-center justify-center rounded-xl border border-[#E2E8F0] cursor-pointer hover:bg-slate-50 focus-within:ring-2 focus-within:ring-[#3B82F6]/40">
          {uploading ? <span className="w-4 h-4 border-2 border-[#3B82F6] border-t-transparent rounded-full animate-spin" /> : <Upload className="w-4 h-4 text-[#475569]" />}
          <input
            type="file"
            className="sr-only"
            aria-label={`Upload ${label}`}
            accept={kind === 'image' ? 'image/png,image/jpeg,image/webp,image/gif' : 'video/mp4,video/webm'}
            disabled={uploading}
            onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }}
          />
        </label>
      </div>
    </div>
  );
};
