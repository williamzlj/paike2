import { Plus, Minus, Pencil, Check, X, Coffee, Palette, Settings2, Eye, EyeOff, FileText, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useScheduleStore, defaultTableSettings } from '../store/scheduleStore';
import { TimeSlot, Classroom, DayType, Grade, ALL_DAYS, ALL_GRADES, SECONDARY_GRADES } from '../types';
import { generateId } from '../utils/helpers';
import NumberField from './ui/NumberField';

/** 一行“标签 + 数字输入（浮出滑条）+ 单位” */
const NumberSettingRow = (props: {
  label: string;
  value: number;
  defaultValue: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
}) => (
  <div className="flex items-center gap-3">
    <label className="w-24 text-sm text-gray-600">{props.label}:</label>
    <NumberField
      value={props.value}
      defaultValue={props.defaultValue}
      min={props.min}
      max={props.max}
      onChange={props.onChange}
    />
    <span className="text-sm text-gray-500">px</span>
  </div>
);

/** 锁定按钮（只影响当前面板的联动，不写入数据） */
const LockButton = ({ locked, onToggle, title }: { locked: boolean; onToggle: () => void; title: string }) => (
  <button
    type="button"
    onClick={onToggle}
    title={title}
    className={`flex h-7 w-7 items-center justify-center rounded border text-sm ${
      locked ? 'border-amber-400 bg-amber-50 text-amber-600' : 'border-gray-300 bg-white text-gray-400 hover:border-amber-300'
    }`}
  >
    {locked ? '🔒' : '🔓'}
  </button>
);

