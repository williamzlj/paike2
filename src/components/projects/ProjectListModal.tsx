import { useEffect, useState } from 'react';
import { Copy, Pencil, Plus, Star, Trash2, X } from 'lucide-react';
import { useScheduleStore } from '../../store/scheduleStore';
import {
  createProject,
  deleteProject,
  duplicateProject,
  listProjectSummaries,
  renameProject,
  switchProject,
  toggleProjectPinned,
} from '../../services/projectRepo';
import type { ProjectSummary } from '../../services/projectRepo';

interface ProjectListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ProjectListModal = ({ isOpen, onClose }: ProjectListModalProps) => {
  const { projectId } = useScheduleStore();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      setProjects(await listProjectSummaries());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) void refresh();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNew = async () => {
    const name = window.prompt('新项目名称', `排课 ${projects.length + 1}`);
    if (!name?.trim()) return;
    await createProject(name.trim());
    await refresh();
    onClose();
  };

  const handleSwitch = async (id: string) => {
    await switchProject(id);
    await refresh();
    onClose();
  };

  const handleRename = async (project: ProjectSummary) => {
    const name = window.prompt('重命名项目', project.name);
    if (!name?.trim()) return;
    await renameProject(project.id, name.trim());
    await refresh();
  };

  const handleDuplicate = async (id: string) => {
    await duplicateProject(id);
    await refresh();
  };

  const handleDelete = async (project: ProjectSummary) => {
    if (!confirm(`确定删除项目「${project.name}」？此操作不可恢复。`)) return;
    await deleteProject(project.id);
    await refresh();
  };

  const handlePin = async (id: string) => {
    await toggleProjectPinned(id);
    await refresh();
  };

  return (
    <div className="no-print fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h2 className="text-lg font-bold text-gray-800">我的排课</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={handleNew}
              className="flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-600"
            >
              <Plus size={15} />
              新建
            </button>
            <button onClick={onClose} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {loading && projects.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">加载中...</p>
          ) : (
            <div className="space-y-2">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className={`rounded-lg border p-3 transition-colors ${
                    project.id === projectId ? 'border-amber-400 bg-amber-50' : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button onClick={() => handleSwitch(project.id)} className="flex-1 text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-gray-800">{project.name}</span>
                        {project.pinned && <Star size={13} className="fill-amber-400 text-amber-400" />}
                        {project.id === projectId && (
                          <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-medium text-amber-800">当前</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-gray-400">
                        {project.courseCount} 节课 · 更新于 {new Date(project.updatedAt).toLocaleString('zh-CN')}
                      </div>
                    </button>
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => handlePin(project.id)}
                        className={`rounded p-1.5 ${project.pinned ? 'text-amber-500 hover:bg-amber-100' : 'text-gray-400 hover:bg-gray-100'}`}
                        title={project.pinned ? '取消置顶' : '置顶'}
                      >
                        <Star size={14} />
                      </button>
                      <button onClick={() => handleRename(project)} className="rounded p-1.5 text-gray-500 hover:bg-gray-100" title="重命名">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDuplicate(project.id)} className="rounded p-1.5 text-gray-500 hover:bg-gray-100" title="复制项目">
                        <Copy size={14} />
                      </button>
                      <button onClick={() => handleDelete(project)} className="rounded p-1.5 text-red-500 hover:bg-red-50" title="删除项目">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 px-4 py-2 text-xs text-gray-400">
          新建项目会继承当前项目的时段、教室、科目和表格样式，并清空排课与备注。
        </div>
      </div>
    </div>
  );
};

export default ProjectListModal;
