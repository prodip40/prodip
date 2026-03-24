import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { generateProof } from '../lib/blockchain';
import { Ticket, Train, Calendar, MapPin, QrCode, ShieldCheck, XCircle, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Tickets() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchBookings() {
      if (!user) return;
      const q = query(collection(db, 'bookings'), where('passengerId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setBookings(results.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setLoading(false);
    }
    fetchBookings();
  }, [user]);

  const handleCancel = async (booking: any) => {
    if (!window.confirm('Are you sure you want to cancel this ticket? A blockchain proof of cancellation will be issued.')) return;
    
    setCancellingId(booking.id);
    try {
      // 1. Generate Cancellation Proof
      const proof = await generateProof({
        bookingId: booking.id,
        passengerId: user?.uid,
        timestamp: new Date().toISOString(),
        action: 'CANCEL'
      }, 'CANCEL');

      // 2. Update Booking Status
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'cancelled',
        cancellationHash: proof.hash
      });

      // 3. Log to Blockchain
      await addDoc(collection(db, 'blockchain_logs'), {
        type: 'CANCEL',
        entityId: booking.id,
        hash: proof.hash,
        blockNumber: proof.blockNumber,
        timestamp: proof.timestamp
      });

      // 4. Update UI
      setBookings(bookings.map(b => b.id === booking.id ? { ...b, status: 'cancelled', cancellationHash: proof.hash } : b));
    } catch (err) {
      console.error(err);
      alert('Failed to cancel ticket.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div className="py-20 text-center">Loading your tickets...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-gray-900">My Tickets</h2>
          <p className="text-gray-500">Manage your blockchain-verified railway bookings.</p>
        </div>
        <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100 text-sm font-bold">
          <ShieldCheck className="w-4 h-4" />
          {bookings.length} Verified Records
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300">
          <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-gray-900">No tickets found</h3>
          <p className="text-gray-500 mt-2">You haven't booked any tickets yet.</p>
        </div>
      ) : (
        <div className="grid gap-8">
          {bookings.map((booking, idx) => (
            <motion.div 
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Ticket Info */}
                <div className="md:col-span-8 p-8 space-y-8">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-emerald-700 font-bold text-xl">
                        <Train className="w-6 h-6" />
                        {booking.trainName}
                      </div>
                      <p className="text-sm text-gray-500 font-mono uppercase tracking-widest">Train #{booking.trainNumber}</p>
                    </div>
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border",
                      booking.status === 'confirmed' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-red-50 text-red-700 border-red-100"
                    )}>
                      {booking.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">From</p>
                          <p className="font-bold text-gray-900">{booking.source}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Departure</p>
                          <p className="font-bold text-gray-900">{format(new Date(booking.departureTime), 'HH:mm, MMM dd')}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                          <MapPin className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">To</p>
                          <p className="font-bold text-gray-900">{booking.destination}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                          <Ticket className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Seats</p>
                          <p className="font-bold text-gray-900">{booking.seatNumbers.join(', ')}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Blockchain Hash</p>
                      <p className="text-xs font-mono text-emerald-700 truncate max-w-[200px] md:max-w-md">
                        {booking.blockchainHash}
                      </p>
                    </div>
                    {booking.status === 'confirmed' && (
                      <button 
                        disabled={cancellingId === booking.id}
                        onClick={() => handleCancel(booking)}
                        className="flex items-center gap-2 text-red-500 hover:text-red-700 font-bold text-sm transition-colors"
                      >
                        <XCircle className="w-4 h-4" />
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Ticket'}
                      </button>
                    )}
                  </div>
                </div>

                {/* QR Code Section */}
                <div className="md:col-span-4 bg-gray-50 p-8 flex flex-col items-center justify-center border-l border-gray-100 space-y-4">
                  <div className={cn(
                    "bg-white p-4 rounded-3xl shadow-sm border border-gray-200 relative",
                    booking.status === 'cancelled' && "opacity-25 grayscale"
                  )}>
                    <img src={booking.qrCode} alt="Ticket QR" className="w-40 h-40" />
                    {booking.status === 'cancelled' && (
                      <div className="absolute inset-0 flex items-center justify-center rotate-[-20deg]">
                        <span className="bg-red-600 text-white px-4 py-1 rounded-lg font-black text-xl border-4 border-white shadow-xl">CANCELLED</span>
                      </div>
                    )}
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Verification ID</p>
                    <p className="text-sm font-bold text-gray-900">BR-{booking.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-emerald-600 font-bold uppercase tracking-tighter">
                    <ShieldCheck className="w-3 h-3" /> Immutable Proof Attached
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
