import { db } from '../firebase-config.js';
import {
  collection,
  doc,
  runTransaction,
  increment,
  query,
  where,
  orderBy,
  getDocs,
  getDoc,
} from 'firebase/firestore';

/**
 * Records a sale and atomically updates that produce's running totals.
 * produce: 'milk' | 'watermelon' | 'pig' (or any string she uses consistently)
 * quantity: number sold (liters, count, whatever unit she uses for that produce)
 * unitPrice: price per unit in KES
 * buyer: who she sold it to
 */
export async function addSale({ produce, quantity, unitPrice, buyer, date }) {
  const total = quantity * unitPrice;
  const saleData = {
    produce,
    quantity,
    unitPrice,
    total,
    buyer,
    date: date || new Date().toISOString(),
  };

  const totalsRef = doc(db, 'totals', produce);
  const salesRef = doc(collection(db, 'sales'));

  await runTransaction(db, async (transaction) => {
    // Reads must happen before any writes inside a Firestore transaction.
    const totalsDoc = await transaction.get(totalsRef);

    transaction.set(salesRef, saleData);

    if (!totalsDoc.exists()) {
      transaction.set(totalsRef, {
        produce,
        totalQuantity: quantity,
        totalRevenue: total,
        salesCount: 1,
      });
    } else {
      transaction.update(totalsRef, {
        totalQuantity: increment(quantity),
        totalRevenue: increment(total),
        salesCount: increment(1),
      });
    }
  });

  return { id: salesRef.id, ...saleData };
}

// All sales for one produce type, newest first — for a "sales per produce" view.
export async function getSalesByProduce(produce) {
  const q = query(
    collection(db, 'sales'),
    where('produce', '==', produce),
    orderBy('date', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Every sale ever recorded, newest first.
export async function getAllSales() {
  const q = query(collection(db, 'sales'), orderBy('date', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Running totals for one produce type — for the "totals per produce" view.
export async function getTotals(produce) {
  const snap = await getDoc(doc(db, 'totals', produce));
  return snap.exists() ? snap.data() : null;
}

// Totals for every produce type at once.
export async function getAllTotals() {
  const snapshot = await getDocs(collection(db, 'totals'));
  return snapshot.docs.map((d) => d.data());
}
