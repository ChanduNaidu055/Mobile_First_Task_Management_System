import React from 'react';
import { CheckSquare, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-pine-500 text-paper">
            <CheckSquare size={18} />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-ink">
            Task Manager
          </span>
        </div>

        {user && (
          <div className="flex items-center gap-4">
            <span className="hidden font-body text-sm text-ink/60 sm:inline">
              {user.name}
            </span>
            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1.5 font-body text-sm font-medium text-ink transition hover:border-rust-500 hover:text-rust-500"
            >
              <LogOut size={15} />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
