"use client";

import { useState } from "react";

interface FamilyFormProps {
  zoneId: string;
  onAdd: (data: { zoneId: string; name: string; headOfFamily: string; members: number; phone?: string; address?: string }) => Promise<{ success: boolean; error?: string }>;
  onUpdate: (id: string, data: { name?: string; headOfFamily?: string; members?: number; phone?: string | null; address?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onClose: () => void;
  familyToEdit?: {
    id: string;
    name: string;
    headOfFamily: string;
    members: number;
    phone?: string | null;
    address?: string | null;
  };
}

export function FamilyForm({ zoneId, onAdd, onUpdate, onClose, familyToEdit }: FamilyFormProps) {
  const [name, setName] = useState(familyToEdit?.name ?? "");
  const [headOfFamily, setHeadOfFamily] = useState(familyToEdit?.headOfFamily ?? "");
  const [members, setMembers] = useState(familyToEdit?.members ?? 2);
  const [phone, setPhone] = useState(familyToEdit?.phone ?? "");
  const [address, setAddress] = useState(familyToEdit?.address ?? "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !headOfFamily) return;

    setSubmitting(true);

    if (familyToEdit) {
      const result = await onUpdate(familyToEdit.id, {
        name,
        headOfFamily,
        members,
        phone: phone || null,
        address: address || null,
      });
      if (result.success) {
        onClose();
      }
    } else {
      const result = await onAdd({ zoneId, name, headOfFamily, members, phone, address });
      if (result.success) {
        setName("");
        setHeadOfFamily("");
        setMembers(2);
        setPhone("");
        setAddress("");
        onClose();
      }
    }

    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
          {familyToEdit ? "Edit Family" : "Add New Family"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Family Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="e.g. Popescu Family"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Head of Family
            </label>
            <input
              type="text"
              value={headOfFamily}
              onChange={(e) => setHeadOfFamily(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Full name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Number of Members
            </label>
            <input
              type="number"
              min="1"
              value={members}
              onChange={(e) => setMembers(parseInt(e.target.value) || 1)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Phone (optional)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="+40 7xx xxx xxx"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Address (optional)
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Street, Number"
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
              {submitting ? "Adding..." : "Add Family"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
