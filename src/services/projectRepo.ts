import { useScheduleStore } from '../store/scheduleStore';
import type { ProjectData } from '../store/scheduleStore';
import type { DayType } from '../types';
import { generateId } from '../utils/helpers';
import {
  deleteProjectRecord,
  getAllProjects,
  getActiveId,
  getProject,
  putProject,
  setActiveId,
} from './projectDb';
import type { ProjectRecord } from './projectDb';

export interface ProjectSummary {
  id: string;
  name: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
  courseCount: number;
}

const DAYS: DayType[] = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

const emptyHiddenSlotsByDay = (): Record<DayType, string[]> =>
  DAYS.reduce((acc, day) => ({ ...acc, [day]: [] }), {} as Record<DayType, string[]>);

const emptySlotMap = (): Record<DayType, Record<string, never>> =>
  DAYS.reduce((acc, day) => ({ ...acc, [day]: {} }), {} as Record<DayType, Record<string, never>>);

const toSummary = (record: ProjectRecord): ProjectSummary => ({
  id: record.id,
  name: record.name,
  pinned: record.pinned,
  createdAt: record.createdAt,
  updatedAt: record.updatedAt,
  courseCount: record.data?.courses?.length ?? 0,
});

const sortProjects = (records: ProjectRecord[]): ProjectRecord[] =>
  [...records].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });

const loadRecord = (record: ProjectRecord) => {
  useScheduleStore.getState().loadProject(record.data, { id: record.id, name: record.name });
};

export async function listProjectSummaries(): Promise<ProjectSummary[]> {
  return sortProjects(await getAllProjects()).map(toSummary);
}

/** 启动：无项目时把当前 localStorage 数据迁移为第一个项目；有项目时载入上次打开的项目 */
let bootstrapPromise: Promise<{ activeId: string }> | null = null;

const doBootstrap = async (): Promise<{ activeId: string }> => {
  const records = await getAllProjects();

  if (records.length === 0) {
    const state = useScheduleStore.getState();
    const now = Date.now();
    const record: ProjectRecord = {
      id: generateId(),
      name: state.projectName || '我的排课',
      pinned: true,
      createdAt: now,
      updatedAt: now,
      data: state.getProjectData(),
    };
    await putProject(record);
    state.setProjectInfo(record.id, record.name);
    await setActiveId(record.id);
    return { activeId: record.id };
  }

  const storedActiveId = await getActiveId();
  const sorted = sortProjects(records);
  const record = sorted.find((r) => r.id === storedActiveId) || sorted[0];
  loadRecord(record);
  await setActiveId(record.id);
  return { activeId: record.id };
};

export function bootstrapProjects(): Promise<{ activeId: string }> {
  // StrictMode 下 effect 会执行两次，用单例 Promise 避免重复建项目
  if (!bootstrapPromise) bootstrapPromise = doBootstrap();
  return bootstrapPromise;
}

/** 保存当前项目快照到 IndexedDB */
export async function saveActiveProject(): Promise<void> {
  const state = useScheduleStore.getState();
  if (!state.projectId) return;
  const now = Date.now();
  const existing = await getProject(state.projectId);
  const record: ProjectRecord = existing
    ? { ...existing, name: state.projectName, updatedAt: now, data: state.getProjectData() }
    : {
        id: state.projectId,
        name: state.projectName,
        pinned: false,
        createdAt: now,
        updatedAt: now,
        data: state.getProjectData(),
      };
  await putProject(record);
}

let autosaveTimer: number | undefined;

/** 1 秒防抖自动保存 */
export const scheduleAutosave = () => {
  window.clearTimeout(autosaveTimer);
  autosaveTimer = window.setTimeout(() => {
    void saveActiveProject();
  }, 1000);
};

export const flushAutosave = () => {
  window.clearTimeout(autosaveTimer);
  void saveActiveProject();
};

/** 新建项目：继承当前时段/教室/科目/颜色/表格样式，清空排课、备注和自定义颜色 */
export async function createProject(name: string): Promise<ProjectRecord> {
  const state = useScheduleStore.getState();
  const now = Date.now();
  const base = state.getProjectData();
  const data: ProjectData = {
    ...base,
    title: name || base.title,
    subtitle: '',
    notes: '',
    backendNotes: '',
    date: new Date().toISOString().split('T')[0],
    courses: [],
    hiddenGrades: [],
    hiddenSubjects: [],
    hiddenSlotsByDay: emptyHiddenSlotsByDay(),
    customSlotTimes: emptySlotMap(),
    customSlotColors: emptySlotMap(),
  };

  const record: ProjectRecord = {
    id: generateId(),
    name: name || '未命名排课',
    pinned: false,
    createdAt: now,
    updatedAt: now,
    data,
  };

  await saveActiveProject();
  await putProject(record);
  loadRecord(record);
  await setActiveId(record.id);
  return record;
}

export async function switchProject(id: string): Promise<void> {
  const state = useScheduleStore.getState();
  if (state.projectId === id) return;
  await saveActiveProject();
  const record = await getProject(id);
  if (!record) return;
  loadRecord(record);
  await setActiveId(record.id);
}

export async function renameProject(id: string, name: string): Promise<void> {
  const record = await getProject(id);
  if (!record || !name.trim()) return;
  await putProject({ ...record, name: name.trim(), updatedAt: Date.now() });
  const state = useScheduleStore.getState();
  if (state.projectId === id) state.setProjectInfo(id, name.trim());
}

export async function toggleProjectPinned(id: string): Promise<void> {
  const record = await getProject(id);
  if (!record) return;
  await putProject({ ...record, pinned: !record.pinned });
}

export async function duplicateProject(id: string): Promise<void> {
  const record = await getProject(id);
  if (!record) return;
  const now = Date.now();
  await putProject({
    ...record,
    id: generateId(),
    name: `${record.name} 副本`,
    pinned: false,
    createdAt: now,
    updatedAt: now,
    data: JSON.parse(JSON.stringify(record.data)),
  });
}

export async function deleteProject(id: string): Promise<void> {
  const records = await getAllProjects();
  if (records.length <= 1) {
    alert('至少保留一个项目，不能删除最后一个。');
    return;
  }
  await deleteProjectRecord(id);
  if (useScheduleStore.getState().projectId === id) {
    const next = sortProjects(await getAllProjects())[0];
    if (next) {
      loadRecord(next);
      await setActiveId(next.id);
    }
  }
}
