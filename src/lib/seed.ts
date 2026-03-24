import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export async function seedInitialData() {
  const trainsSnap = await getDocs(collection(db, 'trains'));
  if (!trainsSnap.empty) return; // Already seeded

  console.log('Seeding initial railway data...');

  const trains = [
    { name: 'Subarna Express', number: '701', totalSeats: 600, classes: ['AC_S', 'SNIGDHA', 'S_CHAIR'] },
    { name: 'Sonar Bangla Express', number: '787', totalSeats: 580, classes: ['AC_S', 'SNIGDHA'] },
    { name: 'Parabat Express', number: '709', totalSeats: 650, classes: ['AC_S', 'S_CHAIR', 'SHOVAN'] },
    { name: 'Mahanagar Provati', number: '703', totalSeats: 700, classes: ['SNIGDHA', 'S_CHAIR', 'SHOVAN'] },
  ];

  const stations = ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur', 'Mymensingh'];

  for (const train of trains) {
    const trainRef = await addDoc(collection(db, 'trains'), train);
    
    // Create some schedules for each train
    for (let i = 0; i < 3; i++) {
      const source = stations[Math.floor(Math.random() * stations.length)];
      let destination = stations[Math.floor(Math.random() * stations.length)];
      while (destination === source) {
        destination = stations[Math.floor(Math.random() * stations.length)];
      }

      const departureDate = new Date();
      departureDate.setDate(departureDate.getDate() + Math.floor(Math.random() * 7));
      departureDate.setHours(8 + Math.floor(Math.random() * 12), 0, 0, 0);

      const arrivalDate = new Date(departureDate);
      arrivalDate.setHours(arrivalDate.getHours() + 4 + Math.floor(Math.random() * 4));

      await addDoc(collection(db, 'schedules'), {
        trainId: trainRef.id,
        trainName: train.name,
        trainNumber: train.number,
        source,
        destination,
        departureTime: departureDate.toISOString(),
        arrivalTime: arrivalDate.toISOString(),
        basePrice: 450 + Math.floor(Math.random() * 800),
        availableSeats: train.totalSeats - Math.floor(Math.random() * 100)
      });
    }
  }
  console.log('Seeding complete.');
}
