"use client";

import { useState } from "react";

interface ZoneFormProps {
  onAdd: (name: string, location: string) => Promise<{ success: boolean; error?: string }>;
  onUpdate: (id: string, name: string, location: string) => Promise<{ success: boolean; error?: string }>;
  zoneToEdit?: { id: string; name: string; location: string };
  onClose: () => void;
}

export function ZoneForm({ onAdd, onUpdate, zoneToEdit, onClose }: ZoneFormProps) {
  const [name, setName] = useState(zoneToEdit?.name ?? "");
  const [location, setLocation] = useState(zoneToEdit?.location ?? "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !location) return;

    setSubmitting(true);

    if (zoneToEdit) {
      const result = await onUpdate(zoneToEdit.id, name, location);
      if (result.success) {
        onClose();
      }
    } else {
      const result = await onAdd(name, location);
      if (result.success) {
        setName("");
        setLocation("");
      }
    }

    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h2 className="mb-4 text-xl font-semibold text-gray-800 dark:text-gray-200">
          {zoneToEdit ? "Edit Zone" : "Add New Zone"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
        <div className="mb-4">
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Zone Name
          </label>
          <input
            type="text"
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            placeholder="Enter zone name"
          />
        </div>
        <div className="mb-4">
          <label
            htmlFor="location"
            className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Location
          </label>
          <input
            type="text"
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            placeholder="Enter location"
          />
        </div>
        <div className="flex gap-2 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 rounded bg-blue-600 px-4 py-2 font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? "Saving..." : (zoneToEdit ? "Save Changes" : "Add Zone")}
          </button>
        </div>
      </form>
      </div>
    </div>
  );
}
