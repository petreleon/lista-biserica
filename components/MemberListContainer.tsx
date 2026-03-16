"use client";

import { useFamilyMembers } from "@/hooks/useFamilyMembers";
import { MemberList } from "./MemberList";

interface MemberListContainerProps {
  familyId: string;
  onAddMember: (familyId: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onUpdateMember: (id: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onDeleteMember: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function MemberListContainer({ familyId, onAddMember, onUpdateMember, onDeleteMember }: MemberListContainerProps) {
  const { members, loading, addMember, updateMember, deleteMember } = useFamilyMembers(familyId);

  const handleAdd = async (data: any) => {
    return onAddMember(familyId, data);
  };

  const handleUpdate = async (id: string, data: any) => {
    return updateMember(id, data);
  };

  const handleDelete = async (id: string) => {
    return onDeleteMember(id);
  };

  return (
    <MemberList
      familyId={familyId}
      members={members}
      loading={loading}
      onAdd={handleAdd}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    />
  );
}
