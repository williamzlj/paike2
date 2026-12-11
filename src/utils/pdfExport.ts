import domToImage from 'dom-to-image-more';
import jsPDF from 'jspdf';
import { withScreenshotMode } from './exportUtils';

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/**
 * 一键下载 PDF：把导出区域截图为 2x PNG，按 A4 横向等比放置；
 * 内容高度超过一页时自动切片分页。
 */
export const exportAsPDF = async (elementId: string, fileName: string = 'schedule.pdf') => {
  const element = document.getElementById(elementId);
  if (!element) {
    alert('找不到要导出的元素');
    return;
  }

  await withScreenshotMode(async () => {
    try {
      const dataUrl = await domToImage.toPng(element, {
        bgcolor: '#ffffff',
        scale: 2,
        width: element.scrollWidth,
        height: element.scrollHeight,
      });
      const img = await loadImage(dataUrl);

      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      const pageWidth = 297;
      const pageHeight = 210;
      const margin = 8;
      const availableWidth = pageWidth - margin * 2;
      const availableHeight = pageHeight - margin * 2;

      const scale = availableWidth / img.width;
      const totalHeight = img.height * scale;

      if (totalHeight <= availableHeight) {
        pdf.addImage(dataUrl, 'PNG', margin, margin, availableWidth, totalHeight);
      } else {
        // 按页高度切片，避免整张被压缩成一页
        const sliceHeightPx = Math.floor(availableHeight / scale);
        let offset = 0;
        let pageIndex = 0;

        while (offset < img.height) {
          const sliceHeight = Math.min(sliceHeightPx, img.height - offset);
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = sliceHeight;
          const ctx = canvas.getContext('2d');
          if (!ctx) break;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, offset, img.width, sliceHeight, 0, 0, img.width, sliceHeight);

          if (pageIndex > 0) pdf.addPage();
          pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, margin, availableWidth, sliceHeight * scale);

          offset += sliceHeight;
          pageIndex += 1;
        }
      }

      pdf.save(fileName);
    } catch (error) {
      console.error('导出 PDF 失败:', error);
      alert('导出 PDF 失败，请重试');
    }
  });
};
