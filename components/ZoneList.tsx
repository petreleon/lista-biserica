"use client";

import { useState } from "react";
import { Zone } from "@/hooks/useZones";
import { useFamilies } from "@/hooks/useFamilies";
import { FamilyList } from "./FamilyList";
import { ZoneForm } from "./ZoneForm";

interface ZoneListProps {
  zones: Zone[];
  loading: boolean;
  onAddZone: (name: string, location: string) => Promise<{ success: boolean; error?: string }>;
  onUpdateZone: (id: string, name: string, location: string) => Promise<{ success: boolean; error?: string }>;
  onDeleteZone: (id: string) => Promise<{ success: boolean; error?: string }>;
  onAddFamily: (zoneId: string, data: { zoneId: string; name: string; headOfFamily: string; members: number; phone?: string; address?: string }) => Promise<{ success: boolean; error?: string }>;
  onUpdateFamily: (id: string, data: { name?: string; headOfFamily?: string; members?: number; phone?: string | null; address?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onDeleteFamily: (zoneId: string, id: string) => Promise<{ success: boolean; error?: string }>;
  onAddMember: (familyId: string, data: { familyId: string; name: string; relationship: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onUpdateMember: (id: string, data: { name?: string; relationship?: string; age?: number | null; phone?: string | null; baptized?: boolean; notes?: string | null }) => Promise<{ success: boolean; error?: string }>;
  onDeleteMember: (id: string) => Promise<{ success: boolean; error?: string }>;
}

export function ZoneList({ zones, loading, onAddZone, onUpdateZone, onDeleteZone, onAddFamily, onUpdateFamily, onDeleteFamily, onAddMember, onUpdateMember, onDeleteMember }: ZoneListProps) {
  const [expandedZones, setExpandedZones] = useState<Set<string>>(new Set());
  const [zoneToEdit, setZoneToEdit] = useState<Zone | undefined>(undefined);
  const [showZoneForm, setShowZoneForm] = useState(false);

  const toggleZone = (zoneId: string) => {
    setExpandedZones((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(zoneId)) {
        newSet.delete(zoneId);
      } else {
        newSet.add(zoneId);
      }
      return newSet;
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-center text-gray-500 dark:text-gray-400">
          Loading zones...
        </p>
      </div>
    );
  }

  if (zones.length === 0) {
    return (
      <div className="mx-auto max-w-4xl">
        <p className="text-center text-gray-500 dark:text-gray-400">
          No zones added yet. Be the first to add one!
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
          Zones ({zones.length})
        </h2>
        <button
          onClick={() => {
            setZoneToEdit(undefined);
            setShowZoneForm(true);
          }}
          className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400"
        >
          + Add Zone
        </button>
      </div>
      <ul className="space-y-4">
        {zones.map((zone) => {
          const isExpanded = expandedZones.has(zone.id);
          return (
            <li
              key={zone.id}
              className="rounded-lg bg-white p-4 shadow-md transition-shadow hover:shadow-lg dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => toggleZone(zone.id)}
                >
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                    {zone.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">{zone.location}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setZoneToEdit(zone);
                      setShowZoneForm(true);
                    }}
                    className="text-blue-400 hover:text-blue-600 text-sm"
                    title="Edit zone"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => onDeleteZone(zone.id)}
                    className="text-red-500 hover:text-red-700 text-sm"
                    title="Delete zone"
                  >
                    🗑️
                  </button>
                  <span className="text-gray-400 dark:text-gray-500 text-sm">
                    {isExpanded ? "▼" : "▶"}
                  </span>
                </div>
              </div>

              {isExpanded && (
                <FamilyListContainer
                  zoneId={zone.id}
                  onAddFamily={onAddFamily}
                  onUpdateFamily={onUpdateFamily}
                  onDeleteFamily={onDeleteFamily}
                  onAddMember={onAddMember}
                  onUpdateMember={onUpdateMember}
                  onDeleteMember={onDeleteMember}
                />
              )}
            </li>
          );
        })}
      </ul>

      {showZoneForm && (
        <ZoneForm
          onAdd={onAddZone}
          onUpdate={onUpdateZone}
          zoneToEdit={zoneToEdit}
          onClose={() => {
            setShowZoneForm(false);
            setZoneToEdit(undefined);
          }}
        />
      )}
    </div>
  );
}

function FamilyListContainer({
  zoneId,
  onAddFamily,
  onUpdateFamily,
  onDeleteFamily,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
}: {
  zoneId: string;
  onAddFamily: (zoneId: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onUpdateFamily: (id: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onDeleteFamily: (zoneId: string, id: string) => Promise<{ success: boolean; error?: string }>;
  onAddMember: (familyId: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onUpdateMember: (id: string, data: any) => Promise<{ success: boolean; error?: string }>;
  onDeleteMember: (id: string) => Promise<{ success: boolean; error?: string }>;
}) {
  const { families, loading, addFamily, updateFamily, deleteFamily } = useFamilies(zoneId);

  const handleAdd = async (data: any) => {
    return onAddFamily(zoneId, data);
  };

  const handleUpdate = async (id: string, data: any) => {
    return updateFamily(id, data);
  };

  const handleDelete = async (id: string) => {
    return onDeleteFamily(zoneId, id);
  };

  return (
    <FamilyList
      zoneId={zoneId}
      families={families}
      loading={loading}
      onAdd={handleAdd}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
      onAddMember={onAddMember}
      onUpdateMember={onUpdateMember}
      onDeleteMember={onDeleteMember}
    />
  );
}
