import { 
  collection, 
  doc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  query,
  where,
  Timestamp,
  orderBy
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Appointment, Status, Priority } from '@/types/appointment';

const APPOINTMENTS_COLLECTION = 'appointments';

export const getAppointments = async (): Promise<Appointment[]> => {
  const q = query(collection(db, APPOINTMENTS_COLLECTION), orderBy('date', 'asc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    date: formatFirebaseDate(doc.data().date)
  })) as Appointment[];
};

export const getAppointmentsByDate = async (date: string): Promise<Appointment[]> => {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('date', '==', date),
    orderBy('time', 'asc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    date: formatFirebaseDate(doc.data().date)
  })) as Appointment[];
};

export const getAppointmentsByWeek = async (startDate: string, endDate: string): Promise<Appointment[]> => {
  const q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    where('date', '>=', startDate),
    where('date', '<=', endDate),
    orderBy('date', 'asc'),
    orderBy('time', 'asc')
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    date: formatFirebaseDate(doc.data().date)
  })) as Appointment[];
};

export const addAppointment = async (appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const docRef = await addDoc(collection(db, APPOINTMENTS_COLLECTION), {
    ...appointment,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  });
  return docRef.id;
};

export const updateAppointment = async (id: string, updates: Partial<Appointment>): Promise<void> => {
  const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, id);
  await updateDoc(appointmentRef, {
    ...updates,
    updatedAt: new Date().toISOString()
  });
};

export const deleteAppointment = async (id: string): Promise<void> => {
  const appointmentRef = doc(db, APPOINTMENTS_COLLECTION, id);
  await deleteDoc(appointmentRef);
};

export const subscribeToAppointments = (
  onUpdate: (appointments: Appointment[]) => void,
  dateRange?: { start: string; end: string }
) => {
  let q = query(
    collection(db, APPOINTMENTS_COLLECTION),
    orderBy('date', 'asc'),
    orderBy('time', 'asc')
  );

  if (dateRange) {
    q = query(
      collection(db, APPOINTMENTS_COLLECTION),
      where('date', '>=', dateRange.start),
      where('date', '<=', dateRange.end),
      orderBy('date', 'asc'),
      orderBy('time', 'asc')
    ) as any;
  }

  return onSnapshot(q, (querySnapshot) => {
    const appointments = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: formatFirebaseDate(doc.data().date)
    })) as Appointment[];
    onUpdate(appointments);
  });
};

// Helper function to format Firebase Timestamp to string date
const formatFirebaseDate = (date: any): string => {
  if (date?.toDate) {
    // If it's a Firestore Timestamp
    return date.toDate().toISOString().split('T')[0];
  } else if (date instanceof Date) {
    // If it's a JavaScript Date
    return date.toISOString().split('T')[0];
  } else if (typeof date === 'string') {
    // If it's already a string, ensure it's in YYYY-MM-DD format
    return date.split('T')[0];
  }
  return date; // Return as is if none of the above
};
