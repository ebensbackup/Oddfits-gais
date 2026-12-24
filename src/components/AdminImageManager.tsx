import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  ImagePlus,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { STUDIO_ASSET_OPTIONS } from '../data/seedData';
import { getDirectImageLinkHint, isValidImageUrl } from '../utils/commerce';
import { SafeImage } from './SafeImage';

interface ProductPhotosManagerProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export function ProductPhotosManager({
  images,
  onChange,
  maxImages = 8,
}: ProductPhotosManagerProps) {
  const [urlInput, setUrlInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setInputError('Paste a photo link first.');
      return;
    }
    if (images.length >= maxImages) {
      setInputError(`Maximum of ${maxImages} photos per product.`);
      return;
    }
    if (!isValidImageUrl(trimmed)) {
      setInputError('Photo link must start with https:// or /.');
      return;
    }
    const hostHint = getDirectImageLinkHint(trimmed);
    if (hostHint) {
      setInputError(hostHint);
      return;
    }
    if (images.includes(trimmed)) {
      setInputError('That photo is already added.');
      return;
    }
    onChange([...images, trimmed]);
    setUrlInput('');
    setInputError(null);
  };

  const handleMakeCover = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    const selected = images[index];
    onChange([selected, ...images.filter((_, idx) => idx !== index)]);
  };

  const handleRemove = (index: number) => {
    onChange(images.filter((_, idx) => idx !== index));
  };

  const handlePickStudio = (url: string) => {
    if (images.includes(url)) return;
    if (images.length >= maxImages) {
      setInputError(`Maximum of ${maxImages} photos per product.`);
      return;
    }
    onChange([...images, url]);
    setInputError(null);
  };

  return (
    <div className="space-y-3 rounded-[18px] border border-[#0D0D0D]/12 bg-white/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/70 font-semibold">
          Product Photos ({images.length}/{maxImages})
        </span>
        {images.length > 0 && (
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#0D0D0D]/45">
            First photo = Cover
          </span>
        )}
      </div>

      {/* Live Preview Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative rounded-[12px] overflow-hidden border border-[#0D0D0D]/15 bg-[#EAE4D7] aspect-[4/5]"
            >
              <SafeImage
                src={url}
                alt={`Product photo ${idx + 1}`}
                className="w-full h-full object-cover"
                fallbackLabel="Invalid Link"
              />
              {idx === 0 && (
                <span className="absolute top-1.5 left-1.5 rounded-[6px] bg-[#0D0D0D]/85 text-[#F5F2EB] font-mono text-[9px] font-bold uppercase tracking-[0.1em] px-1.5 py-0.5">
                  Cover
                </span>
              )}
              <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => handleMakeCover(idx)}
                    aria-label={`Make photo ${idx + 1} cover`}
                    title="Make cover photo"
                    className="w-7 h-7 rounded-[8px] bg-[#0D0D0D]/80 text-white flex items-center justify-center hover:bg-[#E83D1F] transition-colors"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  aria-label={`Remove photo ${idx + 1}`}
                  title="Remove photo"
                  className="w-7 h-7 rounded-[8px] bg-[#0D0D0D]/80 text-white flex items-center justify-center hover:bg-[#E83D1F] transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[12px] border border-dashed border-[#0D0D0D]/25 bg-[#F5F2EB] px-4 py-6 text-center">
          <ImagePlus className="w-6 h-6 text-[#E83D1F] mx-auto mb-1.5" />
          <p className="text-xs text-[#0D0D0D]/70 font-medium">
            No photos added yet. Paste a link below or pick from the Studio Library.
          </p>
        </div>
      )}

      {/* Single-line Add Photo Link Input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="url"
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            if (inputError) setInputError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Paste direct photo link (https://...)"
          className="flex-1 min-w-0 rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2.5 text-xs font-mono focus:outline-none focus:border-[#E83D1F]"
        />
        <button
          type="button"
          onClick={handleAddUrl}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-[#0D0D0D] text-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#E83D1F] transition-colors min-h-[40px]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Photo</span>
        </button>
      </div>

      {inputError && (
        <p className="text-xs font-medium text-[#E83D1F] leading-snug">{inputError}</p>
      )}

      {/* Free Phone Upload Guide */}
      <div className="rounded-[12px] bg-[#F5F2EB] border border-[#0D0D0D]/10 p-3 text-xs text-[#0D0D0D]/75 leading-relaxed">
        <p className="font-semibold text-[#0D0D0D] mb-1">
          Adding photos from your phone (free):
        </p>
        <p className="mb-2">
          Upload your photo on ImgBB or Postimages, copy the <strong>Direct link</strong> (starts with{' '}
          <span className="font-mono text-[11px]">https://i.ibb.co/</span> or{' '}
          <span className="font-mono text-[11px]">https://i.postimg.cc/</span>), then paste it above.
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href="https://imgbb.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[8px] border border-[#0D0D0D]/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0D0D0D] hover:border-[#E83D1F]"
          >
            <span>Open ImgBB</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://postimages.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-[8px] border border-[#0D0D0D]/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#0D0D0D] hover:border-[#E83D1F]"
          >
            <span>Open Postimages</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Collapsible Visual Studio Library */}
      <div>
        <button
          type="button"
          onClick={() => setShowLibrary((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D0D0D]/75 hover:text-[#E83D1F] transition-colors py-1"
        >
          <span>{showLibrary ? 'Hide' : 'Browse'} Studio Library ({STUDIO_ASSET_OPTIONS.length})</span>
          {showLibrary ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showLibrary && (
          <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
            {STUDIO_ASSET_OPTIONS.map((opt) => {
              const added = images.includes(opt.url);
              return (
                <button
                  key={opt.url}
                  type="button"
                  disabled={added}
                  onClick={() => handlePickStudio(opt.url)}
                  className={`text-left rounded-[10px] overflow-hidden border transition-all ${
                    added
                      ? 'border-[#E83D1F] opacity-55 cursor-default'
                      : 'border-[#0D0D0D]/15 bg-white hover:border-[#E83D1F]'
                  }`}
                >
                  <div className="aspect-square bg-[#EAE4D7] overflow-hidden">
                    <SafeImage
                      src={opt.url}
                      alt={opt.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="p-1.5 text-[10px] font-medium leading-tight text-[#0D0D0D] line-clamp-2">
                    {added ? 'Added' : opt.label}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

interface SingleImageManagerProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
}

export function SingleImageManager({
  label,
  value,
  onChange,
}: SingleImageManagerProps) {
  const [showLibrary, setShowLibrary] = useState(false);
  const hostHint = getDirectImageLinkHint(value);

  return (
    <div className="space-y-2.5 rounded-[16px] border border-[#0D0D0D]/12 bg-white/60 p-3.5">
      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#0D0D0D]/70 font-semibold block">
        {label}
      </span>

      <div className="flex items-start gap-3">
        <div className="w-16 h-20 shrink-0 rounded-[10px] overflow-hidden border border-[#0D0D0D]/15 bg-[#EAE4D7]">
          <SafeImage src={value} alt={label} className="w-full h-full object-cover" fallbackLabel="No Img" />
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <input
            type="text"
            required
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://i.ibb.co/... or /src/assets/..."
            className="w-full rounded-[10px] bg-white border border-[#0D0D0D]/20 px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#E83D1F]"
          />
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => setShowLibrary((prev) => !prev)}
              className="inline-flex items-center gap-1 font-semibold text-[#0D0D0D]/80 hover:text-[#E83D1F]"
            >
              <span>{showLibrary ? 'Hide' : 'Pick'} Studio Photo</span>
              {showLibrary ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <a
              href="https://imgbb.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#0D0D0D]/60 hover:text-[#E83D1F]"
            >
              <span>Upload on ImgBB</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          {hostHint && (
            <p className="text-[11px] font-medium text-[#E83D1F] leading-snug">{hostHint}</p>
          )}
        </div>
      </div>

      {showLibrary && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pt-1 pr-1">
          {STUDIO_ASSET_OPTIONS.map((opt) => (
            <button
              key={opt.url}
              type="button"
              onClick={() => {
                onChange(opt.url);
                setShowLibrary(false);
              }}
              className={`text-left rounded-[10px] overflow-hidden border transition-all ${
                value === opt.url
                  ? 'border-[#E83D1F] ring-1 ring-[#E83D1F]'
                  : 'border-[#0D0D0D]/15 bg-white hover:border-[#E83D1F]'
              }`}
            >
              <div className="aspect-square bg-[#EAE4D7] overflow-hidden">
                <SafeImage src={opt.url} alt={opt.label} className="w-full h-full object-cover" />
              </div>
              <p className="p-1 text-[10px] font-medium leading-tight text-[#0D0D0D] line-clamp-2">
                {opt.label}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
