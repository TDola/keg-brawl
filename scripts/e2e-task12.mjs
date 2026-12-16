// Headless E2E check for Task 12 wire flows: turn:set, dice:roll, session:reset.
// Starts nothing itself — expects the server already running on PORT (default 3000).
import { io } from 'socket.io-client';

const URL = process.env.TARGET ?? 'http://localhost:3000';
const socket = io(URL, { timeout: 5000 });

function emit(event, payload) {
  return new Promise(resolve => {
    socket.timeout(5000).emit(event, payload, (err, res) => resolve(err ? { err: String(err) } : res));
  });
}

let snapshots = [];
socket.on('state:snapshot', s => snapshots.push(s));
socket.on('connect_error', e => {
 console.error('CONNECT_ERROR', e.message); process.exit(1); 
});

await new Promise((resolve, reject) => {
  socket.on('connect', resolve);
  setTimeout(() => reject(new Error('connect timeout')), 8000);
});

const results = [];
function check(name, cond) {
 results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`); if (!cond) {
process.exitCode = 1;
} 
}

// 1. Become host (first joiner with a key)
const join = await emit('host:join', { key: 'e2e-task12' });
check('host:join grants host', join?.ok === true && join?.role === 'host');
await new Promise(r => setTimeout(r, 200));

// 2. Add a character so we have something to move (log a move entry)
const add = await emit('player:add', { label: 'E2E', image: 'data:image/png;base64,AAA', cell: 'C2', team: 'red' });
check('player:add ok', add?.ok === true);
await new Promise(r => setTimeout(r, 200));

// 3. Move → should append a 'move' log entry
const move = await emit('character:move', { id: snapshots.at(-1).characters[0].id, cell: 'D2' });
check('character:move ok', move?.ok === true);
await new Promise(r => setTimeout(r, 200));
const afterMove = snapshots.at(-1);
check('move logged (kind=move)', afterMove.log.some(e => e.kind === 'move'));

// 4. turn:set red → currentTurn red in snapshot
const turnRed = await emit('turn:set', { team: 'red' });
check('turn:set red ok', turnRed?.ok === true);
await new Promise(r => setTimeout(r, 200));
check('snapshot currentTurn=red', snapshots.at(-1).currentTurn === 'red');

// 5. turn:set blue → currentTurn blue
const turnBlue = await emit('turn:set', { team: 'blue' });
check('turn:set blue ok', turnBlue?.ok === true);
await new Promise(r => setTimeout(r, 200));
check('snapshot currentTurn=blue', snapshots.at(-1).currentTurn === 'blue');

// 6. turn:set null → cleared
const turnNull = await emit('turn:set', { team: null });
check('turn:set null ok', turnNull?.ok === true);
await new Promise(r => setTimeout(r, 200));
check('snapshot currentTurn=null', snapshots.at(-1).currentTurn === null);

// 7. dice:roll → ack value 1–6 AND a 'dice' log entry appears
const roll = await emit('dice:roll', {});
check('dice:roll ok', roll?.ok === true);
check('dice ack value in 1–6', Number.isInteger(roll?.value) && roll.value >= 1 && roll.value <= 6);
await new Promise(r => setTimeout(r, 200));
const afterRoll = snapshots.at(-1);
check('dice logged (kind=dice)', afterRoll.log.some(e => e.kind === 'dice'));
check('log has no CRUD entries', afterRoll.log.every(e => e.kind === 'move' || e.kind === 'dice'));

// 8. session:reset → full wipe: no characters, keg back to E2, turn null, log empty
const reset = await emit('session:reset', {});
check('session:reset ok', reset?.ok === true);
await new Promise(r => setTimeout(r, 200));
const afterReset = snapshots.at(-1);
check('reset wipes characters', afterReset.characters.length === 0);
check('reset wipes log', afterReset.log.length === 0);
check('reset clears turn', afterReset.currentTurn === null);
check('reset restores keg to E2', afterReset.keg.cell === 'E2');

// 9. Guest cannot mutate: second socket joins as guest, turn:set must be rejected
const guest = io(URL, { timeout: 5000 });
await new Promise((resolve, reject) => {
 guest.on('connect', resolve); setTimeout(() => reject(new Error('guest connect timeout')), 8000); 
});
const guestJoin = await new Promise(resolve => guest.timeout(5000).emit('host:join', {}, (err, res) => resolve(err ? { err: String(err) } : res)));
check('guest join → guest role', guestJoin?.ok === true && guestJoin?.role === 'guest');
const guestTurn = await new Promise(resolve => guest.timeout(5000).emit('turn:set', { team: 'red' }, (err, res) => resolve(err ? { err: String(err) } : res)));
check('guest turn:set rejected', guestTurn?.ok === false);
guest.disconnect();

console.log(results.join('\n'));
const fails = results.filter(r => r.startsWith('FAIL')).length;
console.log(fails === 0 ? 'E2E: ALL PASS' : `E2E: ${fails} FAILURES`);
socket.disconnect();
process.exit(fails === 0 ? 0 : 1);