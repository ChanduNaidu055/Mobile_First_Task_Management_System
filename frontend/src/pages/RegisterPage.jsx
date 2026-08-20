import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const { register, authError } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const ok = await register(form);
    setSubmitting(false);
    if (ok) navigate('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-pine-500 text-white">
            <CheckSquare size={20} />
          </span>
          <h1 className="font-display text-xl font-semibold text-ink">Create your account</h1>
          <p className="font-body text-sm text-ink/50">Start organizing your tasks</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-ink/10 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block font-body text-xs font-medium text-ink/60">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-md border border-ink/15 px-3 py-2 font-body text-sm outline-none focus:border-pine-500"
              placeholder="At least 6 characters"
            />
          </div>

          {authError && <p className="font-body text-sm text-rust-500">{authError}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-pine-500 px-4 py-2 font-body text-sm font-medium text-white transition hover:bg-pine-600 disabled:opacity-60"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center font-body text-sm text-ink/50">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-pine-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
