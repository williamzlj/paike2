import { Classroom, Course, Grade, Subject } from '../types';

/** 可见教室（隐藏的教室整列不显示） */
export const getVisibleClassrooms = (classrooms: Classroom[]): Classroom[] =>
  classrooms.filter((c) => !c.hidden);

/** 判断课程是否被“年级/科目隐藏”规则屏蔽（不区分筛选） */
export const isCourseHiddenByRule = (
  course: Course,
  hiddenGrades: Grade[],
  hiddenSubjects: Subject[]
): boolean => {
  if (course.entryType !== 'course') return false;
  if (course.grade && hiddenGrades.includes(course.grade)) return true;
  if (course.subject && hiddenSubjects.includes(course.subject)) return true;
  return false;
};
