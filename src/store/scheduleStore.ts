import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course, TimeSlot, Classroom, ColorConfig, Filters, DayType, Grade, Subject, ALL_DAYS, ALL_GRADES, WEEKDAY_DAYS, WEEKEND_DAYS, ELEMENTARY_GRADES, SECONDARY_GRADES } from '../types';
import { defaultTimeSlots, defaultClassrooms, defaultColorConfig, defaultFilters, defaultTitle, defaultSubjects } from '../data/defaultData';

export interface TableSettings {
  cellWidth: number;
  cellHeight: number;
  borderWidth: number;
  borderColor: string;
  tableGap: number;
  cellGap: number;
  timeFontSize: number;
  contentFontSize: number;
  breakFontSize: number;
  titleFontSize: number;
  subtitleFontSize: number;
  dayHeaderFontSize: number;
  headerFontSize: number;
  /** 表格四周留白（px） */
  tableMarginTop: number;
  tableMarginBottom: number;
  tableMarginLeft: number;
  tableMarginRight: number;
  /** 整张页面四周留白（px），作用于标题、表格和备注整体 */
  pageMarginTop: number;
  pageMarginBottom: number;
  pageMarginLeft: number;
  pageMarginRight: number;
}

export const defaultTableSettings: TableSettings = {
  cellWidth: 120,
  cellHeight: 80,
  borderWidth: 1,
  borderColor: '#d1d5db',
  tableGap: 24,
  cellGap: 0,
  timeFontSize: 14,
  contentFontSize: 14,
  breakFontSize: 10,
  titleFontSize: 28,
  subtitleFontSize: 20,
  dayHeaderFontSize: 20,
  headerFontSize: 16,
  tableMarginTop: 0,
  tableMarginBottom: 0,
  tableMarginLeft: 0,
  tableMarginRight: 0,
  pageMarginTop: 16,
  pageMarginBottom: 16,
  pageMarginLeft: 0,
  pageMarginRight: 0,
};

/** 可撤销的内容快照（不含筛选、显示开关、表格样式等） */
export interface ContentSnapshot {
  title: string;
  subtitle: string;
  notes: string;
  backendNotes: string;
  date: string;
  timeSlots: TimeSlot[];
  classrooms: Classroom[];
  courses: Course[];
  subjects: string[];
  colorConfig: ColorConfig;
  hiddenGrades: Grade[];
  hiddenSubjects: string[];
  hiddenSlotsByDay: Record<DayType, string[]>;
  customSlotTimes: Record<DayType, Record<string, { startTime: string; endTime: string }>>;
  customSlotColors: Record<DayType, Record<string, { bgColor?: string; textColor?: string }>>;
}

/** 单个项目完整的可持久化数据（与导出配置 data 同构） */
export interface ProjectData extends ContentSnapshot {
  filters: Filters;
  tableSettings: TableSettings;
  hidePlaceholders: boolean;
  showCustomCourses: boolean;
  dimFilteredCourses: boolean;
  verticalLayout: boolean;
  showWeekdays: boolean;
  showElementary: boolean;
  showNotes: boolean;
}

interface HistoryEntry {
  snapshot: ContentSnapshot;
  at: number;
}

