import React from 'react';
import { MapPin, Paperclip, Pencil, Trash2, Calendar } from 'lucide-react';
import WeatherBadge from './WeatherBadge';

const STATUS_STYLES = {
  PENDING: 'bg-ink/5 text-ink/60',
  IN_PROGRESS: 'bg-amber-100 text-amber-600',
  DONE: 'bg-pine-100 text-pine-600',
};

const PRIORITY_STYLES = {
  LOW: 'bg-sage-100 text-sage-600',
  MEDIUM: 'bg-amber-100 text-amber-600',
  HIGH: 'bg-rust-100 text-rust-600',
};

const formatDate = (value) => {
  if (!value) return null;
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const TaskCard = ({ task, onEdit, onDelete }) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-ink/10 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-semibold leading-snug text-ink">
          {task.title}
        </h3>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[task.status]}`}
        >
          {task.status.replace('_', ' ')}
        </span>
      </div>

      {task.description && (
        <p className="line-clamp-2 font-body text-sm text-ink/60">{task.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`rounded px-2.5 py-1 font-medium ${PRIORITY_STYLES[task.priority]}`}
        >
          {task.priority}
        </span>

        {task.dueDate && (
          <span className="flex items-center gap-1 rounded bg-ink/5 px-2.5 py-1 font-medium text-ink/60">
            <Calendar size={13} />
            {formatDate(task.dueDate)}
          </span>
        )}

        {task.location && (
          <span className="flex items-center gap-1 rounded bg-ink/5 px-2.5 py-1 font-medium text-ink/60">
            <MapPin size={13} />
            {task.location}
          </span>
        )}

        <WeatherBadge city={task.location} />

        {task.fileUrl && (
          <a
            href={task.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded bg-ink/5 px-2.5 py-1 font-medium text-ink/60 hover:text-pine-600"
          >
            <Paperclip size={13} />
            Attachment
          </a>
        )}
      </div>

      <div className="mt-1 flex items-center gap-2 border-t border-ink/5 pt-3">
        <button
          onClick={() => onEdit(task)}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-body text-xs font-medium text-ink/60 transition hover:bg-ink/5 hover:text-ink"
        >
          <Pencil size={13} />
          Edit
        </button>
        <button
          onClick={() => onDelete(task._id)}
          className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-body text-xs font-medium text-ink/60 transition hover:bg-rust-100 hover:text-rust-600"
        >
          <Trash2 size={13} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
