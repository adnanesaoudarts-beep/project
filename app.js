const sourceCanvas = document.getElementById('sourceCanvas');
const patentCanvas = document.getElementById('patentCanvas');
const sctx = sourceCanvas.getContext('2d');
const pctx = patentCanvas.getContext('2d');

const uploadInput = document.getElementById('upload');
const drawBtn = document.getElementById('drawBtn');
const squareBtn = document.getElementById('squareBtn');
const numberBtn = document.getElementById('numberBtn');
const clearBtn = document.getElementById('clearBtn');
const lineWidthInput = document.getElementById('lineWidth');
const thresholdInput = document.getElementById('threshold');

let mode = 'draw';
let drawing = false;
let startX = 0;
let startY = 0;
let labelCounter = 1;

const overlayShapes = [];
const overlayLabels = [];

function setMode(next) {
  mode = next;
  [drawBtn, squareBtn, numberBtn].forEach((btn) => btn.classList.remove('active'));
  if (mode === 'draw') drawBtn.classList.add('active');
  if (mode === 'square') squareBtn.classList.add('active');
  if (mode === 'number') numberBtn.classList.add('active');
}

function resetCanvases() {
  sctx.fillStyle = '#fff';
  sctx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  pctx.fillStyle = '#fff';
  pctx.fillRect(0, 0, patentCanvas.width, patentCanvas.height);
}

function pointerPos(evt) {
  const rect = sourceCanvas.getBoundingClientRect();
  const x = ((evt.clientX - rect.left) / rect.width) * sourceCanvas.width;
  const y = ((evt.clientY - rect.top) / rect.height) * sourceCanvas.height;
  return { x, y };
}

function renderSourceOverlays() {
  sctx.save();
  sctx.strokeStyle = '#111';
  sctx.fillStyle = '#111';
  sctx.lineWidth = 2;

  overlayShapes.forEach((shape) => {
    sctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
  });

  sctx.font = '20px serif';
  overlayLabels.forEach((label) => {
    sctx.fillText(String(label.n), label.x, label.y);
  });

  sctx.restore();
}

function renderPatent() {
  const image = sctx.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
  const data = image.data;
  const threshold = Number(thresholdInput.value);

  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const bw = gray > threshold ? 255 : 0;
    data[i] = bw;
    data[i + 1] = bw;
    data[i + 2] = bw;
    data[i + 3] = 255;
  }

  pctx.putImageData(image, 0, 0);

  pctx.save();
  pctx.strokeStyle = '#000';
  pctx.fillStyle = '#000';
  pctx.lineWidth = 2;

  overlayShapes.forEach((shape) => {
    pctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
  });

  pctx.font = '22px serif';
  overlayLabels.forEach((label) => {
    pctx.beginPath();
    pctx.moveTo(label.x - 15, label.y + 10);
    pctx.lineTo(label.x - 2, label.y + 2);
    pctx.stroke();
    pctx.fillText(String(label.n), label.x, label.y);
  });

  pctx.font = 'italic 38px serif';
  pctx.fillText('Fig. 1', 30, patentCanvas.height - 30);
  pctx.restore();
}

function redrawSource(baseImage) {
  sctx.fillStyle = '#fff';
  sctx.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  if (baseImage) {
    sctx.drawImage(baseImage, 0, 0, sourceCanvas.width, sourceCanvas.height);
  }
  renderSourceOverlays();
  renderPatent();
}

let uploadedImage = null;

uploadInput.addEventListener('change', (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    uploadedImage = img;
    redrawSource(uploadedImage);
  };
  img.src = URL.createObjectURL(file);
});

drawBtn.addEventListener('click', () => setMode('draw'));
squareBtn.addEventListener('click', () => setMode('square'));
numberBtn.addEventListener('click', () => setMode('number'));

clearBtn.addEventListener('click', () => {
  overlayShapes.length = 0;
  overlayLabels.length = 0;
  labelCounter = 1;
  redrawSource(uploadedImage);
});

lineWidthInput.addEventListener('input', renderPatent);
thresholdInput.addEventListener('input', renderPatent);

sourceCanvas.addEventListener('pointerdown', (evt) => {
  const { x, y } = pointerPos(evt);
  startX = x;
  startY = y;

  if (mode === 'number') {
    overlayLabels.push({ x, y, n: labelCounter++ });
    redrawSource(uploadedImage);
    return;
  }

  drawing = true;

  if (mode === 'draw') {
    sctx.beginPath();
    sctx.moveTo(x, y);
    sctx.lineCap = 'round';
    sctx.strokeStyle = '#111';
    sctx.lineWidth = Number(lineWidthInput.value);
  }
});

sourceCanvas.addEventListener('pointermove', (evt) => {
  if (!drawing || mode !== 'draw') return;
  const { x, y } = pointerPos(evt);
  sctx.lineTo(x, y);
  sctx.stroke();
  renderPatent();
});

sourceCanvas.addEventListener('pointerup', (evt) => {
  if (!drawing) return;
  drawing = false;

  if (mode === 'square') {
    const { x, y } = pointerPos(evt);
    const left = Math.min(startX, x);
    const top = Math.min(startY, y);
    const w = Math.abs(x - startX);
    const h = Math.abs(y - startY);
    if (w > 4 && h > 4) {
      overlayShapes.push({ x: left, y: top, w, h });
      redrawSource(uploadedImage);
      return;
    }
  }

  renderPatent();
});

sourceCanvas.addEventListener('pointerleave', () => {
  drawing = false;
});

resetCanvases();
renderPatent();
