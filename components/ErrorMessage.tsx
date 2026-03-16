"use client";

interface ErrorMessageProps {
  message: string | null;
  onClose?: () => void;
}

export function ErrorMessage({ message, onClose }: ErrorMessageProps) {
  if (!message) return null;

  return (
    <div className="mx-auto mb-6 max-w-md rounded bg-red-100 p-4 text-red-700 dark:bg-red-900 dark:text-red-100">
      <div className="flex items-center justify-between">
        <span>{message}</span>
        {onClose && (
          <button
            onClick={onClose}
            className="ml-4 text-red-700 hover:text-red-900 dark:text-red-100 dark:hover:text-red-300"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
