import { useRef } from 'react';
import {
  FolderOpen, Printer, FileSpreadsheet, FileText, Image as ImageIcon,
  Download, Upload, Settings, PanelLeftClose, PanelLeftOpen, Undo2, Redo2,
} from 'lucide-react';
import { useScheduleStore } from '../../store/scheduleStore';

interface TopBarProps {
  onOpenProjects: () => void;
  onPrint: () => void;
  onExportExcel: () => void;
  onExportWord: () => void;
  onExportPDF: () => void;
  onExportImage: () => void;
  onExportConfig: () => void;
  onImportConfig: (file: File) => void;
  showSidebar: boolean;
  onToggleSidebar: () => void;
  activeTab: 'filter' | 'layout' | 'content' | 'data';
  onOpenSettings: () => void;
  zoom: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitWidth: () => void;
  onFitHeight: () => void;
}

const TopBar = ({
  onOpenProjects,
  onPrint,
  onExportExcel,
  onExportWord,
  onExportPDF,
  onExportImage,
  onExportConfig,
  onImportConfig,
  showSidebar,
  onToggleSidebar,
  activeTab,
  onOpenSettings,
  zoom,
  onZoomIn,
  onZoomOut,
  onFitWidth,
  onFitHeight,
}: TopBarProps) => {
  const { projectName, undo, redo, undoStack, redoStack } = useScheduleStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImportConfig(file);
    e.target.value = '';
  };

  const actionClass = 'flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors whitespace-nowrap';
  const zoomBtnClass = 'flex h-7 min-w-7 items-center justify-center rounded border border-gray-300 bg-white px-1 text-sm text-gray-600 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-600 transition-colors';

  return (
    <header className="no-print flex flex-shrink-0 flex-wrap items-center gap-1 border-b border-gray-200 bg-white px-3 py-2">
      <button onClick={onToggleSidebar} className={actionClass} title={showSidebar ? '收起侧栏' : '展开侧栏'}>
        {showSidebar ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
      </button>

      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-sm font-bold text-white">课</span>
        <div className="leading-tight">
          <div className="text-sm font-bold text-gray-800">排课表</div>
          <div className="max-w-[120px] truncate text-xs text-gray-500" title={projectName}>{projectName}</div>
        </div>
      </div>

      <button onClick={onOpenProjects} className={`${actionClass} font-medium text-amber-700`} title="我的排课（多项目管理）">
        <FolderOpen size={16} />
        我的排课
      </button>

      <span className="mx-0.5 h-6 w-px bg-gray-200" />

      <button onClick={undo} disabled={undoStack.length === 0} className={`${actionClass} disabled:opacity-40`} title="撤销（Ctrl+Z）">
        <Undo2 size={16} />
      </button>
      <button onClick={redo} disabled={redoStack.length === 0} className={`${actionClass} disabled:opacity-40`} title="重做（Ctrl+Shift+Z）">
        <Redo2 size={16} />
      </button>

      <span className="mx-0.5 h-6 w-px bg-gray-200" />

      <button onClick={onPrint} className={actionClass} title="A4 横向打印"><Printer size={16} />打印</button>
      <button onClick={onExportExcel} className={actionClass} title="导出 Excel"><FileSpreadsheet size={16} />Excel</button>
      <button onClick={onExportWord} className={actionClass} title="导出 Word"><FileText size={16} />Word</button>
      <button onClick={onExportPDF} className={actionClass} title="导出 PDF"><Download size={16} />PDF</button>
      <button onClick={onExportImage} className={actionClass} title="导出 PNG 图片"><ImageIcon size={16} />图片</button>

      <span className="mx-0.5 h-6 w-px bg-gray-200" />

      <button onClick={() => fileInputRef.current?.click()} className={actionClass} title="导入配置文件"><Upload size={16} />导入</button>
      <button onClick={onExportConfig} className={actionClass} title="导出配置文件"><Download size={16} />导出配置</button>
      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />

      <div className="ml-auto flex items-center gap-1">
        {/* 预览缩放：与 xiaoli 的 − 100% ＋ 适应宽度 / 适应高度 一致 */}
        <div className="flex items-center gap-0.5">
          <button onClick={onZoomOut} className={zoomBtnClass} title="缩小">−</button>
          <span className="min-w-[38px] text-center text-xs text-gray-500 tabular-nums">{Math.round(zoom * 100)}%</span>
          <button onClick={onZoomIn} className={zoomBtnClass} title="放大">＋</button>
          <button onClick={onFitWidth} className={`${zoomBtnClass} px-1.5`} title="让排课表宽度适应画布宽度">适应宽度</button>
          <button onClick={onFitHeight} className={`${zoomBtnClass} px-1.5`} title="让整份排课表高度适应画布高度">适应高度</button>
        </div>

        <button
          onClick={onOpenSettings}
          className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
            showSidebar && activeTab !== 'filter'
              ? 'bg-amber-500 text-white hover:bg-amber-600'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          title="打开设置标签"
        >
          <Settings size={14} />
          设置
        </button>
      </div>
    </header>
  );
};

export default TopBar;
