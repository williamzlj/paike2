const PRINTABLE_WIDTH = 1040; // A4 横向（297mm）扣除页边距后的可用宽度（px，约 96dpi）

/**
 * A4 横向打印：按内容宽度自动缩放；
 * 内容过宽（缩放小于 0.5）时改为“每天一页”。
 */
export const printSchedule = () => {
  const element = document.getElementById('schedule-export-area');
  if (!element) return;

  // 打印时先还原预览缩放，保证按真实尺寸测量和分页
  const zoomPaper = document.querySelector<HTMLElement>('.zoom-paper');
  const previousZoom = zoomPaper?.style.zoom ?? '';
  if (zoomPaper) zoomPaper.style.zoom = '1';
  void element.offsetWidth;

  const dayCards = Array.from(element.querySelectorAll<HTMLElement>('.schedule-day-card'));
  const widestDay = dayCards.reduce((max, card) => Math.max(max, card.scrollWidth), 0);
  const contentWidth = element.scrollWidth;

  let zoom = Math.min(1, PRINTABLE_WIDTH / Math.max(1, contentWidth));

  if (zoom < 0.5 && widestDay > 0) {
    zoom = Math.min(1, PRINTABLE_WIDTH / widestDay);
    element.classList.add('print-one-day-per-page');
  }

  element.style.zoom = zoom.toFixed(3);

  const cleanup = () => {
    element.classList.remove('print-one-day-per-page');
    element.style.removeProperty('zoom');
    element.style.removeProperty('--print-zoom');
    if (zoomPaper) {
      if (previousZoom) zoomPaper.style.zoom = previousZoom;
      else zoomPaper.style.removeProperty('zoom');
    }
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);
  window.print();
};
