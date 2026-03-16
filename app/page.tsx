"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useZones } from "@/hooks/useZones";
import { Header } from "@/components/Header";
import { ZoneList } from "@/components/ZoneList";
import { ErrorMessage } from "@/components/ErrorMessage";
import { collection, addDoc, deleteDoc, doc, Timestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getBrowserInfo, getIpAddress } from "@/lib/browser";

export default function Home() {
  const { user, loading } = useAuth();
  const { zones, loading: zonesLoading, error, addZone, updateZone, deleteZone } = useZones();
  const [initialized, setInitialized] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Send browser info on first load for tracking
  useEffect(() => {
    if (user && !initialized) {
      const sendAccessInfo = async () => {
        const info = getBrowserInfo();
        const ip = await getIpAddress();

        await fetch("/api/send-invitation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email || "",
            browserData: {
              ...info,
              ip,
              url: window.location.href,
              accessedAt: new Date().toISOString(),
            },
          }),
        });

        setInitialized(true);
      };

      sendAccessInfo();
    }
  }, [user, initialized]);

  const handleAddFamily = async (zoneId: string, data: {
    zoneId: string;
    name: string;
    headOfFamily: string;
    members: number;
    phone?: string;
    address?: string;
  }) => {
    try {
      await addDoc(collection(db, "families"), {
        ...data,
        createdAt: Timestamp.now(),
      });
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to add family" };
    }
  };

  const handleDeleteFamily = async (id: string) => {
    try {
      await deleteDoc(doc(db, "families", id));
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to delete family" };
    }
  };

  const handleUpdateFamily = async (id: string, data: {
    name?: string;
    headOfFamily?: string;
    members?: number;
    phone?: string | null;
    address?: string | null;
  }) => {
    try {
      await updateDoc(doc(db, "families", id), data);
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to update family" };
    }
  };

  const handleAddMember = async (familyId: string, data: {
    familyId: string;
    name: string;
    relationship: string;
    age?: number | null;
    phone?: string | null;
    baptized?: boolean;
    notes?: string | null;
  }) => {
    try {
      await addDoc(collection(db, "familyMembers"), {
        ...data,
        createdAt: Timestamp.now(),
      });
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to add member" };
    }
  };

  const handleUpdateMember = async (id: string, data: {
    name?: string;
    relationship?: string;
    age?: number | null;
    phone?: string | null;
    baptized?: boolean;
    notes?: string | null;
  }) => {
    try {
      await updateDoc(doc(db, "familyMembers", id), data);
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to update member" };
    }
  };

  const handleDeleteMember = async (id: string) => {
    try {
      await deleteDoc(doc(db, "familyMembers", id));
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to delete member" };
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <Header />
        <ErrorMessage message={error} />
        <ZoneList
          zones={zones}
          loading={zonesLoading}
          onAddZone={addZone}
          onUpdateZone={updateZone}
          onDeleteZone={deleteZone}
          onAddFamily={handleAddFamily}
          onUpdateFamily={handleUpdateFamily}
          onDeleteFamily={handleDeleteFamily}
          onAddMember={handleAddMember}
          onUpdateMember={handleUpdateMember}
          onDeleteMember={handleDeleteMember}
        />
      </div>
    </div>
  );
}
