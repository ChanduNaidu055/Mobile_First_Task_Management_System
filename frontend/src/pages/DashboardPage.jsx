import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, ChevronLeft, ChevronRight, ClipboardList } from 'lucide-react';
import Navbar from '../components/Navbar';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import api from '../services/api';

const PAGE_SIZE = 8;

const DashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ page: 1, lastPage: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/tasks', {
        params: {
          page,
          limit: PAGE_SIZE,
          search: search || undefined,
          status: status || undefined,
          priority: priority || undefined,
        },
      });
      setTasks(data.data);
      setMeta(data.meta);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  }, [page, search, status, priority]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    setPage(1);
  }, [search, status, priority]);

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/tasks', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }
      await fetchTasks();
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save task');
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task? This cannot be undone.')) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete task');
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink">Your tasks</h1>
            <p className="font-body text-sm text-ink/50">
              {meta.total} task{meta.total === 1 ? '' : 's'} total
            </p>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-1.5 rounded-md bg-pine-500 px-4 py-2 font-body text-sm font-medium text-white transition hover:bg-pine-600"
          >
            <Plus size={16} />
            New task
          </button>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full rounded-md border border-ink/15 bg-white py-2 pl-9 pr-3 font-body text-sm outline-none focus:border-pine-500"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-md border border-ink/15 bg-white px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="DONE">Done</option>
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-md border border-ink/15 bg-white px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
          >
            <option value="">All priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-rust-100 px-4 py-2 font-body text-sm text-rust-600">
            {error}
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center font-body text-sm text-ink/40">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-ink/15 py-16">
            <ClipboardList size={28} className="text-ink/25" />
            <p className="font-body text-sm text-ink/50">No tasks match your filters yet.</p>
            <button
              onClick={openCreateModal}
              className="mt-1 font-body text-sm font-medium text-pine-600 hover:underline"
            >
              Create your first task
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {tasks.map((task) => (
                <TaskCard key={task._id} task={task} onEdit={openEditModal} onDelete={handleDelete} />
              ))}
            </div>

            {meta.lastPage > 1 && (
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={meta.page <= 1}
                  className="flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-body text-sm text-ink/70 disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Prev
                </button>
                <span className="font-body text-sm text-ink/50">
                  Page {meta.page} of {meta.lastPage}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, meta.lastPage))}
                  disabled={meta.page >= meta.lastPage}
                  className="flex items-center gap-1 rounded-md border border-ink/15 px-3 py-1.5 font-body text-sm text-ink/70 disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <TaskFormModal
        open={modalOpen}
        task={editingTask}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </div>
  );
};

export default DashboardPage;
