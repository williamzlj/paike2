import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { PanelLeftClose } from 'lucide-react';
import FilterBar from './components/FilterBar';
import Header from './components/Header';
import ScheduleTable from './components/ScheduleTable';
import NotePanel from './components/NotePanel';
import { LayoutSettingsPanel, ContentSettingsPanel, DataSettingsPanel } from './components/SettingsPanel';
import TopBar from './components/layout/TopBar';
import ProjectListModal from './components/projects/ProjectListModal';
import { useScheduleStore } from './store/scheduleStore';
import { exportAsExcel, exportAsImage, exportSettingsToFile, importSettingsFromFile } from './utils/exportUtils';
import { exportAsPDF } from './utils/pdfExport';
import { exportAsWord } from './utils/docxExport';
import { printSchedule } from './utils/printUtils';
import { bootstrapProjects, flushAutosave, saveActiveProject, scheduleAutosave } from './services/projectRepo';

const readPanelPref = (key: string, fallback: boolean) => {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value === '1';
  } catch {
    return fallback;
  }
};

const AUTOSAVE_KEYS = [
  'title', 'subtitle', 'notes', 'backendNotes', 'date',
  'timeSlots', 'classrooms', 'courses', 'subjects', 'colorConfig',
  'hiddenGrades', 'hiddenSubjects', 'hiddenSlotsByDay', 'customSlotTimes', 'customSlotColors',
  'filters', 'tableSettings',
  'hidePlaceholders', 'showCustomCourses', 'dimFilteredCourses',
  'verticalLayout', 'showWeekdays', 'showElementary', 'showNotes',
  'projectId', 'projectName',
] as const;

type SidebarTab = 'filter' | 'layout' | 'content' | 'data';

