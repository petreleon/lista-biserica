import { useEffect, useState } from "react";
import { collection, addDoc, getDocs, Timestamp, query, orderBy, deleteDoc, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Zone {
  id: string;
  name: string;
  location: string;
  createdAt: Timestamp;
}

export function useZones() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchZones = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, "zones"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const zoneList: Zone[] = [];
      querySnapshot.forEach((doc) => {
        zoneList.push({ id: doc.id, ...doc.data() } as Zone);
      });
      setZones(zoneList);
      setError(null);
    } catch (err) {
      setError("Failed to fetch zones");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addZone = async (name: string, location: string): Promise<{ success: boolean; error?: string }> => {
    if (!name || !location) {
      return { success: false, error: "Name and location are required" };
    }

    try {
      await addDoc(collection(db, "zones"), {
        name,
        location,
        createdAt: Timestamp.now(),
      });
      await fetchZones();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to add zone" };
    }
  };

  const updateZone = async (id: string, name: string, location: string) => {
    try {
      await updateDoc(doc(db, "zones", id), { name, location });
      await fetchZones();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to update zone" };
    }
  };

  const deleteZone = async (id: string) => {
    try {
      await deleteDoc(doc(db, "zones", id));
      await fetchZones();
      return { success: true };
    } catch (err) {
      console.error(err);
      return { success: false, error: "Failed to delete zone" };
    }
  };

  useEffect(() => {
    fetchZones();
  }, []);

  return { zones, loading, error, addZone, updateZone, deleteZone, refresh: fetchZones };
}
