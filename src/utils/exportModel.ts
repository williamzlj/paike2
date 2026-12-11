import { useScheduleStore } from '../store/scheduleStore';
import type { TableSettings } from '../store/scheduleStore';
import { ALL_DAYS, Course, DayType, TimeSlot } from '../types';
import { getVisibleClassrooms, isCourseHiddenByRule } from './visibility';

const EMPTY_BG = '#e5e7eb';

export interface CellModel {
  text: string;
  bgColor: string;
  textColor: string;
  strong: boolean;
}

export interface RowModel {
  slotId: string;
  timeText: string;
  timeBgColor?: string;
  timeTextColor?: string;
  isBreak: boolean;
  cells: CellModel[];
}

export interface DayModel {
  day: DayType;
  dayName: string;
  headerColor: string;
  rows: RowModel[];
}

export interface ScheduleModel {
  title: string;
  subtitle: string;
  date: string;
  notes: string;
  classrooms: { id: string; name: string }[];
  days: DayModel[];
  tableSettings: TableSettings;
}

/**
 * 统一取数：预览、打印、Excel、Word、PDF 都用这一份数据。
 * 隐藏的教室/年级/科目在模型层就被过滤，导出不会显示；筛选与隐藏的语义与页面一致。
 */
export function buildScheduleModel(): ScheduleModel {
  const state = useScheduleStore.getState();
  const classrooms = getVisibleClassrooms(state.classrooms);
  const days = ALL_DAYS.filter((day) => state.filters.days.includes(day));

  const getDisplayTime = (day: DayType, slot: TimeSlot) => {
    const custom = state.customSlotTimes[day]?.[slot.id];
    return custom ? { startTime: custom.startTime, endTime: custom.endTime } : { startTime: slot.startTime, endTime: slot.endTime };
  };

  const findCourse = (day: DayType, slotId: string, classroomId: string): Course | undefined =>
    state.courses.find(
      (c) => c.dayType === day && c.timeSlotId === slotId && c.classroomId === classroomId
    );

  const buildCell = (day: DayType, slotId: string, classroomId: string): CellModel => {
    const course = findCourse(day, slotId, classroomId);
    const empty: CellModel = { text: '', bgColor: EMPTY_BG, textColor: '#999999', strong: false };
    if (!course) return empty;
    if (isCourseHiddenByRule(course, state.hiddenGrades, state.hiddenSubjects)) return empty;

    if (course.entryType === 'custom') {
      if (!state.showCustomCourses || !course.customText) return empty;
      return {
        text: course.customText,
        bgColor: course.customBgColor || '#f0f4ff',
        textColor: course.customTextColor || '#4a5568',
        strong: true,
      };
    }

    if (!course.grade || !course.subject) return empty;
    const text = `${course.grade}${course.subject}`;
    const visibleByFilter =
      state.filters.grades.includes(course.grade) && state.filters.subjects.includes(course.subject);

    if (!visibleByFilter) {
      return state.dimFilteredCourses
        ? { text, bgColor: EMPTY_BG, textColor: '#9ca3af', strong: true }
        : empty;
    }

    return {
      text,
      bgColor: course.customBgColor || state.colorConfig.gradeColors[course.grade],
      textColor: course.customTextColor || state.colorConfig.subjectColors[course.subject] || '#666666',
      strong: true,
    };
  };

  const dayModels: DayModel[] = days.map((day) => {
    const hiddenToday = state.hiddenSlotsByDay[day] || [];
    const visibleSlots = state.timeSlots.filter((slot) => !slot.hidden && !hiddenToday.includes(slot.id));

    return {
      day,
      dayName: state.colorConfig.dayNames[day] || day,
      headerColor: state.colorConfig.dayHeaderColors[day] || '#666666',
      rows: visibleSlots.map((slot) => {
        const time = getDisplayTime(day, slot);
        const customColor = state.customSlotColors[day]?.[slot.id];
        const base = {
          slotId: slot.id,
          timeText: `${time.startTime} - ${time.endTime}`,
          timeBgColor: customColor?.bgColor,
          timeTextColor: customColor?.textColor,
          isBreak: !!slot.isBreak,
          cells: classrooms.map((classroom) =>
            slot.isBreak
              ? { text: slot.breakLabel || '课间休息', bgColor: EMPTY_BG, textColor: '#6b7280', strong: false }
              : buildCell(day, slot.id, classroom.id)
          ),
        };
        return base;
      }),
    };
  });

  return {
    title: state.title,
    subtitle: state.subtitle,
    date: state.date,
    notes: state.notes,
    classrooms: classrooms.map((c) => ({ id: c.id, name: c.name })),
    days: dayModels,
    tableSettings: state.tableSettings,
  };
}