function App() {
  const showNotes = useScheduleStore((state) => state.showNotes);
  const tableSettings = useScheduleStore((state) => state.tableSettings);
  // 合并后的左侧面板：筛选 / 设置 两个标签
  const [showSidebar, setShowSidebar] = useState(() => readPanelPref('paike2-sidebar', true));
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>(() => {
    try {
      const saved = localStorage.getItem('paike2-sidebar-tab');
      if (saved === 'layout' || saved === 'content' || saved === 'data') return saved;
      if (saved === 'settings') return 'layout'; // 旧版“设置”标签迁移到排版
      return 'filter';
    } catch {
      return 'filter';
    }
  });
  const [showProjects, setShowProjects] = useState(false);
  const [projectReady, setProjectReady] = useState(false);
  // 预览缩放（与 xiaoli 一致：10% ~ 250%）
  const [zoom, setZoom] = useState(1);
  const stageScrollRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('paike2-sidebar', showSidebar ? '1' : '0');
  }, [showSidebar]);

  useEffect(() => {
    localStorage.setItem('paike2-sidebar-tab', sidebarTab);
  }, [sidebarTab]);

  // 启动：IndexedDB 多项目初始化（首次会把当前 localStorage 数据迁移为第一个项目）
  useEffect(() => {
    let mounted = true;
    bootstrapProjects()
      .then(() => {
        if (mounted) setProjectReady(true);
      })
      .catch((error) => {
        console.error('项目初始化失败:', error);
        if (mounted) setProjectReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  // 内容变化后 1 秒防抖自动保存到 IndexedDB
  useEffect(() => {
    if (!projectReady) return;
    let last = useScheduleStore.getState();
    const unsubscribe = useScheduleStore.subscribe((state) => {
      const changed = AUTOSAVE_KEYS.some(
        (key) =>
          (state as unknown as Record<string, unknown>)[key] !==
          (last as unknown as Record<string, unknown>)[key]
      );
      if (changed) {
        last = state;
        scheduleAutosave();
      }
    });

    const beforeUnload = () => {
      void saveActiveProject();
    };
    window.addEventListener('beforeunload', beforeUnload);

    return () => {
      unsubscribe();
      window.removeEventListener('beforeunload', beforeUnload);
      flushAutosave();
    };
  }, [projectReady]);

  // 撤销 / 重做快捷键
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      const key = event.key.toLowerCase();
      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) useScheduleStore.getState().redo();
        else useScheduleStore.getState().undo();
      } else if (key === 'y') {
        event.preventDefault();
        useScheduleStore.getState().redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const clampZoom = (value: number) => Math.max(0.1, Math.min(2.5, Number(value.toFixed(2))));

  const zoomIn = () => setZoom((value) => clampZoom(value + 0.1));
  const zoomOut = () => setZoom((value) => clampZoom(value - 0.1));

  /** 适应宽度：让排课表宽度适应画布宽度（参考 xiaoli 的 fitZoom） */
  const fitWidth = () => {
    const stage = stageScrollRef.current;
    const paper = paperRef.current;
    if (!stage || !paper) return;
    const naturalWidth = paper.getBoundingClientRect().width / (zoom || 1);
    const available = stage.clientWidth - 56;
    if (available <= 0 || naturalWidth <= 0) return;
    setZoom(clampZoom(Math.min(1.3, available / naturalWidth)));
  };

  /** 适应高度：让整份排课表高度适应画布高度 */
  const fitHeight = () => {
    const stage = stageScrollRef.current;
    const paper = paperRef.current;
    if (!stage || !paper) return;
    const naturalHeight = paper.getBoundingClientRect().height / (zoom || 1);
    const available = stage.clientHeight - 44;
    if (available <= 0 || naturalHeight <= 0) return;
    setZoom(clampZoom(available / naturalHeight));
  };

  /** 截图/PDF 导出前先恢复 100% 缩放，避免导出尺寸被预览缩放影响 */
  const withZoomReset = async (task: () => Promise<void> | void) => {
    const previous = zoom;
    if (previous !== 1) {
      setZoom(1);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    try {
      await task();
    } finally {
      if (previous !== 1) setZoom(previous);
    }
  };

  const handleExportImage = () => {
    const state = useScheduleStore.getState();
    void withZoomReset(() => exportAsImage('schedule-export-area', `${state.title}_${state.date}.png`));
  };

  const handleExportPDF = () => {
    const state = useScheduleStore.getState();
    void withZoomReset(() => exportAsPDF('schedule-export-area', `${state.projectName}_${state.date}.pdf`));
  };

  const handleExportWord = () => {
    const state = useScheduleStore.getState();
    void exportAsWord(`${state.projectName}_${state.date}.docx`);
  };

  const handleImportConfig = async (file: File) => {
    try {
      await importSettingsFromFile(file);
      alert('导入设置成功！');
    } catch {
      alert('导入设置失败，请检查文件格式');
    }
  };

  const sidebarTabClass = (tab: SidebarTab) =>
    `flex-1 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
      sidebarTab === tab
        ? 'border-amber-500 text-amber-600'
        : 'border-transparent text-gray-500 hover:text-gray-700'
    }`;

  const pageTop = tableSettings.pageMarginTop ?? 0;
  const pageBottom = tableSettings.pageMarginBottom ?? 0;
  const pageLeft = tableSettings.pageMarginLeft ?? 0;
  const pageRight = tableSettings.pageMarginRight ?? 0;

  return (
    <div className="app-shell flex h-screen flex-col overflow-hidden bg-gray-100">
      <TopBar
        onOpenProjects={() => setShowProjects(true)}
        onPrint={printSchedule}
        onExportExcel={exportAsExcel}
        onExportWord={handleExportWord}
        onExportPDF={handleExportPDF}
        onExportImage={handleExportImage}
        onExportConfig={exportSettingsToFile}
        onImportConfig={handleImportConfig}
        showSidebar={showSidebar}
        onToggleSidebar={() => setShowSidebar((v) => !v)}
        activeTab={sidebarTab}
        onOpenSettings={() => {
          setShowSidebar(true);
          setSidebarTab('layout');
        }}
        zoom={zoom}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFitWidth={fitWidth}
        onFitHeight={fitHeight}
      />

      <div className="app-main flex min-h-0 flex-1">
        {showSidebar && (
          <aside className="no-print flex w-[340px] flex-shrink-0 flex-col border-r border-gray-200 bg-white">
            <div className="flex flex-shrink-0 items-center border-b border-gray-200">
              <button onClick={() => setSidebarTab('filter')} className={sidebarTabClass('filter')}>
                筛选
              </button>
              <button onClick={() => setSidebarTab('layout')} className={sidebarTabClass('layout')}>
                排版
              </button>
              <button onClick={() => setSidebarTab('content')} className={sidebarTabClass('content')}>
                排课
              </button>
              <button onClick={() => setSidebarTab('data')} className={sidebarTabClass('data')}>
                数据
              </button>
              <button
                onClick={() => setShowSidebar(false)}
                className="mr-2 rounded p-1.5 text-gray-400 hover:bg-gray-100"
                title="收起侧栏"
              >
                <PanelLeftClose size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {sidebarTab === 'filter' && <FilterBar />}
              {sidebarTab === 'layout' && <LayoutSettingsPanel />}
              {sidebarTab === 'content' && <ContentSettingsPanel />}
              {sidebarTab === 'data' && <DataSettingsPanel />}
            </div>
          </aside>
        )}

        <div className="app-canvas flex-1 overflow-auto p-6" ref={stageScrollRef}>
          <div className="zoom-paper mx-auto w-fit" style={{ zoom } as CSSProperties}>
            <div
              id="schedule-export-area"
              ref={paperRef}
              className="w-fit bg-white shadow-sm"
              style={{ padding: `${pageTop}px ${pageRight}px ${pageBottom}px ${pageLeft}px` }}
            >
              <Header />
              <main className="pt-1 pb-6">
                <ScheduleTable />
              </main>
              {showNotes && <NotePanel />}
            </div>
          </div>
        </div>
      </div>

      <ProjectListModal isOpen={showProjects} onClose={() => setShowProjects(false)} />
    </div>
  );
}

export default App;
