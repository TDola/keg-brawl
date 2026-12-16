// HostControls.tsx — host-only game controls (Task 12): turn designation, D6 roll, session reset.
// Guests never render this component at all (PLAN §7). Every action is an emit with an ack callback;
// the server validates and re-broadcasts — the client never applies changes as local truth.
import { useState } from 'react';

export interface HostControlsProps {
  currentTurn: 'red' | 'blue' | null; // from the latest snapshot — never invented client-side
  onSetTurn(team: 'red' | 'blue' | null): Promise<string | null>; // returns an error message, or null on success
  onRollDice(): Promise<string | null>; // same contract — the D6 result arrives via the snapshot log, never from here
  onResetSession(): Promise<string | null>; // same contract — full wipe; host identity and key persist server-side
}

export default function HostControls({ currentTurn, onSetTurn, onRollDice, onResetSession }: HostControlsProps) {
  const [error, setError] = useState<string | null>(null); // host-only feedback for rejected actions — cleared on the next action or by dismiss
  const [busy, setBusy] = useState(false); // in-flight guard so a slow ack never double-fires

  async function run(action: () => Promise<string | null>) {
    setError(null);
    setBusy(true);
    const err = await action(); // server validates + re-broadcasts — never applied client-side as truth
    setBusy(false);
    if (err) {
      setError(err); // honest failure, never silently swallowed
    }
  }

  function handleReset() {
    if (!window.confirm('Start a new session? This wipes the board, all portraits, the keg position, the current turn and the log. Your host key stays valid — no re-entry needed.')) {
      return; // host cancelled — nothing happens, no error shown
    }
    void run(onResetSession);
  }

  return (
    <section className="host-controls" aria-label="Host controls">
      <h2 className="host-controls__title">Host controls</h2>

      {error ? (
        <p className="host-controls__error" role="alert">
          {error}
          <button type="button" className="action-error__dismiss" aria-label="Dismiss error" onClick={() => setError(null)}>×</button>
        </p>
      ) : null}

      <div className="host-controls__group" role="group" aria-label="Current turn">
        <span className="host-controls__label">Turn:</span>
        <button type="button" className={`btn btn--small host-controls__turn host-controls__turn--red${currentTurn === 'red' ? ' host-controls__turn--active' : ''}`} aria-pressed={currentTurn === 'red'} disabled={busy} onClick={() => void run(() => onSetTurn('red'))}>Red</button>
        <button type="button" className={`btn btn--small host-controls__turn host-controls__turn--blue${currentTurn === 'blue' ? ' host-controls__turn--active' : ''}`} aria-pressed={currentTurn === 'blue'} disabled={busy} onClick={() => void run(() => onSetTurn('blue'))}>Blue</button>
        <button type="button" className="btn btn--small btn--ghost" disabled={busy || currentTurn === null} onClick={() => void run(() => onSetTurn(null))}>Clear turn</button>
      </div>

      <div className="host-controls__group">
        <button type="button" className="btn btn--primary btn--small" disabled={busy} onClick={() => void run(onRollDice)}>Roll D6</button>
        <button type="button" className="btn btn--small host-controls__reset" disabled={busy} onClick={handleReset}>Start new session</button>
      </div>
    </section>
  );
}