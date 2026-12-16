// LogPanel.tsx — the activity log at the bottom of the screen (Task 12): every move and every dice roll, nothing else.
// Player CRUD actions are host-only interest and are NOT logged server-side, so they never appear here.
// Entries come from snapshots only (bounded tail, oldest first / newest last) — the client never invents log entries (PLAN §7).
import { useEffect, useRef } from 'react';
import type { LogEntry } from '../lib/snapshot.ts';

export interface LogPanelProps {
  entries: LogEntry[] | null; // from the latest snapshot — null before the first snapshot arrives
}

// How close to the bottom (px) the view must be for new entries to auto-scroll it down.
const STICK_THRESHOLD_PX = 48;

export default function LogPanel({ entries }: LogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true); // start pinned — the newest entry is what the viewer wants to see

  // Track whether the viewer is pinned to the bottom; if they scroll up to read history, stop yanking them down.
  function handleScroll() {
    const el = scrollRef.current;
    if (!el) {
      return;
    }
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom <= STICK_THRESHOLD_PX;
  }

  // Auto-scroll to the newest entry whenever the log grows and the viewer is pinned to the bottom.
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [entries]);

  return (
    <section className="log-panel" aria-label="Activity log">
      <h2 className="log-panel__title">Log</h2>
      <div className="log-panel__scroll" ref={scrollRef} onScroll={handleScroll} role="log" aria-live="polite">
        {entries === null ? (
          <p className="log-panel__empty" role="status">Waiting for board state…</p> // honest — never invent truth before the first snapshot arrives
        ) : entries.length === 0 ? (
          <p className="log-panel__empty" role="status">No moves or dice rolls yet</p>
        ) : (
          <ul className="log-panel__list">
            {entries.map(entry => (
              <li key={entry.id} className={`log-entry log-entry--${entry.kind}`}>
                <span className="log-entry__time">{formatTime(entry.ts)}</span>
                <span className="log-entry__message">{entry.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function formatTime(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) {
    return ts; // honest fallback — never invent a timestamp
  }
  return date.toLocaleTimeString();
}