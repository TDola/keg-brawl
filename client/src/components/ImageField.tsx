// ImageField.tsx — portrait upload field for the CRUD panel (Task 11): file input AND clipboard paste
// (e.g. Windows + Shift+S screenshot → Ctrl+V into the form). Images are downscaled in-browser before they ever reach the server (PLAN §6).
import { useRef } from 'react';
import type { ChangeEvent, ClipboardEvent } from 'react';
import { downscaleImage } from '../lib/imageDownscale.ts';

export interface ImageFieldProps {
  pendingImage: string | null; // data URL chosen/pasted this session — shown as the preview (edit mode: replaces current)
  currentImage?: string | null; // existing portrait shown when no new image is pending (edit-mode reference only)
  onPendingChange(image: string | null): void; // called with the downscaled data URL, or null to clear a pending replacement
  onError(message: string): void; // read/downscale failures surface here — never silently swallowed
}

export default function ImageField({ pendingImage, currentImage = null, onPendingChange, onError }: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null); // lets the Clear button reset the file input so re-selecting the same file fires change again

  async function handleFile(file: File | null | undefined) {
    if (!file) {
      return;
    }
    try {
      const dataUrl = await downscaleImage(file); // PLAN §6 — never send full-resolution images to the server
      onPendingChange(dataUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : String(err)); // honest failure, never silently swallowed
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLDivElement>) {
    const items = e.clipboardData?.items; // paste events bubble from any focused element inside the form — no separate focus target needed (PLAN §6)
    if (!items) {
      return;
    }
    for (const item of items) {
      if (item.kind === 'file' && item.type.startsWith('image/')) {
        e.preventDefault(); // we handle images ourselves — don't insert text into the form
        void handleFile(item.getAsFile());
        return;
      }
    }
    // no image in the clipboard (e.g. plain-text paste) — let the default happen so text still lands in inputs
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    void handleFile(file);
    if (inputRef.current) {
      inputRef.current.value = ''; // allow re-selecting the same file later — change fires again
    }
  }

  const shownImage = pendingImage ?? currentImage; // preview shows the pending replacement first, else the existing portrait (edit mode)

  return (
    <div className="image-field" onPaste={handlePaste}>
      {shownImage ? (
        <div className="image-field__preview">
          <img src={shownImage} alt="Portrait preview" />
          {pendingImage ? (
            <button type="button" className="btn btn--ghost btn--small" onClick={() => onPendingChange(null)}>Clear</button> // clears the pending replacement only — never touches the existing portrait
          ) : null}
        </div>
      ) : null}
      <label className="image-field__picker">
        Choose image…
        <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} hidden /> {/* label activation works even when the input is hidden */}
      </label>
      <span className="image-field__hint">or paste an image here (Ctrl+V)</span>
    </div>
  );
}
