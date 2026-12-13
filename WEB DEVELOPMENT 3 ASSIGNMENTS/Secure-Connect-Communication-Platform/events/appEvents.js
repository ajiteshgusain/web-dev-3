const EventEmitter = require('events');

class AppEventEmitter extends EventEmitter {}
const appEvents = new AppEventEmitter();

// Listener: User registration event
appEvents.on('user:registered', (user) => {
  console.log(`[event:user:registered] New account created -> ID: ${user.id}, Username: ${user.username}, Role: ${user.role}`);
});

// Listener: User login event
appEvents.on('user:loggedIn', (user) => {
  console.log(`[event:user:loggedIn] Authenticated session started -> Username: ${user.username} (${user.email})`);
});

// Listener: Note audit events
appEvents.on('note:created', ({ noteId, title, owner }) => {
  console.log(`[event:note:created] Note "${title}" (${noteId}) created by user ${owner}`);
});

appEvents.on('note:updated', ({ noteId, owner }) => {
  console.log(`[event:note:updated] Note ${noteId} updated by user ${owner}`);
});

appEvents.on('note:deleted', ({ noteId, deletedBy }) => {
  console.log(`[event:note:deleted] Note ${noteId} deleted by user ${deletedBy}`);
});

// Listener: Real-time chat message audit event
appEvents.on('chat:message', ({ room, sender, text }) => {
  console.log(`[${room}] ${sender}: ${text}`);
});

module.exports = appEvents;
