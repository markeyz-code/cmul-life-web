import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RotateCcw, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import type { AvatarConfig } from '@cmul/shared';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Modal } from '../ui';
import { PORTRAIT_NOTICE, removePortrait, savePortrait } from '../../lib/portrait';
import { toast } from '../../store/toast';

const MAX_FILE_BYTES = 8 * 1024 * 1024;

export function PortraitChooser({
  userId,
  avatar,
  portrait,
  onChange,
  compact = false,
}: {
  userId: string;
  avatar: AvatarConfig;
  portrait: string | null;
  onChange: (dataUrl: string | null) => void;
  compact?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const [source, setSource] = useState<HTMLImageElement | null>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!source || !previewRef.current) return;
    drawCrop(previewRef.current, source, 280, zoom, offsetX, offsetY);
  }, [source, zoom, offsetX, offsetY, open]);

  const pickFile = (file: File | undefined) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      toast('Use a JPEG, PNG or WebP photo', 'warning', 'SVG and animated files are not accepted for the portrait cropper.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast('Photo is too large', 'warning', 'Choose an image under 8 MB. The cropper reduces it before saving.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        setSource(image);
        setZoom(1);
        setOffsetX(0);
        setOffsetY(0);
        setOpen(true);
      };
      image.onerror = () => toast('Could not open that image', 'error');
      image.src = String(reader.result);
    };
    reader.onerror = () => toast('Could not read that file', 'error');
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!source) return;
    setBusy(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 320;
      drawCrop(canvas, source, 320, zoom, offsetX, offsetY);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
      savePortrait(userId, dataUrl);
      onChange(dataUrl);
      setOpen(false);
      setSource(null);
      toast('Portrait saved on this device', 'success', 'It will not appear to other players or be uploaded to the server.');
    } catch {
      toast('Could not save the portrait', 'error', 'Your browser may have blocked local storage. The procedural avatar is still available.');
    } finally {
      setBusy(false);
    }
  };

  const remove = () => {
    removePortrait(userId);
    onChange(null);
    setOpen(false);
    setSource(null);
    toast('Local portrait removed', 'info', 'Your procedural avatar is back.');
  };

  return (
    <div className={compact ? 'space-y-2' : 'rounded-2xl border-2 border-ink bg-cream p-3'}>
      <div className="flex items-start gap-3">
        <div className="relative">
          <Avatar avatar={avatar} portrait={portrait} size={compact ? 56 : 74} frame />
          <span className="absolute -bottom-1 -right-1 rounded-full border border-ink bg-sun px-1 py-0.5 text-[8px]" aria-hidden>📷</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm uppercase">Photo portrait <span className="font-mono text-[8px] normal-case text-ink/40">(optional)</span></p>
          <p className="mt-1 text-[10px] leading-relaxed text-ink/55">
            Add your own photo and crop it to a face portrait. It stays in this browser only.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Button type="button" size="sm" variant="sun" onClick={() => fileRef.current?.click()} iconLeft={<Upload className="h-3.5 w-3.5" />}>
              {portrait ? 'Change photo' : 'Add photo'}
            </Button>
            {portrait && (
              <Button type="button" size="sm" variant="ghost" onClick={remove} iconLeft={<Trash2 className="h-3.5 w-3.5" />}>Remove</Button>
            )}
          </div>
        </div>
      </div>
      <p className="flex items-start gap-1.5 text-[9px] leading-relaxed text-ink/45">
        <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-forest" />
        Local only. Never upload a patient, staff member or another person’s face. No photo is sent to the API or shown to other players.
      </p>
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        aria-label="Choose a local portrait photo"
        onChange={(event) => {
          pickFile(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />

      <Modal open={open} onClose={() => { setOpen(false); setSource(null); }} title="Crop your portrait" width="max-w-md">
        <div className="space-y-4">
          <div className="relative mx-auto h-[280px] w-[280px] overflow-hidden rounded-full border-4 border-ink bg-night shadow-brut">
            <canvas ref={previewRef} width={280} height={280} className="h-full w-full" />
            <div className="pointer-events-none absolute inset-4 rounded-full border border-paper/35" />
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-ink/55">
              Zoom
              <input type="range" min="1" max="3" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} className="mt-1 w-full accent-forest" />
            </label>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-ink/55">
              Move horizontally
              <input type="range" min="-100" max="100" step="1" value={offsetX} onChange={(event) => setOffsetX(Number(event.target.value))} className="mt-1 w-full accent-forest" />
            </label>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-ink/55">
              Move vertically
              <input type="range" min="-100" max="100" step="1" value={offsetY} onChange={(event) => setOffsetY(Number(event.target.value))} className="mt-1 w-full accent-forest" />
            </label>
          </div>
          <p className="rounded-xl border border-sun bg-sun/30 p-2 text-[9px] leading-relaxed text-ink/60">{PORTRAIT_NOTICE}</p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => { setZoom(1); setOffsetX(0); setOffsetY(0); }} iconLeft={<RotateCcw className="h-3.5 w-3.5" />}>Reset crop</Button>
            <Button type="button" variant="dark" loading={busy} onClick={save} iconLeft={<ImagePlus className="h-4 w-4" />}>Use this portrait</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function drawCrop(canvas: HTMLCanvasElement, image: HTMLImageElement, size: number, zoom: number, offsetX: number, offsetY: number): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size, size);
  const cover = Math.max(size / image.width, size / image.height) * zoom;
  const drawWidth = image.width * cover;
  const drawHeight = image.height * cover;
  const availableX = Math.max(0, (drawWidth - size) / 2);
  const availableY = Math.max(0, (drawHeight - size) / 2);
  const x = size / 2 - drawWidth / 2 + (offsetX / 100) * availableX;
  const y = size / 2 - drawHeight / 2 + (offsetY / 100) * availableY;
  ctx.drawImage(image, x, y, drawWidth, drawHeight);
  // A subtle vignette helps the face crop read clearly.
  const gradient = ctx.createRadialGradient(size / 2, size / 2, size * 0.22, size / 2, size / 2, size * 0.52);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(10,12,10,0.28)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
}
