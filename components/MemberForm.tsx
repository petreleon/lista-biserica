"use client";

import { useState } from "react";

interface MemberFormProps {
  familyId: string;
  onAdd: (data: { familyId: string; name: string; relationship: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onUpdate: (id: string, data: { name?: string; relationship?: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onClose: () => void;
  memberToEdit?: {
    id: string;
    name: string;
    relationship: string;
    age?: number | null;
    phone?: string | null;
    baptized?: boolean;
    notes?: string | null;
  };
}

const RELATIONSHIPS = [
  "Capul familiei",
  "Soția",
  "Fiul",
  "Fiica",
  "Bunicul",
  "Bunica",
  "Altul",
];

export function MemberForm({ familyId, onAdd, onUpdate, onClose, memberToEdit }: MemberFormProps) {
  const [name, setName] = useState(memberToEdit?.name ?? "");
  const [relationship, setRelationship] = useState(memberToEdit?.relationship ?? "Capul familiei");
  const [age, setAge] = useState<number | "">(memberToEdit?.age ?? "");
  const [phone, setPhone] = useState(memberToEdit?.phone ?? "");
  const [baptized, setBaptized] = useState(memberToEdit?.baptized ?? true);
  const [notes, setNotes] = useState(memberToEdit?.notes ?? "");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    setSubmitting(true);

    if (memberToEdit) {
      // Edit mode
      const result = await onUpdate(memberToEdit.id, {
        name,
        relationship,
        age: age === "" ? null : Number(age),
        phone: phone || null,
        baptized,
        notes: notes || null,
      });

      if (result.success) {
        onClose();
      }
    } else {
      // Add mode
      const result = await onAdd({
        familyId,
        name,
        relationship,
        age: age === "" ? null : Number(age),
        phone: phone || null,
        baptized,
        notes: notes || null,
      });

      if (result.success) {
        setName("");
        setRelationship("Capul familiei");
        setAge("");
        setPhone("");
        setBaptized(true);
        setNotes("");
        onClose();
      }
    }

    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">
          {memberToEdit ? "Edit Member" : "Add Family Member"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Full name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            >
              {RELATIONSHIPS.map((rel) => (
                <option key={rel} value={rel}>
                  {rel}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Age (optional)
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value === "" ? "" : parseInt(e.target.value))}
                className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                placeholder="Years"
                min="0"
                max="120"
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
                placeholder="+40 7xx..."
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="baptized"
              checked={baptized}
              onChange={(e) => setBaptized(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="baptized" className="text-sm text-gray-700 dark:text-gray-300">
              Baptized
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="Additional notes..."
              rows={2}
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
              {submitting ? "Adding..." : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
