import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, Timestamp, query, where, orderBy, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface FamilyMember {
  id: string;
  familyId: string;
  name: string;
  relationship: string; // e.g. "Capul familiei", "Soția", "Fiul", "Fiica"
  age?: number;
  phone?: string;
  baptized?: boolean;
  notes?: string;
  createdAt: Timestamp;
}

export function useFamilyMembers(familyId: string | null) {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = async () => {
    if (!familyId) return;

    try {
      setLoading(true);
      const q = query(
        collection(db, "familyMembers"),
        where("familyId", "==", familyId),
        orderBy("createdAt", "asc")
      );
      const querySnapshot = await getDocs(q);
      const membersList: FamilyMember[] = [];
      querySnapshot.forEach((doc) => {
        membersList.push({ id: doc.id, ...doc.data() } as FamilyMember);
      });
      setMembers(membersList);
      setError(null);
    } catch (err) {
      setError("Failed to fetch members");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addMember = async (data: Omit<FamilyMember, "id" | "createdAt">) => {
    try {
      await addDoc(collection(db, "familyMembers"), {
        ...data,
        createdAt: Timestamp.now(),
      });
      await fetchMembers();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to add member" };
    }
  };

  const updateMember = async (id: string, data: Partial<FamilyMember>) => {
    try {
      await updateDoc(doc(db, "familyMembers", id), data);
      await fetchMembers();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to update member" };
    }
  };

  const deleteMember = async (id: string) => {
    try {
      await deleteDoc(doc(db, "familyMembers", id));
      await fetchMembers();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to delete member" };
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [familyId]);

  return { members, loading, error, addMember, updateMember, deleteMember, refresh: fetchMembers };
}
