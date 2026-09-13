import 'dotenv/config';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from './firebase-config.js';
import { addSale, getAllSales } from './services/salesService.js';

async function testConnection() {
  try {
    await signInWithEmailAndPassword(auth, process.env.TEST_EMAIL, process.env.TEST_PASSWORD);
    console.log('Signed in OK');

    const sale = await addSale({
      produce: 'milk',
      quantity: 5,
      unitPrice: 60,
      buyer: 'Test Buyer',
    });
    console.log('Wrote a test sale:', sale);

    const allSales = await getAllSales();
    console.log(`Read back ${allSales.length} sale(s) from Firestore`);

    console.log('\nConnection to Firebase is working.');
    console.log('Go delete the "Test Buyer" doc from the sales collection in the Firebase console when done.');
  } catch (err) {
    console.error('Connection test failed:', err.message);
  }
}

testConnection();
