"use client";

import { useState } from "react";
import { Family } from "@/hooks/useFamilies";
import { FamilyForm } from "./FamilyForm";
import { MemberListContainer } from "./MemberListContainer";

interface FamilyListProps {
  zoneId: string;
  families: Family[];
  loading: boolean;
  onAdd: (data: { zoneId: string; name: string; headOfFamily: string; members: number; phone?: string; address?: string }) => Promise<{ success: boolean; error?: string }>;
  onUpdate: (id: string, data: { name?: string; headOfFamily?: string; members?: number; phone?: string | null; address?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>;
  onAddMember: (familyId: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onUpdateMember: (id: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onDeleteMember: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function FamilyList({ zoneId, families, loading, onAdd, onUpdate, onDelete, onAddMember, onUpdateMember, onDeleteMember }: FamilyListProps) {
  const [showForm, setShowForm] = useState(false);
  const [expandedFamilies, setExpandedFamilies] = useState<Set<string>>(new Set());
  const [familyToEdit, setFamilyToEdit] = useState<Family | undefined>(undefined);

  const toggleFamily = (familyId: string) => {
    setExpandedFamilies((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(familyId)) {
        newSet.delete(familyId);
      } else {
        newSet.add(familyId);
      }
      return newSet;
    });
  };

  if (loading) {
    return <p className="text-center text-gray-500 dark:text-gray-400 py-4">Loading families...</p>;
  }

  return (
    <div className="mt-4 ml-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400">
          Families ({families.length})
        </h4>
        <button
          onClick={() => setShowForm(true)}
          className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          + Add Family
        </button>
      </div>

      {families.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400 italic py-2">
          No families in this zone yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {families.map((family) => {
            const isExpanded = expandedFamilies.has(family.id);
            return (
              <li
                key={family.id}
                className="rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
              >
                <div className="p-3">
                  <div className="flex items-start justify-between">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => toggleFamily(family.id)}
                    >
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {family.name}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Head: {family.headOfFamily}
                        {family.members > 0 && ` • ${family.members} members`}
                      </p>
                      {family.phone && (
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          📞 {family.phone}
                        </p>
                      )}
                      {family.address && (
                        <p className="text-sm text-gray-500 dark:text-gray-500">
                          📍 {family.address}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setFamilyToEdit(family);
                          setShowForm(true);
                        }}
                        className="text-blue-400 hover:text-blue-600 text-sm"
                        title="Edit family"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => onDelete(family.id)}
                        className="text-red-500 hover:text-red-700 text-sm"
                        title="Delete family"
                      >
                        🗑️
                      </button>
                      <span className="text-gray-400 dark:text-gray-500 text-sm">
                        {isExpanded ? "▼" : "▶"}
                      </span>
                    </div>
                  </div>

                  {isExpanded && (
                    <MemberListContainer
                      familyId={family.id}
                      onAddMember={onAddMember}
                      onUpdateMember={onUpdateMember}
                      onDeleteMember={onDeleteMember}
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {showForm && (
        <FamilyForm
          zoneId={zoneId}
          onAdd={onAdd}
          onUpdate={onUpdate}
          familyToEdit={familyToEdit}
          onClose={() => {
            setShowForm(false);
            setFamilyToEdit(undefined);
          }}
        />
      )}
    </div>
  );
}
