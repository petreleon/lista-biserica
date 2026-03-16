"use client";

import { useState } from "react";
import { FamilyMember } from "@/hooks/useFamilyMembers";
import { MemberForm } from "./MemberForm";

interface MemberListProps {
  familyId: string;
  members: FamilyMember[];
  loading: boolean;
  onAdd: (data: { familyId: string; name: string; relationship: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onUpdate: (id: string, data: { name?: string; relationship?: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onDelete: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function MemberList({ familyId, members, loading, onAdd, onUpdate, onDelete }: MemberListProps) {
  const [showForm, setShowForm] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<FamilyMember | undefined>(undefined);

  if (loading) {
    return <p className="text-center text-gray-500 dark:text-gray-400 py-2 text-sm">Loading members...</p>;
  }

  return (
    <div className="mt-2 ml-4">
      <div className="flex items-center justify-between mb-2">
        <h5 className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
          Members ({members.length})
        </h5>
        <button
          onClick={() => setShowForm(true)}
          className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          + Add Member
        </button>
      </div>

      {members.length === 0 ? (
        <p className="text-xs text-gray-400 dark:text-gray-500 italic py-1">
          No members yet.
        </p>
      ) : (
        <ul className="space-y-1">
          {members.map((member) => (
            <li
              key={member.id}
              className="rounded border border-gray-100 dark:border-gray-700 p-2 bg-white dark:bg-gray-800 text-sm"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {member.name}
                    </span>
                    {member.baptized && (
                      <span className="text-xs text-green-600 dark:text-green-400" title="Baptized">
                        ✝️
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {member.relationship}
                    {member.age && ` • ${member.age} years`}
                  </p>
                  {member.phone && (
                    <p className="text-xs text-gray-400 dark:text-gray-500">
                      📞 {member.phone}
                    </p>
                  )}
                  {member.notes && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 italic mt-1">
                      {member.notes}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setMemberToEdit(member);
                      setShowForm(true);
                    }}
                    className="text-blue-400 hover:text-blue-600 text-xs ml-2"
                    title="Edit member"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDelete(member.id)}
                    className="text-red-400 hover:text-red-600 text-xs ml-2"
                    title="Delete member"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {showForm && (
        <MemberForm
          familyId={familyId}
          onAdd={onAdd}
          onUpdate={onUpdate}
          onClose={() => {
            setShowForm(false);
            setMemberToEdit(undefined);
          }}
          memberToEdit={memberToEdit}
        />
      )}
    </div>
  );
}
