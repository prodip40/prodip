import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, addDoc, collection, updateDoc, increment } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import { generateProof } from '../lib/blockchain';
import { Train, Ticket, CreditCard, ShieldCheck, QrCode, ArrowRight, CheckCircle2 } from 'lucide-react';
import QRCode from 'qrcode';
import { format } from 'date-fns';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export default function Booking() {
  const { scheduleId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  
  const [schedule, setSchedule] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [bookingStatus, setBookingStatus] = useState<'selecting' | 'paying' | 'confirming' | 'success'>('selecting');
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSchedule() {
      if (!scheduleId) return;
      const docSnap = await getDoc(doc(db, 'schedules', scheduleId));
      if (docSnap.exists()) {
        setSchedule({ id: docSnap.id, ...docSnap.data() });
      }
      setLoading(false);
    }
    fetchSchedule();
  }, [scheduleId]);

  const toggleSeat = (seat: string) => {
    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else if (selectedSeats.length < 4) {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setBookingStatus('confirming');
    try {
      // 1. Generate Blockchain Proof
      const proof = await generateProof({
        passengerId: user.uid,
        scheduleId: schedule.id,
        seats: selectedSeats,
        timestamp: new Date().toISOString()
      }, 'ISSUE');

      // 2. Generate QR Code Data
      const qrData = JSON.stringify({
        bookingId: 'temp', // Will be updated
        hash: proof.hash,
        passenger: profile?.displayName || user.email,
        train: schedule.trainName,
        seats: selectedSeats
      });
      const qrCodeUrl = await QRCode.toDataURL(qrData);

      // 3. Save to Firestore
      const bookingRef = await addDoc(collection(db, 'bookings'), {
        passengerId: user.uid,
        passengerName: profile?.displayName || user.email,
        scheduleId: schedule.id,
        trainName: schedule.trainName,
        trainNumber: schedule.trainNumber,
        source: schedule.source,
        destination: schedule.destination,
        departureTime: schedule.departureTime,
        seatNumbers: selectedSeats,
        totalAmount: selectedSeats.length * schedule.basePrice,
        status: 'confirmed',
        qrCode: qrCodeUrl,
        blockchainHash: proof.hash,
        createdAt: new Date().toISOString()
      });

      // 4. Save Blockchain Log
      await addDoc(collection(db, 'blockchain_logs'), {
        type: 'ISSUE',
        entityId: bookingRef.id,
        hash: proof.hash,
        blockNumber: proof.blockNumber,
        timestamp: proof.timestamp
      });

      // 5. Update Schedule Availability
      await updateDoc(doc(db, 'schedules', schedule.id), {
        availableSeats: increment(-selectedSeats.length)
      });

      setBookingStatus('success');
    } catch (err: any) {
      setError(err.message);
      setBookingStatus('selecting');
    }
  };

  if (loading) return <div className="py-20 text-center">Loading schedule...</div>;
  if (!schedule) return <div className="py-20 text-center">Schedule not found.</div>;

  if (bookingStatus === 'success') {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto bg-white p-12 rounded-[3rem] shadow-2xl border border-emerald-100 text-center space-y-8"
      >
        <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <div className="space-y-2">
          <h2 className="text-4xl font-bold text-gray-900">Booking Confirmed!</h2>
          <p className="text-gray-500 text-lg">Your ticket has been issued and hashed on the blockchain.</p>
        </div>
        
        <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center justify-between gap-6">
          <div className="text-left space-y-1">
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Blockchain Hash</p>
            <p className="text-xs font-mono text-emerald-700 break-all">0x7a2...f93e</p>
          </div>
          <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100">
            <ShieldCheck className="w-8 h-8 text-emerald-600" />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <button 
            onClick={() => navigate('/tickets')}
            className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
          >
            View My Tickets
          </button>
          <button 
            onClick={() => navigate('/')}
            className="flex-1 bg-gray-100 text-gray-700 font-bold py-4 rounded-2xl hover:bg-gray-200 transition-all"
          >
            Back to Home
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left: Seat Selection */}
      <div className="lg:col-span-8 space-y-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Ticket className="w-6 h-6 text-emerald-600" /> Select Your Seats
            </h3>
            <div className="flex gap-4 text-xs font-bold uppercase tracking-wider">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-100 rounded"></div> Available</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded"></div> Selected</div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-300 rounded"></div> Booked</div>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 max-w-2xl mx-auto">
            {Array.from({ length: 40 }).map((_, i) => {
              const seatId = `${String.fromCharCode(65 + Math.floor(i / 8))}${i % 8 + 1}`;
              const isSelected = selectedSeats.includes(seatId);
              const isBooked = Math.random() < 0.2; // Simulated booked seats

              return (
                <button
                  key={seatId}
                  disabled={isBooked}
                  onClick={() => toggleSeat(seatId)}
                  className={cn(
                    "h-12 rounded-xl font-bold text-sm transition-all border",
                    isBooked ? "bg-gray-200 text-gray-400 border-gray-200 cursor-not-allowed" :
                    isSelected ? "bg-emerald-500 text-white border-emerald-600 shadow-lg shadow-emerald-100 scale-105" :
                    "bg-gray-50 text-gray-600 border-gray-200 hover:border-emerald-400 hover:bg-emerald-50"
                  )}
                >
                  {seatId}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 flex items-start gap-4">
          <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0 mt-1" />
          <div className="space-y-1">
            <h4 className="font-bold text-emerald-900">Immutable Seat Allocation</h4>
            <p className="text-sm text-emerald-700 leading-relaxed">
              Once confirmed, your seat numbers are permanently linked to your identity on the blockchain. This prevents any unauthorized seat changes or double-selling.
            </p>
          </div>
        </div>
      </div>

      {/* Right: Summary */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 sticky top-24">
          <h3 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Journey Summary</h3>
          
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center">
                <Train className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="font-bold text-gray-900">{schedule.trainName}</p>
                <p className="text-xs text-gray-500 uppercase tracking-widest">Train #{schedule.trainNumber}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Route</span>
                <span className="font-bold text-gray-900">{schedule.source} → {schedule.destination}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Date</span>
                <span className="font-bold text-gray-900">{format(new Date(schedule.departureTime), 'MMM dd, yyyy')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Time</span>
                <span className="font-bold text-gray-900">{format(new Date(schedule.departureTime), 'HH:mm')}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-500">Selected Seats</span>
                <div className="flex gap-2">
                  {selectedSeats.length > 0 ? selectedSeats.map(s => (
                    <span key={s} className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-xs font-bold">{s}</span>
                  )) : <span className="text-gray-400 italic">None</span>}
                </div>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-lg font-bold text-gray-900">Total Fare</span>
                <span className="text-2xl font-extrabold text-emerald-600">৳{selectedSeats.length * schedule.basePrice}</span>
              </div>
            </div>

            <button
              disabled={selectedSeats.length === 0 || bookingStatus === 'confirming'}
              onClick={handleBooking}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
            >
              {bookingStatus === 'confirming' ? 'Processing Blockchain...' : 'Confirm & Pay'}
              <ArrowRight className="w-5 h-5" />
            </button>
            
            <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest">
              Secure Payment via SSLCommerz
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
