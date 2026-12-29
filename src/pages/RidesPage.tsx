import React, { useState } from 'react';
import { 
  Car, 
  Bike, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Star, 
  ShieldCheck, 
  Navigation, 
  Search, 
  Plus, 
  CheckCircle,
  Clock
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { RideListing } from '../types/marketplace';
import { SearchableLocationPicker } from '../components/SearchableLocationPicker';
import { matchesNigerianLocation } from '../data/nigerianStates';

interface RidesPageProps {
  onOpenRideDetail: (r: RideListing) => void;
  onStartChat: (targetUser: { id: string; name: string; avatar?: string; role?: string }, itemContext?: any) => void;
  onOpenRegisterRide: () => void;
}

export const RidesPage: React.FC<RidesPageProps> = ({
  onOpenRideDetail,
  onStartChat,
  onOpenRegisterRide
}) => {
  const { rides } = useMarketplace();
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  // Interactive Fare Estimate Calculator
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [estimatedCost, setEstimatedCost] = useState<number | null>(null);

  const vehicleTypes = [
    { id: 'All', label: 'All Rides & Transit' },
    { id: 'car_taxi', label: 'Car & Taxi Cabs' },
    { id: 'bike_dispatch', label: 'Dispatch & Delivery Bikes' },
    { id: 'keke_tricycle', label: 'Keke Tricycle Shuttles' },
    { id: 'bus_interstate', label: 'Interstate Buses & Haulage' }
  ];

  const filteredRides = rides.filter((r) => {
    const matchesType = selectedType === 'All' || r.vehicleType === selectedType;
    const matchesCity = matchesNigerianLocation(selectedCity, [
      r.baseCity,
      r.baseState,
      ...r.popularRoutes
    ]);
    const matchesSearch = !search.trim() || 
      r.driverName.toLowerCase().includes(search.toLowerCase()) || 
      r.vehicleModel.toLowerCase().includes(search.toLowerCase()) ||
      r.popularRoutes.some((rt) => rt.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesCity && matchesSearch;
  });

  const handleCalculateEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickup.trim() || !destination.trim()) return;
    // Estimate generator based on string hash for smooth deterministic testing
    const base = 2500;
    const distanceVariance = (pickup.length + destination.length) * 120;
    setEstimatedCost(base + distanceVariance);
  };

  return (
    <div className="space-y-8 pb-16">
      
      {/* Banner & Trip Estimator */}
      <div className="bg-gradient-to-r from-[#071b49] via-[#0891b2] to-[#0b1f4c] rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center px-4 py-1.5 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-[20px] font-bold mb-3">
            <span>Ease Your Transportation Stress Across Nigeria</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Book a Ride: Cabs, Dispatch Bikes &amp; Keke
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 mt-2 leading-relaxed max-w-2xl">
            Connect directly with verified local drivers, express parcel dispatchers, neighbourhood tricycle shuttles, and comfortable interstate travel buses across Lagos, Abuja, Owerri, Port Harcourt, and beyond.
          </p>

          {/* Quick Route Cost Estimator */}
          <div className="mt-8 bg-white/10 dark:bg-slate-900/40 backdrop-blur-md rounded-2xl p-5 border border-white/20">
            <h3 className="font-bold text-xs uppercase tracking-wider text-cyan-300 mb-3 flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5" /> Quick Ride &amp; Fare Estimate Calculator
            </h3>
            
            <form onSubmit={handleCalculateEstimate} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <input
                  type="text"
                  required
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="Pickup location (e.g. Ikeja / Airport)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/15 dark:bg-slate-800/80 border border-white/20 text-white placeholder-slate-300 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Drop-off point (e.g. Lekki / Wuse 2)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/15 dark:bg-slate-800/80 border border-white/20 text-white placeholder-slate-300 text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-600 font-bold text-xs text-white shadow-md transition"
                >
                  Estimate Fare
                </button>
              </div>
            </form>

            {estimatedCost && (
              <div className="mt-3 p-3 rounded-xl bg-cyan-900/60 border border-cyan-400/40 flex items-center justify-between text-xs animate-fade-in">
                <span>Estimated Fair Range for <strong>{pickup}</strong> to <strong>{destination}</strong>:</span>
                <span className="font-extrabold text-base text-cyan-300 tabular-nums">
                  ₦{(estimatedCost - 500).toLocaleString()} – ₦{(estimatedCost + 800).toLocaleString()}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={onOpenRegisterRide}
              className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Register Your Vehicle / Ride Service
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 scrollbar-none">
          {vehicleTypes.map((vt) => (
            <button
              key={vt.id}
              onClick={() => setSelectedType(vt.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedType === vt.id
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {vt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <SearchableLocationPicker
            selectedLocation={selectedCity}
            onSelectLocation={setSelectedCity}
            variant="light"
            className="w-full sm:w-72"
          />
        </div>
      </div>

      {/* Drivers / Vehicle Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredRides.map((r) => (
          <div
            key={r.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="relative aspect-16/9 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <img
                  src={r.vehicleImage}
                  alt={r.vehicleModel}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-bold rounded bg-slate-900/90 text-white backdrop-blur-sm capitalize">
                  {r.vehicleType.replace('_', ' ')}
                </span>
                <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-bold rounded-full ${
                  r.isAvailableNow ? 'bg-emerald-500 text-white' : 'bg-slate-600 text-white'
                }`}>
                  {r.isAvailableNow ? 'Active' : 'Offline'}
                </span>
              </div>

              <div className="p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <img src={r.avatar} alt={r.driverName} className="w-10 h-10 rounded-full object-cover border border-cyan-500" />
                  <div>
                    <h3 className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1">
                      {r.driverName}
                      {r.driverVerified && <ShieldCheck className="w-3.5 h-3.5 text-cyan-500" />}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                      {r.baseCity}, {r.baseState} · Plate: {r.vehiclePlate}
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-2.5 text-xs space-y-1">
                  <p className="font-semibold text-slate-800 dark:text-slate-200">{r.vehicleModel}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Frequent Routes: </span>
                    {r.popularRoutes.join(' · ')}
                  </p>
                  <p className="text-[11px] text-cyan-600 dark:text-cyan-400 font-bold">
                    Rate: {r.ratePerKmOrTrip}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 pt-0">
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-500 block">Starting Fare</span>
                  <span className="text-sm font-extrabold text-cyan-600 dark:text-cyan-400 tabular-nums">
                    ₦{r.startingFare.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onOpenRideDetail(r)}
                    className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition"
                  >
                    Request Ride
                  </button>
                  <button
                    onClick={() => onStartChat({ id: r.driverId, name: r.driverName, avatar: r.avatar, role: 'Ride Driver' }, { type: 'ride', id: r.id, title: `${r.vehicleModel} (${r.vehiclePlate})`, price: r.startingFare, image: r.vehicleImage })}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Chat with Driver"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                  </button>
                  <a
                    href={`tel:${r.driverPhone}`}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Direct Call"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-600" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