interface ScheduleStore extends ContentSnapshot {
  filters: Filters;
  hidePlaceholders: boolean;
  showCustomCourses: boolean;
  dimFilteredCourses: boolean;
  verticalLayout: boolean;
  showWeekdays: boolean;
  showElementary: boolean;
  showNotes: boolean;
  tableSettings: TableSettings;
  editingCourse: Course | null;
  projectId: string;
  projectName: string;
  undoStack: HistoryEntry[];
  redoStack: HistoryEntry[];
  setTitle: (title: string) => void;
  setSubtitle: (subtitle: string) => void;
  setNotes: (notes: string) => void;
  setBackendNotes: (backendNotes: string) => void;
  setDate: (date: string) => void;
  addTimeSlot: (slot: TimeSlot) => void;
  removeTimeSlot: (id: string) => void;
  updateTimeSlot: (slot: TimeSlot) => void;
  toggleTimeSlotBreak: (id: string) => void;
  toggleTimeSlotHidden: (id: string) => void;
  reorderTimeSlots: (newOrder: TimeSlot[]) => void;
  addClassroom: (classroom: Classroom) => void;
  removeClassroom: (id: string) => void;
  updateClassroom: (classroom: Classroom) => void;
  toggleClassroomHidden: (id: string) => void;
  updateCourse: (course: Course) => void;
  clearCourse: (dayType: DayType, timeSlotId: string, classroomId: string) => void;
  setCourseCustomBgColor: (dayType: DayType, timeSlotId: string, classroomId: string, color: string) => void;
  setCourseCustomTextColor: (dayType: DayType, timeSlotId: string, classroomId: string, color: string) => void;
  clearCourseCustomColors: (dayType: DayType, timeSlotId: string, classroomId: string) => void;
  setEditingCourse: (course: Course | null) => void;
  setGradeColor: (grade: Grade, color: string) => void;
  setSubjectColor: (subject: Subject, color: string) => void;
  setDayHeaderColor: (day: DayType, color: string) => void;
  setDayName: (day: DayType, name: string) => void;
  addSubject: (subject: string) => void;
  removeSubject: (subject: string) => void;
  toggleHidePlaceholders: () => void;
  toggleShowCustomCourses: () => void;
  toggleDimFilteredCourses: () => void;
  toggleVerticalLayout: () => void;
  toggleShowWeekdays: () => void;
  toggleShowElementary: () => void;
  toggleShowNotes: () => void;
  toggleSlotVisibility: (day: DayType, slotId: string) => void;
  setDayHiddenSlots: (day: DayType, slotIds: string[]) => void;
  setSlotCustomTime: (day: DayType, slotId: string, startTime: string, endTime: string) => void;
  clearSlotCustomTime: (day: DayType, slotId: string) => void;
  setSlotCustomColor: (day: DayType, slotId: string, bgColor?: string, textColor?: string) => void;
  clearSlotCustomColor: (day: DayType, slotId: string) => void;
  toggleDayFilter: (day: DayType) => void;
  toggleGradeFilter: (grade: Grade) => void;
  toggleSubjectFilter: (subject: Subject) => void;
  selectAllDays: () => void;
  selectAllGrades: () => void;
  selectAllSubjects: () => void;
  clearDaysFilter: () => void;
  clearGradesFilter: () => void;
  clearSubjectsFilter: () => void;
  resetFilters: () => void;
  setTableSettings: (settings: Partial<TableSettings>) => void;
  toggleGradeHidden: (grade: Grade) => void;
  toggleSubjectHidden: (subject: Subject) => void;
  /** 清空排课、备注和自定义颜色，保留时段/教室/科目/标题等结构 */
  clearAllData: () => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  setProjectInfo: (id: string, name: string) => void;
  getProjectData: () => ProjectData;
  loadProject: (data: Partial<ProjectData>, meta: { id: string; name: string }) => void;
  exportSettings: () => string;
  importSettings: (jsonString: string) => void;
}

const emptyDayMap = (): Record<DayType, Record<string, never>> => ({
  '周一': {}, '周二': {}, '周三': {}, '周四': {}, '周五': {}, '周六': {}, '周日': {},
});

const emptyHiddenSlotsByDay = (): Record<DayType, string[]> => ({
  '周一': [], '周二': [], '周三': [], '周四': [], '周五': [], '周六': [], '周日': [],
});

const normalizeTimeSlots = (slots?: TimeSlot[]): TimeSlot[] =>
  (slots || defaultTimeSlots).map((slot) => ({
    id: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    isBreak: slot.isBreak || false,
    breakLabel: slot.breakLabel || '',
    breakHeight: slot.breakHeight || 20,
    hidden: slot.hidden || false,
  }));

const normalizeClassrooms = (classrooms?: Classroom[]): Classroom[] =>
  (classrooms || defaultClassrooms).map((c) => ({ id: c.id, name: c.name, hidden: c.hidden || false }));

