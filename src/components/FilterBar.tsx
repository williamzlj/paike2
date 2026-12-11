import { RotateCw, Eye, EyeOff, Tag, Palette } from 'lucide-react';
import { DayType, Grade, Subject, ALL_DAYS, ALL_GRADES, WEEKEND_DAYS, SECONDARY_GRADES } from '../types';
import { useScheduleStore } from '../store/scheduleStore';

/** 左侧筛选栏：日期 / 年级 / 科目 + 显示开关 */
const FilterBar = () => {
  const {
    filters,
    subjects,
    hidePlaceholders,
    showCustomCourses,
    dimFilteredCourses,
    verticalLayout,
    showWeekdays,
    showElementary,
    toggleDayFilter,
    toggleGradeFilter,
    toggleSubjectFilter,
    selectAllDays,
    selectAllGrades,
    selectAllSubjects,
    clearDaysFilter,
    clearGradesFilter,
    clearSubjectsFilter,
    resetFilters,
    toggleHidePlaceholders,
    toggleShowCustomCourses,
    toggleDimFilteredCourses,
    toggleVerticalLayout,
  } = useScheduleStore();

  const availableDays = (showWeekdays ? ALL_DAYS : WEEKEND_DAYS) as DayType[];
  const availableGrades = (showElementary ? ALL_GRADES : SECONDARY_GRADES) as Grade[];
  const isAllDaysSelected = availableDays.every((day) => filters.days.includes(day));
  const isAllGradesSelected = availableGrades.every((grade) => filters.grades.includes(grade));
  const isAllSubjectsSelected = filters.subjects.length === subjects.length && subjects.length > 0;

  const chip = (active: boolean, color: 'amber' | 'green' | 'blue') => {
    const activeClass = {
      amber: 'bg-amber-500 text-white',
      green: 'bg-green-500 text-white',
      blue: 'bg-blue-500 text-white',
    }[color];
    return `px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
      active ? activeClass : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
    }`;
  };

  return (
    <div className="space-y-4 p-4">
      <section>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">日期</span>
          {isAllDaysSelected ? (
            <button onClick={clearDaysFilter} className="text-xs text-red-500 hover:text-red-600">取消全选</button>
          ) : (
            <button onClick={selectAllDays} className="text-xs text-amber-600 hover:text-amber-700">全选</button>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {availableDays.map((day) => (
            <button key={day} onClick={() => toggleDayFilter(day)} className={chip(filters.days.includes(day), 'amber')}>
              {day}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">年级</span>
          {isAllGradesSelected ? (
            <button onClick={clearGradesFilter} className="text-xs text-red-500 hover:text-red-600">取消全选</button>
          ) : (
            <button onClick={selectAllGrades} className="text-xs text-green-600 hover:text-green-700">全选</button>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {availableGrades.map((grade) => (
            <button key={grade} onClick={() => toggleGradeFilter(grade)} className={chip(filters.grades.includes(grade), 'green')}>
              {grade}
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-700">科目</span>
          {isAllSubjectsSelected ? (
            <button onClick={clearSubjectsFilter} className="text-xs text-red-500 hover:text-red-600">取消全选</button>
          ) : (
            <button onClick={selectAllSubjects} className="text-xs text-blue-600 hover:text-blue-700">全选</button>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {subjects.map((subject: Subject) => (
            <button key={subject} onClick={() => toggleSubjectFilter(subject)} className={chip(filters.subjects.includes(subject), 'blue')}>
              {subject}
            </button>
          ))}
        </div>
      </section>

      <button
        onClick={resetFilters}
        className="flex w-full items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
      >
        <RotateCw size={14} />
        恢复全部筛选
      </button>

      <section className="border-t border-gray-200 pt-4">
        <div className="mb-2 text-sm font-semibold text-gray-700">显示</div>
        <div className="flex flex-col gap-2">
          <button
            onClick={toggleHidePlaceholders}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
              hidePlaceholders ? 'bg-gray-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={hidePlaceholders ? '显示“点击添加”提示' : '隐藏“点击添加”提示'}
          >
            {hidePlaceholders ? <EyeOff size={16} /> : <Eye size={16} />}
            显示提示文字
          </button>
          <button
            onClick={toggleShowCustomCourses}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
              showCustomCourses ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={showCustomCourses ? '隐藏自定义课程' : '显示自定义课程'}
          >
            <Tag size={14} />
            显示自定义课程
          </button>
          <button
            onClick={toggleDimFilteredCourses}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
              dimFilteredCourses ? 'bg-purple-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={dimFilteredCourses ? '隐藏筛选课程' : '筛选课程深灰色显示'}
          >
            <Palette size={14} />
            深灰显示非筛选课程
          </button>
          <button
            onClick={toggleVerticalLayout}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${
              verticalLayout ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={verticalLayout ? '切换为横向排列' : '切换为纵向排列'}
          >
            <span className="text-base leading-none">{verticalLayout ? '⬇' : '⬅'}</span>
            {verticalLayout ? '竖排' : '横排'}
          </button>
        </div>
      </section>
    </div>
  );
};

export default FilterBar;
