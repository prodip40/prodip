import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { seedInitialData } from '../lib/seed';
import { Train, Clock, MapPin, ArrowRight, Filter, Info, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const date = searchParams.get('date');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      await seedInitialData(); // Ensure data exists
      
      const q = query(
        collection(db, 'schedules'),
        where('source', '==', from),
        where('destination', '==', to)
      );
      
      const querySnapshot = await getDocs(q);
      const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Filter by date on client side for simplicity in MVP
      const filtered = results.filter((s: any) => s.departureTime.startsWith(date || ''));
      setSchedules(filtered);
      setLoading(false);
    }
    
    if (from && to) fetchData();
  }, [from, to, date]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Searching blockchain-verified schedules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            {from} <ArrowRight className="w-6 h-6 text-emerald-400" /> {to}
          </h2>
          <p className="text-emerald-200 flex items-center gap-2">
            <Clock className="w-4 h-4" /> {date ? format(new Date(date), 'EEEE, MMMM do, yyyy') : 'All Dates'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-emerald-800/50 px-4 py-2 rounded-xl border border-emerald-700/50 text-sm">
            <span className="text-emerald-300">Results:</span> <span className="font-bold">{schedules.length}</span>
          </div>
          <button className="bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-colors">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      {schedules.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
          <Train className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">No trains found</h3>
          <p className="text-gray-500 mt-2">Try searching for different stations or dates.</p>
          <Link to="/" className="inline-block mt-6 text-emerald-600 font-bold hover:underline">Go back to search</Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {schedules.map((schedule, idx) => (
            <motion.div 
              key={schedule.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow group"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-3 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 font-bold text-lg">
                    <Train className="w-5 h-5" />
                    {schedule.trainName}
                  </div>
                  <p className="text-sm text-gray-500 font-mono">Train #{schedule.trainNumber}</p>
                  <div className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-[10px] font-bold uppercase tracking-wider border border-blue-100">
                    <ShieldCheck className="w-3 h-3" /> Blockchain Proof Ready
                  </div>
                </div>

                <div className="md:col-span-5 flex items-center justify-between gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{format(new Date(schedule.departureTime), 'HH:mm')}</p>
                    <p className="text-sm text-gray-500 font-medium">{schedule.source}</p>
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <div className="w-full h-[2px] bg-gray-100 relative">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-emerald-500 rounded-full"></div>
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-2 tracking-widest">4h 30m</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-gray-900">{format(new Date(schedule.arrivalTime), 'HH:mm')}</p>
                    <p className="text-sm text-gray-500 font-medium">{schedule.destination}</p>
                  </div>
                </div>

                <div className="md:col-span-2 text-center md:text-right">
                  <p className="text-sm text-gray-400 font-medium">Starting from</p>
                  <p className="text-3xl font-extrabold text-emerald-600">৳{schedule.basePrice}</p>
                </div>

                <div className="md:col-span-2">
                  <Link 
                    to={`/booking/${schedule.id}`}
                    className="block w-full bg-gray-900 text-white text-center font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-colors shadow-lg shadow-gray-200"
                  >
                    Select Seats
                  </Link>
                  <p className="text-center text-[10px] text-emerald-600 font-bold mt-2 uppercase tracking-tighter">
                    {schedule.availableSeats} Seats Left
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex items-start gap-4">
        <Info className="w-6 h-6 text-blue-600 shrink-0 mt-1" />
        <div className="space-y-1">
          <h4 className="font-bold text-blue-900">Blockchain Guarantee</h4>
          <p className="text-sm text-blue-700 leading-relaxed">
            All seat availability is synchronized with our permissioned blockchain layer. Once you select a seat, it is locked for 10 minutes to prevent double-booking.
          </p>
        </div>
      </div>
    </div>
  );
}
