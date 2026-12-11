import domToImage from 'dom-to-image-more';
import * as XLSX from 'xlsx';
import { useScheduleStore } from '../store/scheduleStore';
import { buildScheduleModel } from './exportModel';

/**
 * 截图模式：导出前隐藏编辑按钮和占位提示，导出后恢复
 */
export const withScreenshotMode = async <T>(fn: () => Promise<T>): Promise<T> => {
  const originalHidePlaceholders = useScheduleStore.getState().hidePlaceholders;

  useScheduleStore.setState({ hidePlaceholders: true });
  await new Promise((resolve) => setTimeout(resolve, 100));

  try {
    return await fn();
  } finally {
    useScheduleStore.setState({ hidePlaceholders: originalHidePlaceholders });
  }
};

/**
 * 导出 PNG 图片
 * 使用 dom-to-image-more（SVG foreignObject 方案）导出，复用浏览器渲染引擎，
 * 文字位置与网页显示一致，无需手动偏移修正。
 */
export const exportAsImage = async (elementId: string, fileName: string = 'schedule.png') => {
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
        style: {
          transform: 'none',
        },
      });

      const link = document.createElement('a');
      link.download = fileName;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
      alert('导出图片失败，请重试');
    }
  });
};

export const exportAsExcel = () => {
  const model = buildScheduleModel();
  if (model.days.length === 0) {
    alert('当前没有可导出的日期，请先在左侧筛选日期。');
    return;
  }
  const workbook = XLSX.utils.book_new();
  const usedSheetNames = new Set<string>();

  model.days.forEach((day) => {
    const sheetData: string[][] = [];

    sheetData.push([`${day.dayName}排课 - ${model.title}`]);
    if (model.subtitle) sheetData.push([model.subtitle]);
    if (model.date) sheetData.push([`导出日期: ${model.date}`]);
    sheetData.push([]);

    sheetData.push(['时间', ...model.classrooms.map((c) => c.name)]);

    day.rows.forEach((row) => {
      sheetData.push([row.timeText, ...row.cells.map((cell) => cell.text)]);
    });

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
    worksheet['!cols'] = [{ wch: 20 }, ...model.classrooms.map(() => ({ wch: 15 }))];

    const baseName = `${day.dayName}排课`.slice(0, 28);
    let sheetName = baseName;
    let suffix = 2;
    while (usedSheetNames.has(sheetName)) {
      sheetName = `${baseName}${suffix}`.slice(0, 31);
      suffix += 1;
    }
    usedSheetNames.add(sheetName);
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  });

  const fileName = `${model.title}_${model.date}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

export const exportSettingsToFile = () => {
  const store = useScheduleStore.getState();
  const jsonString = store.exportSettings();

  const blob = new Blob([jsonString], { type: 'application/json' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.href = url;
  link.download = `schedule_settings_${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const importSettingsFromFile = (file: File) => {
  return new Promise<void>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const jsonString = e.target?.result as string;
        const store = useScheduleStore.getState();
        store.importSettings(jsonString);
        resolve();
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (e) => {
      reject(e);
    };

    reader.readAsText(file);
  });
};
