import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Train, Calendar, MapPin, ArrowRightLeft, ShieldCheck, QrCode, History } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (source && destination && date) {
      navigate(`/search?from=${source}&to=${destination}&date=${date}`);
    }
  };

  const swapStations = () => {
    setSource(destination);
    setDestination(source);
  };

  const stations = ['Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur', 'Mymensingh'];

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="text-center py-12 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-semibold border border-emerald-100"
        >
          <ShieldCheck className="w-4 h-4" />
          Blockchain Verified Ticketing
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-6xl font-extrabold text-gray-900 tracking-tight"
        >
          Secure Your Journey with <br />
          <span className="text-emerald-600">Bangladesh Railway</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl text-gray-600 max-w-2xl mx-auto"
        >
          Experience the next generation of railway ticketing. Immutable, transparent, and fraud-proof.
        </motion.p>
      </section>

      {/* Search Form */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        className="max-w-4xl mx-auto bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-gray-100"
      >
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-4 space-y-2">
            <label className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> From
            </label>
            <select 
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            >
              <option value="">Select Station</option>
              {stations.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center pb-2">
            <button 
              type="button"
              onClick={swapStations}
              className="p-2 bg-gray-100 hover:bg-emerald-100 text-gray-500 hover:text-emerald-600 rounded-full transition-colors"
            >
              <ArrowRightLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-4 space-y-2">
            <label className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> To
            </label>
            <select 
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            >
              <option value="">Select Station</option>
              {stations.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="md:col-span-3 space-y-2">
            <label className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Date
            </label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
              required
            />
          </div>

          <div className="md:col-span-12 mt-4">
            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              Search Trains
            </button>
          </div>
        </form>
      </motion.div>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Blockchain Audit</h3>
          <p className="text-gray-600 leading-relaxed">
            Every ticket is hashed and stored on a permissioned blockchain, ensuring an immutable record of your journey.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
            <QrCode className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Instant Verification</h3>
          <p className="text-gray-600 leading-relaxed">
            Digital tickets with unique QR codes allow for instant, offline-capable verification by station authorities.
          </p>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6">
            <History className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-3">Zero Double Booking</h3>
          <p className="text-gray-600 leading-relaxed">
            Our hybrid database architecture prevents double-booking through real-time transactional seat locking.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-emerald-900 rounded-[3rem] p-12 text-white overflow-hidden relative">
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold mb-1">500+</p>
            <p className="text-emerald-300 text-sm uppercase tracking-wider">Trains Daily</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-1">100k+</p>
            <p className="text-emerald-300 text-sm uppercase tracking-wider">Tickets Issued</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-1">0%</p>
            <p className="text-emerald-300 text-sm uppercase tracking-wider">Fraud Rate</p>
          </div>
          <div>
            <p className="text-4xl font-bold mb-1">24/7</p>
            <p className="text-emerald-300 text-sm uppercase tracking-wider">Blockchain Nodes</p>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-800 rounded-full -mr-32 -mt-32 opacity-50 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-800 rounded-full -ml-32 -mb-32 opacity-50 blur-3xl"></div>
      </section>
    </div>
  );
}