const normalizeCourses = (courses?: Course[]): Course[] =>
  (courses || []).map((course) => ({
    id: course.id,
    dayType: course.dayType,
    timeSlotId: course.timeSlotId,
    classroomId: course.classroomId,
    entryType: course.entryType,
    grade: course.grade,
    subject: course.subject,
    customText: course.customText || '',
    customBgColor: course.customBgColor || undefined,
    customTextColor: course.customTextColor || undefined,
  }));

const takeSnapshot = (state: ContentSnapshot & { hiddenGrades?: Grade[]; hiddenSubjects?: string[] }): ContentSnapshot => ({
  title: state.title,
  subtitle: state.subtitle,
  notes: state.notes,
  backendNotes: state.backendNotes,
  date: state.date,
  timeSlots: state.timeSlots,
  classrooms: state.classrooms,
  courses: state.courses,
  subjects: state.subjects,
  colorConfig: state.colorConfig,
  hiddenGrades: state.hiddenGrades || [],
  hiddenSubjects: state.hiddenSubjects || [],
  hiddenSlotsByDay: state.hiddenSlotsByDay,
  customSlotTimes: state.customSlotTimes,
  customSlotColors: state.customSlotColors,
});

/** 连续操作（拖拽/输入）合并为一次历史记录 */
const lastPushAt: Record<string, number> = {};
const shouldPush = (key: string, interval = 600): boolean => {
  const now = Date.now();
  if (lastPushAt[key] && now - lastPushAt[key] < interval) return false;
  lastPushAt[key] = now;
  return true;
};

const HISTORY_LIMIT = 50;

