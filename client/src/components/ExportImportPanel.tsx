// ExportImportPanel.tsx — export/import UI (Task 13; PLAN §8). Transport is socket events only — no other HTTP calls from the browser.
// Export: ANY connected user can fetch the base64 export string (export:request) and copy it out. The string contains characters
// incl. images, keg position, currentTurn and the bounded log tail — NOT the session key.
// Import: host-only — paste a string and submit (import:submit); the server validates and replaces state atomically on success
// (new session from the old). On failure the server's error is shown and state is left unchanged.
import { useRef, useState } from 'react';

export interface ExportImportPanelProps {
  exportString: string | null; // latest export string from the server — null until the first successful export:request
  isHost: boolean; // import controls are host-only; guests never see them (PLAN §8/§12 #13)
  onExportRequest(): Promise<string | null>; // returns an error message, or null on success
  onImportSubmit(data: string): Promise<string | null>; // same contract — success re-broadcasts the new snapshot
}

export default function ExportImportPanel({ exportString, isHost, onExportRequest, onImportSubmit }: ExportImportPanelProps) {
  const [importText, setImportText] = useState(''); // host-only paste-in buffer — kept on failure so the user can fix it
  const [error, setError] = useState<string | null>(null); // honest failure feedback — cleared on the next action or by dismiss
  const [notice, setNotice] = useState<string | null>(null); // success feedback — cleared on the next action
  const [busy, setBusy] = useState(false); // in-flight guard so a slow ack never double-fires
  const exportRef = useRef<HTMLTextAreaElement>(null);

  async function run(action: () => Promise<string | null>) {
    setError(null);
    setNotice(null);
    setBusy(true);
    const err = await action(); // server validates + re-broadcasts — never applied client-side as truth
    setBusy(false);
    if (err) {
      setError(err);
    }
  }

  async function handleLoadExport() {
    await run(async () => {
      const err = await onExportRequest();
      if (!err) {
        setNotice('Export string loaded below — copy it out or paste it into another session.');
      }
      return err;
    });
  }

  async function handleCopy() {
    if (exportString === null) {
      return; // nothing loaded yet — the Load button must run first
    }
    setError(null);
    try {
      await navigator.clipboard.writeText(exportString);
      setNotice('Copied to clipboard.');
      return;
    } catch {
      // Clipboard API unavailable (e.g. non-secure context) — fall back to selecting the text for a manual copy.
    }
    const el = exportRef.current;
    if (el) {
      el.focus();
      el.select();
      setNotice('Clipboard blocked by the browser — the text is selected, press Ctrl+C / Cmd+C to copy.');
    } else {
      setNotice('Clipboard blocked by the browser — select the text above and copy it manually.');
    }
  }

  function handleClearImport() {
    setImportText('');
    setError(null);
    setNotice(null);
  }

  async function handleImport() {
    const data = importText.trim();
    if (!data) {
      setError('Paste an export string first.');
      return;
    }
    await run(async () => {
      const err = await onImportSubmit(data);
      if (!err) {
        setImportText(''); // success — the re-broadcast snapshot is the source of truth for the new board
        setNotice('Import succeeded — the board was replaced with the imported state.');
      }
      return err;
    });
  }

  return (
    <section className="export-import" aria-label="Export and import">
      <h2 className="export-import__title">Export / import</h2>

      {error ? (
        <p className="host-controls__error" role="alert">
          {error}
          <button type="button" className="action-error__dismiss" aria-label="Dismiss error" onClick={() => setError(null)}>×</button>
        </p>
      ) : null}
      {notice ? (
        <p className="export-import__notice" role="status">{notice}</p>
      ) : null}

      <div className="export-import__group">
        <div className="export-import__label-row">
          <span className="export-import__label">Export string (anyone can copy)</span>
          <span className="export-import__actions">
            <button type="button" className="btn btn--small" disabled={busy} onClick={() => void handleLoadExport()}>
              {exportString === null ? 'Load export string' : 'Refresh export string'}
            </button>
            <button type="button" className="btn btn--small" disabled={exportString === null} onClick={() => void handleCopy()}>Copy</button>
          </span>
        </div>
        <textarea
          ref={exportRef}
          className="export-import__textarea"
          readOnly
          rows={4}
          spellCheck={false}
          placeholder={exportString === null ? 'No export string loaded yet — use “Load export string” above.' : ''}
          value={exportString ?? ''}
          aria-label="Export string"
        />
      </div>

      {isHost ? (
        <div className="export-import__group">
          <div className="export-import__label-row">
            <span className="export-import__label">Import string (host only)</span>
            <span className="export-import__actions">
              <button type="button" className="btn btn--small btn--primary" disabled={busy || importText.trim() === ''} onClick={() => void handleImport()}>Import</button>
              <button type="button" className="btn btn--small btn--ghost" disabled={busy || importText === ''} onClick={handleClearImport}>Clear</button>
            </span>
          </div>
          <textarea
            className="export-import__textarea"
            rows={4}
            spellCheck={false}
            placeholder="Paste an export string here, then press Import. Importing replaces the current board atomically — it creates a new session from the old; the session key is not part of the export."
            value={importText}
            onChange={e => setImportText(e.target.value)}
            aria-label="Import string"
          />
        </div>
      ) : null}
    </section>
  );
}