const TableStyleSettings = () => {
  const { tableSettings, setTableSettings } = useScheduleStore();
  const [lockCellSize, setLockCellSize] = useState(false);
  const [lockTopBottom, setLockTopBottom] = useState(false);
  const [lockLeftRight, setLockLeftRight] = useState(false);
  const [lockPageTopBottom, setLockPageTopBottom] = useState(false);
  const [lockPageLeftRight, setLockPageLeftRight] = useState(false);

  const tableMarginTop = tableSettings.tableMarginTop ?? 0;
  const tableMarginBottom = tableSettings.tableMarginBottom ?? 0;
  const tableMarginLeft = tableSettings.tableMarginLeft ?? 0;
  const tableMarginRight = tableSettings.tableMarginRight ?? 0;
  const pageMarginTop = tableSettings.pageMarginTop ?? 0;
  const pageMarginBottom = tableSettings.pageMarginBottom ?? 0;
  const pageMarginLeft = tableSettings.pageMarginLeft ?? 0;
  const pageMarginRight = tableSettings.pageMarginRight ?? 0;

  const updateTableMargin = (
    field: 'tableMarginTop' | 'tableMarginBottom' | 'tableMarginLeft' | 'tableMarginRight',
    raw: number
  ) => {
    const value = Math.max(0, Math.min(300, Number.isNaN(raw) ? 0 : raw));
    if (field === 'tableMarginTop') {
      setTableSettings(lockTopBottom ? { tableMarginTop: value, tableMarginBottom: value } : { tableMarginTop: value });
    } else if (field === 'tableMarginBottom') {
      setTableSettings(lockTopBottom ? { tableMarginTop: value, tableMarginBottom: value } : { tableMarginBottom: value });
    } else if (field === 'tableMarginLeft') {
      setTableSettings(lockLeftRight ? { tableMarginLeft: value, tableMarginRight: value } : { tableMarginLeft: value });
    } else {
      setTableSettings(lockLeftRight ? { tableMarginLeft: value, tableMarginRight: value } : { tableMarginRight: value });
    }
  };

  const updatePageMargin = (
    field: 'pageMarginTop' | 'pageMarginBottom' | 'pageMarginLeft' | 'pageMarginRight',
    raw: number
  ) => {
    const value = Math.max(0, Math.min(300, Number.isNaN(raw) ? 0 : raw));
    if (field === 'pageMarginTop') {
      setTableSettings(lockPageTopBottom ? { pageMarginTop: value, pageMarginBottom: value } : { pageMarginTop: value });
    } else if (field === 'pageMarginBottom') {
      setTableSettings(lockPageTopBottom ? { pageMarginTop: value, pageMarginBottom: value } : { pageMarginBottom: value });
    } else if (field === 'pageMarginLeft') {
      setTableSettings(lockPageLeftRight ? { pageMarginLeft: value, pageMarginRight: value } : { pageMarginLeft: value });
    } else {
      setTableSettings(lockPageLeftRight ? { pageMarginLeft: value, pageMarginRight: value } : { pageMarginRight: value });
    }
  };

  const toggleLockCellSize = () => {
    const next = !lockCellSize;
    setLockCellSize(next);
    if (next) setTableSettings({ cellHeight: tableSettings.cellWidth });
  };

  const toggleLockTopBottom = () => {
    const next = !lockTopBottom;
    setLockTopBottom(next);
    if (next) setTableSettings({ tableMarginTop, tableMarginBottom: tableMarginTop });
  };

  const toggleLockLeftRight = () => {
    const next = !lockLeftRight;
    setLockLeftRight(next);
    if (next) setTableSettings({ tableMarginLeft, tableMarginRight: tableMarginLeft });
  };

  const toggleLockPageTopBottom = () => {
    const next = !lockPageTopBottom;
    setLockPageTopBottom(next);
    if (next) setTableSettings({ pageMarginTop, pageMarginBottom: pageMarginTop });
  };

  const toggleLockPageLeftRight = () => {
    const next = !lockPageLeftRight;
    setLockPageLeftRight(next);
    if (next) setTableSettings({ pageMarginLeft, pageMarginRight: pageMarginLeft });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Settings2 size={18} />
        表格样式
      </h3>
      
      <div className="space-y-4">
        <NumberSettingRow
          label="单元格宽度"
          value={tableSettings.cellWidth}
          defaultValue={defaultTableSettings.cellWidth}
          min={40}
          max={300}
          onChange={(v) => setTableSettings(lockCellSize ? { cellWidth: v, cellHeight: v } : { cellWidth: v })}
        />

        <NumberSettingRow
          label="单元格高度"
          value={tableSettings.cellHeight}
          defaultValue={defaultTableSettings.cellHeight}
          min={12}
          max={200}
          onChange={(v) => setTableSettings(lockCellSize ? { cellWidth: v, cellHeight: v } : { cellHeight: v })}
        />
        <div className="flex items-center gap-3">
          <span className="w-24 text-sm text-gray-600">宽高相同</span>
          <LockButton locked={lockCellSize} onToggle={toggleLockCellSize} title={lockCellSize ? '取消宽高锁定' : '锁定宽度和高度相同'} />
        </div>

        <NumberSettingRow
          label="边框粗细"
          value={tableSettings.borderWidth}
          defaultValue={defaultTableSettings.borderWidth}
          min={0}
          max={8}
          onChange={(v) => setTableSettings({ borderWidth: v })}
        />

        <div className="flex items-center gap-3">
          <label className="text-sm text-gray-600 w-24">边框颜色:</label>
          <input
            type="color"
            value={tableSettings.borderColor}
            onChange={(e) => setTableSettings({ borderColor: e.target.value })}
            className="w-12 h-8 rounded cursor-pointer border border-gray-300"
          />
          <span className="text-sm text-gray-500">{tableSettings.borderColor}</span>
        </div>

        <NumberSettingRow
          label="表格间距"
          value={tableSettings.tableGap}
          defaultValue={defaultTableSettings.tableGap}
          min={0}
          max={100}
          onChange={(v) => setTableSettings({ tableGap: v })}
        />

        <NumberSettingRow
          label="单元格间距"
          value={tableSettings.cellGap}
          defaultValue={defaultTableSettings.cellGap}
          min={0}
          max={40}
          onChange={(v) => setTableSettings({ cellGap: v })}
        />

        <NumberSettingRow
          label="时间字体"
          value={tableSettings.timeFontSize}
          defaultValue={defaultTableSettings.timeFontSize}
          min={8}
          max={40}
          onChange={(v) => setTableSettings({ timeFontSize: v })}
        />

        <NumberSettingRow
          label="内容字体"
          value={tableSettings.contentFontSize}
          defaultValue={defaultTableSettings.contentFontSize}
          min={8}
          max={40}
          onChange={(v) => setTableSettings({ contentFontSize: v })}
        />

        <NumberSettingRow
          label="休息字体"
          value={tableSettings.breakFontSize}
          defaultValue={defaultTableSettings.breakFontSize}
          min={6}
          max={30}
          onChange={(v) => setTableSettings({ breakFontSize: v })}
        />

        <NumberSettingRow
          label="主标题字体"
          value={tableSettings.titleFontSize}
          defaultValue={defaultTableSettings.titleFontSize}
          min={12}
          max={72}
          onChange={(v) => setTableSettings({ titleFontSize: v })}
        />

        <NumberSettingRow
          label="小标题字体"
          value={tableSettings.subtitleFontSize}
          defaultValue={defaultTableSettings.subtitleFontSize}
          min={10}
          max={48}
          onChange={(v) => setTableSettings({ subtitleFontSize: v })}
        />

        <NumberSettingRow
          label="日期标题字体"
          value={tableSettings.dayHeaderFontSize}
          defaultValue={defaultTableSettings.dayHeaderFontSize}
          min={10}
          max={48}
          onChange={(v) => setTableSettings({ dayHeaderFontSize: v })}
        />

        <NumberSettingRow
          label="表头字体"
          value={tableSettings.headerFontSize}
          defaultValue={defaultTableSettings.headerFontSize}
          min={8}
          max={40}
          onChange={(v) => setTableSettings({ headerFontSize: v })}
        />

        <div className="mt-2 border-t border-gray-100 pt-3 text-sm font-medium text-gray-700">表格边距</div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-gray-600">上</label>
          <NumberField value={tableMarginTop} defaultValue={0} onChange={(v) => updateTableMargin('tableMarginTop', v)} />
          <label className="ml-1 text-sm text-gray-600">下</label>
          <NumberField value={tableMarginBottom} defaultValue={0} onChange={(v) => updateTableMargin('tableMarginBottom', v)} />
          <LockButton locked={lockTopBottom} onToggle={toggleLockTopBottom} title={lockTopBottom ? '取消上下边距锁定' : '锁定上下边距相同'} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-gray-600">左</label>
          <NumberField value={tableMarginLeft} defaultValue={0} onChange={(v) => updateTableMargin('tableMarginLeft', v)} />
          <label className="ml-1 text-sm text-gray-600">右</label>
          <NumberField value={tableMarginRight} defaultValue={0} onChange={(v) => updateTableMargin('tableMarginRight', v)} />
          <LockButton locked={lockLeftRight} onToggle={toggleLockLeftRight} title={lockLeftRight ? '取消左右边距锁定' : '锁定左右边距相同'} />
        </div>
        <p className="text-xs text-gray-400">表格边距作用于预览、打印和图片 / PDF 导出。</p>

        <div className="mt-2 border-t border-gray-100 pt-3 text-sm font-medium text-gray-700">页面边距</div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-gray-600">上</label>
          <NumberField value={pageMarginTop} defaultValue={defaultTableSettings.pageMarginTop} onChange={(v) => updatePageMargin('pageMarginTop', v)} />
          <label className="ml-1 text-sm text-gray-600">下</label>
          <NumberField value={pageMarginBottom} defaultValue={defaultTableSettings.pageMarginBottom} onChange={(v) => updatePageMargin('pageMarginBottom', v)} />
          <LockButton locked={lockPageTopBottom} onToggle={toggleLockPageTopBottom} title={lockPageTopBottom ? '取消页面上下边距锁定' : '锁定页面上下边距相同'} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-gray-600">左</label>
          <NumberField value={pageMarginLeft} defaultValue={0} onChange={(v) => updatePageMargin('pageMarginLeft', v)} />
          <label className="ml-1 text-sm text-gray-600">右</label>
          <NumberField value={pageMarginRight} defaultValue={0} onChange={(v) => updatePageMargin('pageMarginRight', v)} />
          <LockButton locked={lockPageLeftRight} onToggle={toggleLockPageLeftRight} title={lockPageLeftRight ? '取消页面左右边距锁定' : '锁定页面左右边距相同'} />
        </div>
        <p className="text-xs text-gray-400">页面边距是标题、表格和备注整体的四周留白。</p>
      </div>
    </div>
  );
};

