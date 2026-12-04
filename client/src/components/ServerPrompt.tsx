// IP address / hostname + port prompt for external hosting (PLAN.md §2 #1) — shown when this page is NOT served by the game server itself (e.g. GitHub Pages or a different port).
import { useState } from 'react';
import type { FormEvent } from 'react';
import { buildServerUrl } from '../lib/serverTarget.ts';

interface ServerPromptProps {
  error?: string; // probe failure hint or failed-connection message — shown above the form
  onSubmit(url: string): void; // parent saves + connects (PLAN.md §2 #1)
}

export default function ServerPrompt({ error, onSubmit }: ServerPromptProps) {
  const [protocol, setProtocol] = useState<'http' | 'https'>('http'); // https for TLS-fronted self-hosted servers (PLAN.md §2 #5)
  const [host, setHost] = useState('');
  const [port, setPort] = useState('3000');
  const [formError, setFormError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      onSubmit(buildServerUrl({ protocol, host, port: Number(port) })); // validates + builds the URL (PLAN.md §2 #1)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    }
  }

  return (
    <form className="prompt-panel" onSubmit={handleSubmit}>
      <h2 className="prompt-title">Connect to a keg-brawl server</h2>
      {error ? <p className="prompt-hint" role="alert">{error}</p> : null}
      <label className="prompt-field">
        Server address (IP or hostname)
        <input type="text" value={host} onChange={e => setHost(e.target.value)} placeholder="192.168.1.10" autoFocus required />
      </label>
      <div className="prompt-row">
        <select value={protocol} onChange={e => setProtocol(e.target.value as 'http' | 'https')} aria-label="Protocol">
          <option value="http">http</option>
          <option value="https">https</option>
        </select>
        <input type="number" min={1} max={65535} value={port} onChange={e => setPort(e.target.value)} aria-label="Port" required />
      </div>
      {formError ? <p className="prompt-error" role="alert">{formError}</p> : null}
      <button type="submit" className="btn btn--primary">Connect</button>
    </form>
  );
}
