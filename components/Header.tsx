"use client";

import { useAuth } from "@/components/AuthProvider";

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="mb-12 text-center">
      <h1 className="text-4xl font-bold text-blue-900 dark:text-blue-100">
        Lista Zone
      </h1>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Zone Directory Application
      </p>
      {user && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            Logged in as: {user.email}
          </span>
          <button
            onClick={logout}
            className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
