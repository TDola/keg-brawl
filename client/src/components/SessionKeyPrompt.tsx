// Session key entry (PLAN.md §5 #1–#3) — first joiner becomes host; existing session → guest by default with optional key re-entry to resume hosting.
import { useState } from 'react';
import type { FormEvent } from 'react';

interface SessionKeyPromptProps {
  mode: 'noSession' | 'existingSession'; // noSession → first joiner becomes host (§5 #1); existingSession → guest by default, key re-entry resumes hosting (§5 #2/#3)
  error?: string | null; // server message from a failed key submission — shown above the form (never hard-denied)
  onSubmit(key: string): void; // parent emits host:join with the key and handles the ack
  onJoinAsGuest(): void; // stay read-only without claiming hosting (§5 #2/#3)
}

export default function SessionKeyPrompt({ mode, error, onSubmit, onJoinAsGuest }: SessionKeyPromptProps) {
  const [key, setKey] = useState('');
  // existingSession starts collapsed — guest is the default (§5 #2/#3). noSession shows the form directly (first joiner becomes host, §5 #1).
  const [expanded, setExpanded] = useState(mode === 'noSession');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (key.trim()) {
      onSubmit(key.trim()); // parent emits host:join with the key and handles the ack
    }
  }

  return (
    <div className="prompt-panel">
      <h2 className="prompt-title">{mode === 'noSession' ? 'No host yet — enter a session key to become the host' : 'A session is already live'}</h2>
      {error ? <p className="prompt-hint" role="alert">{error}</p> : null}
      {mode === 'existingSession' && !expanded ? (
        <div className="prompt-actions">
          <button type="button" className="btn btn--primary" onClick={() => setExpanded(true)}>Enter key to become host…</button>
          <button type="button" className="btn btn--ghost" onClick={onJoinAsGuest}>Join as guest instead</button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          {mode === 'existingSession' ? <p className="prompt-hint">Enter your host key to resume hosting — or join as guest.</p> : null}
          <label className="prompt-field">
            Session key
            <input type="text" value={key} onChange={e => setKey(e.target.value)} placeholder="any string you choose" autoFocus required />
          </label>
          <div className="prompt-actions">
            <button type="submit" className="btn btn--primary">Become host</button>
            <button type="button" className="btn btn--ghost" onClick={onJoinAsGuest}>Join as guest instead</button>
          </div>
        </form>
      )}
    </div>
  );
}
