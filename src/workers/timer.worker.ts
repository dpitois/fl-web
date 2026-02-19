/**
 * High-precision timer worker.
 * Runs in a separate thread to ensure stable rhythmic pulses.
 */

let timerId: number | null = null;
let interval = 25; // Default interval in ms

self.onmessage = (e) => {
  if (e.data === 'start') {
    if (timerId !== null) clearInterval(timerId);
    timerId = self.setInterval(() => {
      self.postMessage('tick');
    }, interval);
  } 
  else if (e.data === 'stop') {
    if (timerId !== null) clearInterval(timerId);
    timerId = null;
  }
  else if (e.data.interval) {
    interval = e.data.interval;
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = self.setInterval(() => {
        self.postMessage('tick');
      }, interval);
    }
  }
};
