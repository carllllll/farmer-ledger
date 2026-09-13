import { db } from '../firebase-config.js';
import { collection, addDoc, query, where, orderBy, getDocs } from 'firebase/firestore';

// Records one payment made to one worker.
export async function addSalaryPayment({ workerName, amount, date }) {
  const paymentData = {
    workerName,
    amount,
    date: date || new Date().toISOString(),
  };
  const docRef = await addDoc(collection(db, 'salaries'), paymentData);
  return { id: docRef.id, ...paymentData };
}

// Payment history for one worker, newest first.
export async function getSalaryHistory(workerName) {
  const q = query(
    collection(db, 'salaries'),
    where('workerName', '==', workerName),
    orderBy('date', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Every payment to every worker, newest first.
export async function getAllSalaries() {
  const q = query(collection(db, 'salaries'), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Sum of everything paid to one worker so far.
export async function getTotalPaidToWorker(workerName) {
  const history = await getSalaryHistory(workerName);
  return history.reduce((sum, record) => sum + record.amount, 0);
}
