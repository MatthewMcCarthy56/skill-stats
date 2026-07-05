"use client";

import { useEffect, useRef, useState } from "react";
import { logout, deleteAccount } from "@/app/actions/auth";
import { Domain } from "@/types/domain";

interface AccountMenuProps {
  username: string;
  domains: Domain[];
  onResetData: () => void;
}

export default function AccountMenu({ username, domains, onResetData }: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(domains, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `skill-stats-${username}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const handleResetData = () => {
    if (window.confirm("Reset all skill data to defaults? This can't be undone.")) {
      onResetData();
      setOpen(false);
    }
  };

  const handleDeleteAccount = (e: React.FormEvent<HTMLFormElement>) => {
    if (
      !window.confirm(
        "Delete your account? This permanently removes your login and can't be undone."
      )
    ) {
      e.preventDefault();
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-right transition-colors hover:border-slate-700"
      >
        <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">
          Account
        </div>
        <div className="truncate text-xl font-bold text-slate-200">
          {username}
        </div>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-10 mt-2 w-44 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-2xl"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleExportData}
            className="block w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800"
          >
            Export data
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleResetData}
            className="block w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800"
          >
            Reset data
          </button>
          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="block w-full px-3 py-2 text-left text-sm text-slate-300 hover:bg-slate-800"
            >
              Log out
            </button>
          </form>
          <form action={deleteAccount} onSubmit={handleDeleteAccount}>
            <button
              type="submit"
              role="menuitem"
              className="block w-full px-3 py-2 text-left text-sm text-rose-400 hover:bg-slate-800"
            >
              Delete account
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
