const video = document.querySelector('#video');
const error = document.querySelector('#error');
window.startCapture = async (sourceId) => {
  try {
    const previousStream = video.srcObject;
    if (previousStream instanceof MediaStream) {
      previousStream.getTracks().forEach((track) => track.stop());
      video.srcObject = null;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: sourceId } } });
    video.srcObject = stream;
    error.hidden = true;
  } catch (captureError) {
    error.hidden = false;
    const detail = captureError instanceof Error ? `${captureError.name}: ${captureError.message}` : String(captureError);
    document.querySelector('#error-message').textContent = `Capture failed · ${detail || 'No error details returned'}`;
  }
};
document.querySelector('#close').addEventListener('click', () => window.pip.close());
document.querySelector('#show').addEventListener('click', () => window.pip.showPicker());
document.querySelector('#size').addEventListener('click', () => window.pip.toggleSize());
const resizeGrip = document.querySelector('#resize-grip');
resizeGrip.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  const startX = event.screenX;
  const startY = event.screenY;
  const startWidth = window.innerWidth;
  const startHeight = window.innerHeight;
  resizeGrip.setPointerCapture(event.pointerId);
  const move = (moveEvent) => window.pip.resize(startWidth + moveEvent.screenX - startX, startHeight + moveEvent.screenY - startY);
  const stop = () => {
    resizeGrip.removeEventListener('pointermove', move);
    resizeGrip.removeEventListener('pointerup', stop);
    resizeGrip.removeEventListener('pointercancel', stop);
  };
  resizeGrip.addEventListener('pointermove', move);
  resizeGrip.addEventListener('pointerup', stop);
  resizeGrip.addEventListener('pointercancel', stop);
});