export const useScheduleStore = create<ScheduleStore>()(
  persist(
    (set, get) => ({
      title: defaultTitle,
      subtitle: '',
      notes: '',
      backendNotes: '',
      date: new Date().toISOString().split('T')[0],
      timeSlots: defaultTimeSlots,
      classrooms: defaultClassrooms,
      courses: [],
      subjects: defaultSubjects,
      colorConfig: defaultColorConfig,
      hiddenGrades: [],
      hiddenSubjects: [],
      filters: defaultFilters,
      hidePlaceholders: false,
      showCustomCourses: true,
      dimFilteredCourses: false,
      verticalLayout: false,
      showWeekdays: false,
      showElementary: false,
      showNotes: true,
      hiddenSlotsByDay: emptyHiddenSlotsByDay(),
      customSlotTimes: emptyDayMap(),
      customSlotColors: emptyDayMap(),
      tableSettings: defaultTableSettings,
      editingCourse: null,
      projectId: '',
      projectName: '我的排课',
      undoStack: [],
      redoStack: [],

      // ---------- 撤销 / 重做 ----------
      pushHistory: () => set((state) => ({
        undoStack: [...state.undoStack.slice(-(HISTORY_LIMIT - 1)), { snapshot: takeSnapshot(state), at: Date.now() }],
        redoStack: [],
      })),

      undo: () => set((state) => {
        const entry = state.undoStack[state.undoStack.length - 1];
        if (!entry) return {};
        return {
          ...entry.snapshot,
          editingCourse: null,
          undoStack: state.undoStack.slice(0, -1),
          redoStack: [...state.redoStack.slice(-(HISTORY_LIMIT - 1)), { snapshot: takeSnapshot(state), at: Date.now() }],
        };
      }),

      redo: () => set((state) => {
        const entry = state.redoStack[state.redoStack.length - 1];
        if (!entry) return {};
        return {
          ...entry.snapshot,
          editingCourse: null,
          redoStack: state.redoStack.slice(0, -1),
          undoStack: [...state.undoStack.slice(-(HISTORY_LIMIT - 1)), { snapshot: takeSnapshot(state), at: Date.now() }],
        };
      }),

      // ---------- 文本 ----------
      setTitle: (title) => {
        if (shouldPush('title', 1500)) get().pushHistory();
        set({ title });
      },
      setSubtitle: (subtitle) => {
        if (shouldPush('subtitle', 1500)) get().pushHistory();
        set({ subtitle });
      },
      setNotes: (notes) => {
        if (shouldPush('notes', 1500)) get().pushHistory();
        set({ notes });
      },
      setBackendNotes: (backendNotes) => {
        if (shouldPush('backendNotes', 1500)) get().pushHistory();
        set({ backendNotes });
      },
      setDate: (date) => {
        if (shouldPush('date', 1500)) get().pushHistory();
        set({ date });
      },

      // ---------- 时间段 ----------
      addTimeSlot: (slot) => { get().pushHistory(); set((state) => ({ timeSlots: [...state.timeSlots, slot] })); },
      removeTimeSlot: (id) => { get().pushHistory(); set((state) => ({
        timeSlots: state.timeSlots.filter((s) => s.id !== id),
        courses: state.courses.filter((c) => c.timeSlotId !== id),
      })); },
      updateTimeSlot: (slot) => { if (shouldPush(`updateTimeSlot-${slot.id}`)) get().pushHistory(); set((state) => ({
        timeSlots: state.timeSlots.map((s) => (s.id === slot.id ? slot : s)),
      })); },
      toggleTimeSlotBreak: (id) => { get().pushHistory(); set((state) => ({
        timeSlots: state.timeSlots.map((s) =>
          s.id === id ? { ...s, isBreak: !s.isBreak, breakLabel: s.id === id && !s.isBreak ? '课间休息' : s.breakLabel, breakHeight: s.id === id && !s.isBreak ? Math.round(state.tableSettings.cellHeight * 0.25) : s.breakHeight } : s
        ),
      })); },
      toggleTimeSlotHidden: (id) => { if (shouldPush(`toggleTimeSlotHidden-${id}`)) get().pushHistory(); set((state) => ({
        timeSlots: state.timeSlots.map((s) =>
          s.id === id ? { ...s, hidden: !s.hidden } : s
        ),
      })); },
      reorderTimeSlots: (newOrder) => { get().pushHistory(); set({ timeSlots: newOrder }); },

      // ---------- 教室 ----------
      addClassroom: (classroom) => { get().pushHistory(); set((state) => ({ classrooms: [...state.classrooms, classroom] })); },
      removeClassroom: (id) => { get().pushHistory(); set((state) => ({
        classrooms: state.classrooms.filter((c) => c.id !== id),
        courses: state.courses.filter((c) => c.classroomId !== id),
      })); },
      updateClassroom: (classroom) => { if (shouldPush(`updateClassroom-${classroom.id}`)) get().pushHistory(); set((state) => ({
        classrooms: state.classrooms.map((c) => (c.id === classroom.id ? classroom : c)),
      })); },
      toggleClassroomHidden: (id) => { if (shouldPush(`toggleClassroomHidden-${id}`)) get().pushHistory(); set((state) => ({
        classrooms: state.classrooms.map((c) => (c.id === id ? { ...c, hidden: !c.hidden } : c)),
      })); },

      // ---------- 课程 ----------
      updateCourse: (course) => { get().pushHistory(); set((state) => {
        const existingIndex = state.courses.findIndex(
          (c) => c.dayType === course.dayType && c.timeSlotId === course.timeSlotId && c.classroomId === course.classroomId
        );
        if (existingIndex >= 0) {
          const newCourses = [...state.courses];
          newCourses[existingIndex] = course;
          return { courses: newCourses, editingCourse: null };
        }
        return { courses: [...state.courses, course], editingCourse: null };
      }); },

      clearCourse: (dayType, timeSlotId, classroomId) => { get().pushHistory(); set((state) => ({
        courses: state.courses.filter(
          (c) => !(c.dayType === dayType && c.timeSlotId === timeSlotId && c.classroomId === classroomId)
        ),
        editingCourse: null,
      })); },

      setCourseCustomBgColor: (dayType, timeSlotId, classroomId, color) => {
        if (shouldPush(`cbg-${dayType}-${timeSlotId}-${classroomId}`)) get().pushHistory();
        set((state) => ({
          courses: state.courses.map((c) =>
            c.dayType === dayType && c.timeSlotId === timeSlotId && c.classroomId === classroomId
              ? { ...c, customBgColor: color }
              : c
          ),
        }));
      },

      setCourseCustomTextColor: (dayType, timeSlotId, classroomId, color) => {
        if (shouldPush(`ctc-${dayType}-${timeSlotId}-${classroomId}`)) get().pushHistory();
        set((state) => ({
          courses: state.courses.map((c) =>
            c.dayType === dayType && c.timeSlotId === timeSlotId && c.classroomId === classroomId
              ? { ...c, customTextColor: color }
              : c
          ),
        }));
      },

      clearCourseCustomColors: (dayType, timeSlotId, classroomId) => { get().pushHistory(); set((state) => ({
        courses: state.courses.map((c) =>
          c.dayType === dayType && c.timeSlotId === timeSlotId && c.classroomId === classroomId
            ? { ...c, customBgColor: undefined, customTextColor: undefined }
            : c
        ),
      })); },

      setEditingCourse: (course) => set({ editingCourse: course }),

      // ---------- 颜色 ----------
      setGradeColor: (grade, color) => {
        if (shouldPush(`gradeColor-${grade}`)) get().pushHistory();
        set((state) => ({
          colorConfig: {
            ...state.colorConfig,
            gradeColors: { ...state.colorConfig.gradeColors, [grade]: color },
          },
        }));
      },

      setSubjectColor: (subject, color) => {
        if (shouldPush(`subjectColor-${subject}`)) get().pushHistory();
        set((state) => ({
          colorConfig: {
            ...state.colorConfig,
            subjectColors: { ...state.colorConfig.subjectColors, [subject]: color },
          },
        }));
      },

      setDayHeaderColor: (day, color) => {
        if (shouldPush(`dayHeaderColor-${day}`)) get().pushHistory();
        set((state) => ({
          colorConfig: {
            ...state.colorConfig,
            dayHeaderColors: { ...state.colorConfig.dayHeaderColors, [day]: color },
          },
        }));
      },

      setDayName: (day, name) => {
        if (shouldPush(`dayName-${day}`)) get().pushHistory();
        set((state) => ({
          colorConfig: {
            ...state.colorConfig,
            dayNames: { ...state.colorConfig.dayNames, [day]: name },
          },
        }));
      },

      // ---------- 科目 ----------
      addSubject: (subject) => { get().pushHistory(); set((state) => ({
        subjects: [...state.subjects, subject],
        filters: { ...state.filters, subjects: [...state.filters.subjects, subject] },
        colorConfig: {
          ...state.colorConfig,
          subjectColors: { ...state.colorConfig.subjectColors, [subject]: '#333333' },
        },
      })); },

      removeSubject: (subject) => { get().pushHistory(); set((state) => ({
        subjects: state.subjects.filter((s) => s !== subject),
        filters: { ...state.filters, subjects: state.filters.subjects.filter((s) => s !== subject) },
        hiddenSubjects: state.hiddenSubjects.filter((s) => s !== subject),
        colorConfig: {
          ...state.colorConfig,
          subjectColors: { ...state.colorConfig.subjectColors },
        },
      })); },

      // ---------- 显示开关 ----------
      toggleHidePlaceholders: () => set((state) => ({ hidePlaceholders: !state.hidePlaceholders })),

      toggleShowCustomCourses: () => set((state) => ({ showCustomCourses: !state.showCustomCourses })),

      toggleDimFilteredCourses: () => set((state) => ({ dimFilteredCourses: !state.dimFilteredCourses })),

      toggleVerticalLayout: () => set((state) => ({ verticalLayout: !state.verticalLayout })),

      toggleShowWeekdays: () => set((state) => {
        const newShowWeekdays = !state.showWeekdays;
        let days = state.filters.days;
        if (!newShowWeekdays) {
          days = days.filter((d) => !WEEKDAY_DAYS.includes(d));
        }
        return { showWeekdays: newShowWeekdays, filters: { ...state.filters, days } };
      }),

      toggleShowElementary: () => set((state) => {
        const newShowElementary = !state.showElementary;
        let grades = state.filters.grades;
        if (!newShowElementary) {
          grades = grades.filter((g) => !ELEMENTARY_GRADES.includes(g));
        }
        return { showElementary: newShowElementary, filters: { ...state.filters, grades } };
      }),

      toggleShowNotes: () => set((state) => ({ showNotes: !state.showNotes })),

      // ---------- 隐藏 ----------
      toggleGradeHidden: (grade) => {
        if (shouldPush(`hideGrade-${grade}`)) get().pushHistory();
        set((state) => ({
          hiddenGrades: state.hiddenGrades.includes(grade)
            ? state.hiddenGrades.filter((g) => g !== grade)
            : [...state.hiddenGrades, grade],
        }));
      },

      toggleSubjectHidden: (subject) => {
        if (shouldPush(`hideSubject-${subject}`)) get().pushHistory();
        set((state) => ({
          hiddenSubjects: state.hiddenSubjects.includes(subject)
            ? state.hiddenSubjects.filter((s) => s !== subject)
            : [...state.hiddenSubjects, subject],
        }));
      },

      // ---------- 时段可见性 ----------
      toggleSlotVisibility: (day, slotId) => { get().pushHistory(); set((state) => {
        const current = state.hiddenSlotsByDay[day] || [];
        const isHidden = current.includes(slotId);
        return {
          hiddenSlotsByDay: {
            ...state.hiddenSlotsByDay,
            [day]: isHidden ? current.filter(id => id !== slotId) : [...current, slotId],
          },
        };
      }); },

      setDayHiddenSlots: (day, slotIds) => { get().pushHistory(); set((state) => ({
        hiddenSlotsByDay: {
          ...state.hiddenSlotsByDay,
          [day]: slotIds,
        },
      })); },

      setSlotCustomTime: (day, slotId, startTime, endTime) => {
        if (shouldPush(`slotTime-${day}-${slotId}`)) get().pushHistory();
        set((state) => ({
          customSlotTimes: {
            ...state.customSlotTimes,
            [day]: {
              ...state.customSlotTimes[day],
              [slotId]: { startTime, endTime },
            },
          },
        }));
      },

      clearSlotCustomTime: (day, slotId) => { get().pushHistory(); set((state) => {
        const dayTimes = { ...state.customSlotTimes[day] };
        delete dayTimes[slotId];
        return {
          customSlotTimes: {
            ...state.customSlotTimes,
            [day]: dayTimes,
          },
        };
      }); },

      setSlotCustomColor: (day, slotId, bgColor, textColor) => {
        if (shouldPush(`slotColor-${day}-${slotId}`)) get().pushHistory();
        set((state) => ({
          customSlotColors: {
            ...state.customSlotColors,
            [day]: {
              ...state.customSlotColors[day],
              [slotId]: { bgColor, textColor },
            },
          },
        }));
      },

      clearSlotCustomColor: (day, slotId) => { get().pushHistory(); set((state) => {
        const dayColors = { ...state.customSlotColors[day] };
        delete dayColors[slotId];
        return {
          customSlotColors: {
            ...state.customSlotColors,
            [day]: dayColors,
          },
        };
      }); },

      // ---------- 筛选 ----------
      toggleDayFilter: (day) => set((state) => {
        const days = state.filters.days.includes(day)
          ? state.filters.days.filter((d) => d !== day)
          : [...state.filters.days, day];
        return { filters: { ...state.filters, days } };
      }),

      toggleGradeFilter: (grade) => set((state) => {
        const grades = state.filters.grades.includes(grade)
          ? state.filters.grades.filter((g) => g !== grade)
          : [...state.filters.grades, grade];
        return { filters: { ...state.filters, grades } };
      }),

      toggleSubjectFilter: (subject) => set((state) => {
        const subjects = state.filters.subjects.includes(subject)
          ? state.filters.subjects.filter((s) => s !== subject)
          : [...state.filters.subjects, subject];
        return { filters: { ...state.filters, subjects } };
      }),

      selectAllDays: () => set((state) => ({ filters: { ...state.filters, days: state.showWeekdays ? [...ALL_DAYS] : [...WEEKEND_DAYS] } })),
      selectAllGrades: () => set((state) => ({ filters: { ...state.filters, grades: state.showElementary ? [...ALL_GRADES] : [...SECONDARY_GRADES] } })),
      selectAllSubjects: () => set((state) => ({ filters: { ...state.filters, subjects: [...state.subjects] } })),

      clearDaysFilter: () => set((state) => ({ filters: { ...state.filters, days: [] } })),
      clearGradesFilter: () => set((state) => ({ filters: { ...state.filters, grades: [] } })),
      clearSubjectsFilter: () => set((state) => ({ filters: { ...state.filters, subjects: [] } })),

      resetFilters: () => set((state) => ({
        filters: {
          days: state.showWeekdays ? [...ALL_DAYS] : [...WEEKEND_DAYS],
          grades: state.showElementary ? [...ALL_GRADES] : [...SECONDARY_GRADES],
          subjects: [...state.subjects],
        },
      })),

      setTableSettings: (settings) => set((state) => ({
        tableSettings: { ...state.tableSettings, ...settings },
      })),

      clearAllData: () => {
        get().pushHistory();
        set({
          courses: [],
          notes: '',
          backendNotes: '',
          customSlotColors: emptyDayMap(),
          editingCourse: null,
        });
      },

      // ---------- 多项目 ----------
      setProjectInfo: (id, name) => set({ projectId: id, projectName: name }),

      getProjectData: () => {
        const state = get();
        return {
          ...takeSnapshot(state),
          filters: {
            days: [...state.filters.days],
            grades: [...state.filters.grades],
            subjects: [...state.filters.subjects],
          },
          tableSettings: { ...state.tableSettings },
          hidePlaceholders: state.hidePlaceholders,
          showCustomCourses: state.showCustomCourses,
          dimFilteredCourses: state.dimFilteredCourses,
          verticalLayout: state.verticalLayout,
          showWeekdays: state.showWeekdays,
          showElementary: state.showElementary,
          showNotes: state.showNotes,
        };
      },

      loadProject: (data, meta) => set({
        title: data.title ?? defaultTitle,
        subtitle: data.subtitle ?? '',
        notes: data.notes ?? '',
        backendNotes: data.backendNotes ?? '',
        date: data.date ?? new Date().toISOString().split('T')[0],
        timeSlots: normalizeTimeSlots(data.timeSlots),
        classrooms: normalizeClassrooms(data.classrooms),
        courses: normalizeCourses(data.courses),
        subjects: data.subjects ?? defaultSubjects,
        colorConfig: {
          gradeColors: { ...defaultColorConfig.gradeColors, ...(data.colorConfig?.gradeColors || {}) },
          subjectColors: { ...(data.colorConfig?.subjectColors || {}) },
          dayHeaderColors: { ...defaultColorConfig.dayHeaderColors, ...(data.colorConfig?.dayHeaderColors || {}) },
          dayNames: { ...defaultColorConfig.dayNames, ...(data.colorConfig?.dayNames || {}) },
        },
        hiddenGrades: data.hiddenGrades ?? [],
        hiddenSubjects: data.hiddenSubjects ?? [],
        hiddenSlotsByDay: data.hiddenSlotsByDay ?? emptyHiddenSlotsByDay(),
        customSlotTimes: data.customSlotTimes ?? emptyDayMap(),
        customSlotColors: data.customSlotColors ?? emptyDayMap(),
        tableSettings: { ...defaultTableSettings, ...(data.tableSettings || {}) },
        filters: {
          days: data.filters?.days ?? [...defaultFilters.days],
          grades: data.filters?.grades ?? [...defaultFilters.grades],
          subjects: data.filters?.subjects ?? [...defaultFilters.subjects],
        },
        hidePlaceholders: data.hidePlaceholders ?? false,
        showCustomCourses: data.showCustomCourses ?? true,
        dimFilteredCourses: data.dimFilteredCourses ?? false,
        verticalLayout: data.verticalLayout ?? false,
        showWeekdays: data.showWeekdays ?? false,
        showElementary: data.showElementary ?? false,
        showNotes: data.showNotes ?? true,
        projectId: meta.id,
        projectName: meta.name,
        editingCourse: null,
        undoStack: [],
        redoStack: [],
      }),

      exportSettings: () => {
        const state = get();
        const exportData = {
          version: '1.0',
          exportTime: new Date().toISOString(),
          data: state.getProjectData(),
        };
        return JSON.stringify(exportData, null, 2);
      },

      importSettings: (jsonString) => {
        try {
          const parsed = JSON.parse(jsonString);
          if (parsed.data) {
            get().pushHistory();
            const data = parsed.data;
            set({
              title: data.title || defaultTitle,
              subtitle: data.subtitle || '',
              notes: data.notes || '',
              backendNotes: data.backendNotes || '',
              date: data.date || new Date().toISOString().split('T')[0],
              timeSlots: normalizeTimeSlots(data.timeSlots),
              classrooms: normalizeClassrooms(data.classrooms),
              courses: normalizeCourses(data.courses),
              subjects: data.subjects || defaultSubjects,
              colorConfig: {
                gradeColors: { ...defaultColorConfig.gradeColors, ...(data.colorConfig?.gradeColors || {}) },
                subjectColors: { ...(data.colorConfig?.subjectColors || {}) },
                dayHeaderColors: { ...defaultColorConfig.dayHeaderColors, ...(data.colorConfig?.dayHeaderColors || {}) },
                dayNames: { ...defaultColorConfig.dayNames, ...(data.colorConfig?.dayNames || {}) },
              },
              hiddenGrades: data.hiddenGrades || [],
              hiddenSubjects: data.hiddenSubjects || [],
              tableSettings: { ...defaultTableSettings, ...(data.tableSettings || {}) },
              hidePlaceholders: data.hidePlaceholders ?? false,
              showCustomCourses: data.showCustomCourses ?? true,
              dimFilteredCourses: data.dimFilteredCourses ?? false,
              verticalLayout: data.verticalLayout ?? false,
              showWeekdays: data.showWeekdays ?? false,
              showElementary: data.showElementary ?? false,
              showNotes: data.showNotes ?? true,
              hiddenSlotsByDay: data.hiddenSlotsByDay || emptyHiddenSlotsByDay(),
              customSlotTimes: data.customSlotTimes || emptyDayMap(),
              customSlotColors: data.customSlotColors || emptyDayMap(),
              filters: {
                days: (data.filters?.days || defaultFilters.days),
                grades: (data.filters?.grades || defaultFilters.grades),
                subjects: (data.filters?.subjects || defaultFilters.subjects),
              },
            });
          }
        } catch (error) {
          console.error('导入设置失败:', error);
          alert('导入设置失败，请检查文件格式');
        }
      },
    }),
    {
      name: 'schedule-storage',
      partialize: (state) => ({
        ...state,
        undoStack: [],
        redoStack: [],
        editingCourse: null,
      }),
      merge: (persistedState: unknown, currentState) => {
        if (!persistedState) return currentState;
        const persisted = persistedState as Partial<ScheduleStore>;
        const merged = { ...currentState, ...persisted } as ScheduleStore;

        merged.subtitle = persisted.subtitle || currentState.subtitle;
        merged.notes = persisted.notes || currentState.notes;

        merged.colorConfig = {
          ...currentState.colorConfig,
          ...persisted.colorConfig,
          gradeColors: {
            ...currentState.colorConfig.gradeColors,
            ...(persisted.colorConfig?.gradeColors || {}),
          },
          dayHeaderColors: {
            ...currentState.colorConfig.dayHeaderColors,
            ...(persisted.colorConfig?.dayHeaderColors || {}),
          },
          dayNames: {
            ...currentState.colorConfig.dayNames,
            ...(persisted.colorConfig?.dayNames || {}),
          },
        };

        merged.tableSettings = {
          ...currentState.tableSettings,
          ...(persisted.tableSettings || {}),
        };

        merged.subjects = persisted.subjects || currentState.subjects;
        merged.hiddenGrades = persisted.hiddenGrades || [];
        merged.hiddenSubjects = persisted.hiddenSubjects || [];
        merged.undoStack = [];
        merged.redoStack = [];
        merged.editingCourse = null;

        return merged;
      },
    }
  )
);
