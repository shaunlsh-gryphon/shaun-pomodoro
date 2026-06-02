import html2canvas from 'html2canvas';

const EXPORT_WIDTH = 1080;
const EXPORT_HEIGHT = 1920;

export async function renderShareCardJpeg(element) {
  const rawCanvas = await html2canvas(element, {
    backgroundColor: '#08080c',
    scale: 4,
    useCORS: true,
    allowTaint: true,
    logging: false,
  });

  const output = document.createElement('canvas');
  output.width = EXPORT_WIDTH;
  output.height = EXPORT_HEIGHT;

  const ctx = output.getContext('2d');
  ctx.fillStyle = '#08080c';
  ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
  ctx.drawImage(rawCanvas, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

  return output.toDataURL('image/jpeg', 0.95);
}

export function downloadDataUrl(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
