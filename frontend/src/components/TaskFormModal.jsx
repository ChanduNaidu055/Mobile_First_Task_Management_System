import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  title: '',
  description: '',
  status: 'PENDING',
  priority: 'MEDIUM',
  dueDate: '',
  location: '',
};

const toDateInputValue = (value) => (value ? new Date(value).toISOString().slice(0, 10) : '');

const TaskFormModal = ({ open, task, onClose, onSubmit, submitting }) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'PENDING',
        priority: task.priority || 'MEDIUM',
        dueDate: toDateInputValue(task.dueDate),
        location: task.location || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFile(null);
    setError('');
  }, [task, open]);

  if (!open) return null;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setError('');

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append('file', file);

    const ok = await onSubmit(formData);
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">
            {task ? 'Edit task' : 'New task'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-ink/40 transition hover:bg-ink/5 hover:text-ink"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              placeholder="What needs doing?"
            />
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full resize-none rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              placeholder="Optional details"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-body text-xs font-medium text-ink/60">
                Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="DONE">Done</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-medium text-ink/60">
                Priority
              </label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-body text-xs font-medium text-ink/60">
                Due date
              </label>
              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              />
            </div>
            <div>
              <label className="mb-1 block font-body text-xs font-medium text-ink/60">
                Location
              </label>
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
                placeholder="City for weather"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">
              Attachment
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              className="w-full font-body text-sm text-ink/60 file:mr-3 file:rounded-md file:border-0 file:bg-pine-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-pine-600"
              accept="image/*,.pdf,.doc,.docx"
            />
            {task?.fileUrl && !file && (
              <p className="mt-1 font-body text-xs text-ink/40">
                Current attachment will be kept unless you choose a new file.
              </p>
            )}
          </div>

          {error && <p className="font-body text-sm text-rust-500">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 font-body text-sm font-medium text-ink/60 transition hover:bg-ink/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-md bg-pine-500 px-4 py-2 font-body text-sm font-medium text-white transition hover:bg-pine-600 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : task ? 'Save changes' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;
