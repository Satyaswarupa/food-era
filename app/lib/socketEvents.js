export function emitSocketEvent(eventName, payload) {
  try {
    if (globalThis.io) {
      globalThis.io.emit(eventName, payload);
    }
  } catch (error) {
    console.error('Socket emit error:', error);
  }
}