const TimeSlotManager = () => {
  const { timeSlots, addTimeSlot, removeTimeSlot, updateTimeSlot, toggleTimeSlotBreak, toggleTimeSlotHidden, reorderTimeSlots } = useScheduleStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStart, setNewStart] = useState('08:00');
  const [newEnd, setNewEnd] = useState('09:00');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleAdd = () => {
    const newSlot: TimeSlot = {
      id: generateId(),
      startTime: newStart,
      endTime: newEnd,
    };
    addTimeSlot(newSlot);
    setNewStart('08:00');
    setNewEnd('09:00');
    setIsAdding(false);
  };

  const handleStartEdit = (slot: TimeSlot) => {
    setEditingId(slot.id);
    setEditStart(slot.startTime);
    setEditEnd(slot.endTime);
  };

  const handleSaveEdit = (slot: TimeSlot) => {
    updateTimeSlot({ ...slot, startTime: editStart, endTime: editEnd });
    setEditingId(null);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDrop = (targetIndex: number) => {
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    
    const newSlots = [...timeSlots];
    const [draggedItem] = newSlots.splice(draggedIndex, 1);
    newSlots.splice(targetIndex, 0, draggedItem);
    reorderTimeSlots(newSlots);
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleUpdateBreakLabel = (slot: TimeSlot, label: string) => {
    updateTimeSlot({ ...slot, breakLabel: label || '课间休息' });
  };

  const handleUpdateBreakHeight = (slot: TimeSlot, height: number) => {
    updateTimeSlot({ ...slot, breakHeight: height });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center justify-between">
        <span>时间段管理</span>
        <span className="text-xs text-gray-500 font-normal">拖动右侧图标可排序</span>
      </h3>
      
      <div className="space-y-2">
        {timeSlots.map((slot, index) => (
          <div
            key={slot.id}
            className={`p-2 rounded transition-all ${
              slot.isBreak ? 'bg-gray-200' : ''
            } ${
              slot.hidden ? 'bg-yellow-50 border border-yellow-200' : ''
            } ${dragOverIndex === index ? 'border-2 border-dashed border-blue-400' : ''} ${
              draggedIndex === index ? 'opacity-50' : ''
            }`}
            draggable={editingId !== slot.id && !slot.hidden}
            onDragStart={() => handleDragStart(index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            onDrop={() => handleDrop(index)}
          >
            {editingId === slot.id ? (
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="time"
                  value={editStart}
                  onChange={(e) => setEditStart(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="time"
                  value={editEnd}
                  onChange={(e) => setEditEnd(e.target.value)}
                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                />
                <button
                  onClick={() => handleSaveEdit(slot)}
                  className="p-1 text-green-600 hover:bg-green-100 rounded"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <span className="cursor-move text-gray-400 hover:text-gray-600">⋮⋮</span>
                  <span className={`flex-1 text-sm ${slot.isBreak ? 'text-gray-500' : 'text-gray-700'} ${slot.hidden ? 'opacity-50 line-through' : ''}`}>
                    {slot.startTime} - {slot.endTime}
                    {slot.hidden && <span className="ml-1 text-xs text-gray-400">(已隐藏)</span>}
                  </span>
                  <button
                    onClick={() => toggleTimeSlotHidden(slot.id)}
                    className={`p-1 rounded transition-colors ${
                      slot.hidden 
                        ? 'bg-yellow-100 text-yellow-600' 
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                    title={slot.hidden ? '显示' : '隐藏'}
                  >
                    {slot.hidden ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                  <button
                    onClick={() => toggleTimeSlotBreak(slot.id)}
                    className={`p-1 rounded transition-colors ${
                      slot.isBreak 
                        ? 'bg-gray-300 text-gray-600' 
                        : 'text-amber-600 hover:bg-amber-100'
                    }`}
                    title={slot.isBreak ? '取消休息' : '设为休息时间'}
                  >
                    <Coffee size={16} />
                  </button>
                  <button
                    onClick={() => handleStartEdit(slot)}
                    className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => removeTimeSlot(slot.id)}
                    className="p-1 text-red-600 hover:bg-red-100 rounded"
                  >
                    <Minus size={14} />
                  </button>
                </div>
                
                {slot.isBreak && (
                  <div className="mt-2 ml-6 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">文字:</label>
                      <input
                        type="text"
                        value={slot.breakLabel || '课间休息'}
                        onChange={(e) => handleUpdateBreakLabel(slot, e.target.value)}
                        className="px-2 py-1 border border-gray-300 rounded text-xs w-24"
                        placeholder="课间休息"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-xs text-gray-500">高度:</label>
                      <input
                        type="number"
                        min="3"
                        max="200"
                        value={slot.breakHeight || 20}
                        onChange={(e) => {
                          const val = Math.max(3, Math.min(200, Number(e.target.value)));
                          handleUpdateBreakHeight(slot, val);
                        }}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-xs text-center"
                      />
                      <span className="text-xs text-gray-400">px</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {isAdding ? (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="time"
            value={newStart}
            onChange={(e) => setNewStart(e.target.value)}
            className="px-2 py-1 border border-gray-300 rounded text-sm"
          />
          <span className="text-gray-500">-</span>
          <input
            type="time"
            value={newEnd}
            onChange={(e) => setNewEnd(e.target.value)}
            className="px-2 py-1 border border-gray-300 rounded text-sm"
          />
          <button
            onClick={handleAdd}
            className="p-1 text-green-600 hover:bg-green-100 rounded"
          >
            <Check size={16} />
          </button>
          <button
            onClick={() => setIsAdding(false)}
            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-3 flex items-center gap-1 text-amber-600 hover:text-amber-700 text-sm font-medium"
        >
          <Plus size={14} />
          添加时间段
        </button>
      )}
    </div>
  );
};

const ClassroomManager = () => {
  const { classrooms, addClassroom, removeClassroom, updateClassroom, toggleClassroomHidden } = useScheduleStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      const newClassroom: Classroom = {
        id: generateId(),
        name: newName.trim(),
      };
      addClassroom(newClassroom);
      setNewName('');
      setIsAdding(false);
    }
  };

  const handleStartEdit = (classroom: Classroom) => {
    setEditingId(classroom.id);
    setEditName(classroom.name);
  };

  const handleSaveEdit = (classroom: Classroom) => {
    if (editName.trim()) {
      updateClassroom({ ...classroom, name: editName.trim() });
      setEditingId(null);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">教室管理</h3>
      
      <div className="space-y-2">
        {classrooms.map((classroom) => (
          <div key={classroom.id} className="flex items-center gap-2">
            {editingId === classroom.id ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                />
                <button
                  onClick={() => handleSaveEdit(classroom)}
                  className="p-1 text-green-600 hover:bg-green-100 rounded"
                >
                  <Check size={16} />
                </button>
                <button
                  onClick={() => setEditingId(null)}
                  className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <>
                <span className={`flex-1 ${classroom.hidden ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                  {classroom.name}
                  {classroom.hidden && <span className="ml-1 text-xs text-gray-400">(已隐藏)</span>}
                </span>
                <button
                  onClick={() => toggleClassroomHidden(classroom.id)}
                  className={`p-1 rounded transition-colors ${classroom.hidden ? 'bg-yellow-100 text-yellow-600' : 'text-gray-500 hover:bg-gray-100'}`}
                  title={classroom.hidden ? '显示该教室列' : '隐藏该教室列'}
                >
                  {classroom.hidden ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
                <button
                  onClick={() => handleStartEdit(classroom)}
                  className="p-1 text-blue-600 hover:bg-blue-100 rounded"
                >
                  <Pencil size={14} />
                </button>
                <button
                  onClick={() => removeClassroom(classroom.id)}
                  className="p-1 text-red-600 hover:bg-red-100 rounded"
                >
                  <Minus size={14} />
                </button>
              </>
            )}
          </div>
        ))}
      </div>

      {isAdding ? (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="输入教室名称"
            className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
            autoFocus
          />
          <button
            onClick={handleAdd}
            className="p-1 text-green-600 hover:bg-green-100 rounded"
          >
            <Check size={16} />
          </button>
          <button
            onClick={() => setIsAdding(false)}
            className="p-1 text-gray-600 hover:bg-gray-100 rounded"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-3 flex items-center gap-1 text-amber-600 hover:text-amber-700 text-sm font-medium"
        >
          <Plus size={14} />
          添加教室
        </button>
      )}
    </div>
  );
};

const SubjectManager = () => {
  const { subjects, addSubject, removeSubject, colorConfig, setSubjectColor } = useScheduleStore();
  const [newSubject, setNewSubject] = useState('');

  const handleAdd = () => {
    if (newSubject.trim() && !subjects.includes(newSubject.trim())) {
      addSubject(newSubject.trim());
      setNewSubject('');
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">科目管理</h3>
      
      <div className="space-y-2">
        {subjects.map((subject) => (
          <div key={subject} className="flex items-center gap-2">
            <span className="flex-1 text-gray-700">{subject}</span>
            <input
              type="color"
              value={colorConfig.subjectColors[subject] || '#333333'}
              onChange={(e) => setSubjectColor(subject, e.target.value)}
              className="w-8 h-8 rounded cursor-pointer border border-gray-300"
              title="修改颜色"
            />
            <button
              onClick={() => removeSubject(subject)}
              className="p-1 text-red-600 hover:bg-red-100 rounded"
              title="删除科目"
            >
              <Minus size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <input
          type="text"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
          placeholder="输入新科目名称"
          className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
        />
        <button
          onClick={handleAdd}
          disabled={!newSubject.trim()}
          className="p-1 text-green-600 hover:bg-green-100 rounded disabled:opacity-50"
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
};

const ColorSettings = () => {
  const { colorConfig, setGradeColor, setDayHeaderColor, setDayName, showElementary } = useScheduleStore();
  const visibleGrades = showElementary ? ALL_GRADES : SECONDARY_GRADES;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3">颜色设置</h3>
      
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-2">日期名称</h4>
          <div className="grid grid-cols-3 gap-2">
            {ALL_DAYS.map((day: DayType) => (
              <div key={day} className="flex items-center gap-1">
                <span className="text-xs text-gray-400">{day}:</span>
                <input
                  type="text"
                  value={colorConfig.dayNames[day]}
                  onChange={(e) => setDayName(day, e.target.value)}
                  className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                  placeholder={day}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
            <Palette size={14} />
            日期标题颜色
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {ALL_DAYS.map((day: DayType) => (
              <div key={day} className="flex items-center gap-2">
                <span className="w-10 shrink-0 text-sm text-gray-700">{colorConfig.dayNames[day]}</span>
                <input
                  type="color"
                  value={colorConfig.dayHeaderColors[day]}
                  onChange={(e) => setDayHeaderColor(day, e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border border-gray-300"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-600 mb-2">年级背景色</h4>
          <div className="grid grid-cols-2 gap-2">
            {visibleGrades.map((grade) => (
              <div key={grade} className="flex items-center gap-2">
                <span className="w-10 shrink-0 text-sm text-gray-700">{grade}</span>
                <input
                  type="color"
                  value={colorConfig.gradeColors[grade]}
                  onChange={(e) => setGradeColor(grade, e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border border-gray-300"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const BackendNotesSettings = () => {
  const { backendNotes, setBackendNotes } = useScheduleStore();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-1 flex items-center gap-2">
        <FileText size={18} />
        后台备注
      </h3>
      <p className="mb-3 text-xs text-gray-400">（仅在设置中显示，不导出）</p>
      
      <textarea
        value={backendNotes}
        onChange={(e) => setBackendNotes(e.target.value)}
        placeholder="在此处添加仅供内部查看的备注信息，不会显示在排课表中..."
        className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      
      <div className="mt-2 text-xs text-gray-400">
        {backendNotes.length} 字符
      </div>
    </div>
  );
};

const GeneralSettings = () => {
  const { showWeekdays, toggleShowWeekdays, showElementary, toggleShowElementary, showNotes, toggleShowNotes } = useScheduleStore();

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Settings2 size={18} />
        通用设置
      </h3>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-700">显示周一到周四排课</span>
            <p className="text-xs text-gray-400 mt-0.5">正常情况下不需要开启</p>
          </div>
          <button
            onClick={toggleShowWeekdays}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              showWeekdays ? 'bg-amber-500' : 'bg-gray-300'
            }`}
            title={showWeekdays ? '点击关闭' : '点击开启'}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showWeekdays ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-700">显示小学年级</span>
            <p className="text-xs text-gray-400 mt-0.5">正常情况下不需要开启</p>
          </div>
          <button
            onClick={toggleShowElementary}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              showElementary ? 'bg-amber-500' : 'bg-gray-300'
            }`}
            title={showElementary ? '点击关闭' : '点击开启'}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showElementary ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-700">显示备注说明</span>
            <p className="text-xs text-gray-400 mt-0.5">关闭后截图不包含备注</p>
          </div>
          <button
            onClick={toggleShowNotes}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              showNotes ? 'bg-amber-500' : 'bg-gray-300'
            }`}
            title={showNotes ? '点击关闭' : '点击开启'}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                showNotes ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
};

/** 隐藏内容：年级 / 科目 / 教室，隐藏后在预览、打印和导出中都不显示 */
const HiddenContentSettings = () => {
  const {
    hiddenGrades, hiddenSubjects, classrooms, subjects, showElementary,
    toggleGradeHidden, toggleSubjectHidden, toggleClassroomHidden,
  } = useScheduleStore();
  const visibleGrades = (showElementary ? ALL_GRADES : SECONDARY_GRADES) as Grade[];

  const chipClass = (hidden: boolean) =>
    `px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
      hidden
        ? 'border-gray-300 bg-gray-100 text-gray-400 line-through'
        : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
    }`;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <EyeOff size={18} />
        隐藏内容
      </h3>
      <p className="text-xs text-gray-400 mb-3">
        点击标签隐藏对应内容（再点恢复），隐藏后在预览、打印和导出中都不显示；与顶部筛选互不影响。
      </p>

      <h4 className="text-sm font-medium text-gray-600 mb-2">年级</h4>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {visibleGrades.map((grade) => (
          <button key={grade} className={chipClass(hiddenGrades.includes(grade))} onClick={() => toggleGradeHidden(grade)}>
            {grade}
          </button>
        ))}
      </div>

      <h4 className="text-sm font-medium text-gray-600 mb-2">科目</h4>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {subjects.map((subject) => (
          <button key={subject} className={chipClass(hiddenSubjects.includes(subject))} onClick={() => toggleSubjectHidden(subject)}>
            {subject}
          </button>
        ))}
      </div>

      <h4 className="text-sm font-medium text-gray-600 mb-2">教室</h4>
      <div className="flex flex-wrap gap-1.5">
        {classrooms.map((classroom) => (
          <button key={classroom.id} className={chipClass(!!classroom.hidden)} onClick={() => toggleClassroomHidden(classroom.id)}>
            {classroom.name}
          </button>
        ))}
      </div>
    </div>
  );
};

/** 数据：清空排课/备注/颜色，带撤销入口 */
const DataSettings = () => {
  const { clearAllData, undo, redo, undoStack, redoStack } = useScheduleStore();

  const handleClear = () => {
    if (confirm('确定清空全部排课、备注和自定义颜色？此操作可用 Ctrl+Z 撤销。')) {
      clearAllData();
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <Trash2 size={18} />
        数据
      </h3>
      <p className="text-xs text-gray-400 mb-3">
        清空排课、备注和颜色，保留学期标题、时段、教室、科目和表格样式。
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={handleClear}
          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50 hover:border-red-400"
        >
          清空排课 / 备注 / 颜色
        </button>
        <button
          onClick={undo}
          disabled={undoStack.length === 0}
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          title="撤销（Ctrl+Z）"
        >
          撤销
        </button>
        <button
          onClick={redo}
          disabled={redoStack.length === 0}
          className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          title="重做（Ctrl+Shift+Z）"
        >
          重做
        </button>
      </div>
    </div>
  );
};

/** 排版标签：标题、表格样式、表格/页面边距 */
export const LayoutSettingsPanel = () => (
  <div className="p-4 space-y-4">
    <GeneralSettings />
    <TableStyleSettings />
  </div>
);

/** 排课标签：隐藏内容、时段、教室、科目、颜色 */
export const ContentSettingsPanel = () => (
  <div className="p-4 space-y-4">
    <HiddenContentSettings />
    <TimeSlotManager />
    <ClassroomManager />
    <SubjectManager />
    <ColorSettings />
  </div>
);

/** 数据标签：清空/撤销、后台备注 */
export const DataSettingsPanel = () => (
  <div className="p-4 space-y-4">
    <DataSettings />
    <BackendNotesSettings />
  </div>
);
