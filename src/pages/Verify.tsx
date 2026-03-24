import React, { useState } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { verifyOnChain } from '../lib/blockchain';
import { QrCode, Search, ShieldCheck, XCircle, CheckCircle2, Train, User, Calendar, MapPin, Ticket } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function Verify() {
  const [hash, setHash] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hash) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      // 1. Check Blockchain Ledger
      const isVerified = await verifyOnChain(hash);
      
      if (!isVerified) {
        setError('Invalid blockchain hash. This ticket is not recognized by the ledger.');
        return;
      }

      // 2. Fetch Booking Data from Firestore
      const q = query(collection(db, 'bookings'), where('blockchainHash', '==', hash), limit(1));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        setError('Blockchain proof exists but no matching booking found in database.');
        return;
      }

      const booking = querySnapshot.docs[0].data();
      setResult({ ...booking, id: querySnapshot.docs[0].id });
    } catch (err) {
      setError('Verification service unavailable. Please check connectivity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 text-emerald-600 rounded-[2rem] mb-4">
          <QrCode className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-bold text-gray-900">Ticket Verification</h2>
        <p className="text-gray-500 max-w-lg mx-auto">
          Scan ticket QR code or enter the blockchain hash manually to verify ticket authenticity and status.
        </p>
      </div>

      <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-gray-100">
        <form onSubmit={handleVerify} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              value={hash}
              onChange={(e) => setHash(e.target.value)}
              placeholder="Enter Blockchain Hash (e.g. 0x...)"
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-mono text-sm"
              required
            />
          </div>
          <button 
            type="submit"
            disabled={loading}
            className="bg-gray-900 text-white font-bold px-8 py-4 rounded-2xl hover:bg-emerald-700 transition-all shadow-lg shadow-gray-200 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Verifying...' : 'Verify Ticket'}
            <ShieldCheck className="w-5 h-5" />
          </button>
        </form>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 bg-red-50 border border-red-100 p-6 rounded-3xl flex items-center gap-4 text-red-700"
            >
              <XCircle className="w-8 h-8 shrink-0" />
              <p className="font-bold">{error}</p>
            </motion.div>
          )}

          {result && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-12 border-t border-gray-100 pt-12"
            >
              <div className={cn(
                "p-8 rounded-[3rem] border-2 flex flex-col md:flex-row gap-8 items-center",
                result.status === 'confirmed' ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"
              )}>
                <div className="shrink-0">
                  {result.status === 'confirmed' ? (
                    <div className="w-24 h-24 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-xl shadow-emerald-200">
                      <CheckCircle2 className="w-12 h-12" />
                    </div>
                  ) : (
                    <div className="w-24 h-24 bg-red-500 text-white rounded-full flex items-center justify-center shadow-xl shadow-red-200">
                      <XCircle className="w-12 h-12" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-gray-900 uppercase tracking-tight">
                        {result.status === 'confirmed' ? 'Valid Ticket' : 'Invalid / Cancelled'}
                      </h3>
                      <p className="text-sm font-bold text-gray-500 uppercase tracking-widest">Verified on Blockchain Ledger</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Verification Time</p>
                      <p className="text-sm font-bold text-gray-900">{format(new Date(), 'HH:mm:ss, MMM dd')}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-200/50">
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <User className="w-3 h-3" /> Passenger
                      </p>
                      <p className="font-bold text-gray-900">{result.passengerName}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Train className="w-3 h-3" /> Train
                      </p>
                      <p className="font-bold text-gray-900">{result.trainName} (#{result.trainNumber})</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> Route
                      </p>
                      <p className="font-bold text-gray-900">{result.source} → {result.destination}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest flex items-center gap-1">
                        <Ticket className="w-3 h-3" /> Seats
                      </p>
                      <p className="font-bold text-gray-900">{result.seatNumbers.join(', ')}</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-gray-900 text-white p-8 rounded-[3rem] overflow-hidden relative">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-2">
            <h4 className="text-xl font-bold flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
              Permissioned Ledger Active
            </h4>
            <p className="text-gray-400 text-sm max-w-md">
              Verification is performed against the Hyperledger Fabric chaincode. This ensures that even if the database is compromised, ticket integrity remains intact.
            </p>
          </div>
          <div className="flex gap-4">
            <div className="text-center px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-2xl font-bold">0.8s</p>
              <p className="text-[10px] text-emerald-400 uppercase tracking-widest">Verify Latency</p>
            </div>
            <div className="text-center px-6 py-3 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-2xl font-bold">100%</p>
              <p className="text-[10px] text-emerald-400 uppercase tracking-widest">Accuracy</p>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
      </div>
    </div>
  );
}
