import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, Timestamp, query, where, orderBy, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Family {
  id: string;
  zoneId: string;
  name: string;
  headOfFamily: string;
  members: number;
  phone?: string;
  address?: string;
  createdAt: Timestamp;
}

export function useFamilies(zoneId: string | null) {
  const [families, setFamilies] = useState<Family[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFamilies = async () => {
    if (!zoneId) return;

    try {
      setLoading(true);
      const q = query(
        collection(db, "families"),
        where("zoneId", "==", zoneId),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const familyList: Family[] = [];
      querySnapshot.forEach((doc) => {
        familyList.push({ id: doc.id, ...doc.data() } as Family);
      });
      setFamilies(familyList);
      setError(null);
    } catch (err) {
      setError("Failed to fetch families");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addFamily = async (data: Omit<Family, "id" | "createdAt">) => {
    try {
      await addDoc(collection(db, "families"), {
        ...data,
        createdAt: Timestamp.now(),
      });
      await fetchFamilies();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to add family" };
    }
  };

  const updateFamily = async (id: string, data: Partial<Family>) => {
    try {
      await updateDoc(doc(db, "families", id), data);
      await fetchFamilies();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to update family" };
    }
  };

  const deleteFamily = async (id: string) => {
    try {
      await deleteDoc(doc(db, "families", id));
      await fetchFamilies();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to delete family" };
    }
  };

  useEffect(() => {
    fetchFamilies();
  }, [zoneId]);

  return { families, loading, error, addFamily, updateFamily, deleteFamily, refresh: fetchFamilies };
}
