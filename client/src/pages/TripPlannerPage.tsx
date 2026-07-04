import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MessageSquare, CalendarDays, CreditCard, Cloud, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios.js';
import { useTripStore } from '../store/tripStore.js';
import { useMapStore } from '../store/mapStore.js';
import { MapView } from '../components/map/MapView.js';
import { SearchBar } from '../components/map/SearchBar.js';
import { ChatPanel } from '../components/chat/ChatPanel.js';
import { ItineraryPanel } from '../components/itinerary/ItineraryPanel.js';
import { WeatherPanel } from '../components/weather/WeatherPanel.js';
import { BudgetBreakdown } from '../components/budget/BudgetBreakdown.js';
import { PriceComparison } from '../components/prices/PriceComparison.js';
import type { Trip } from '@roamwise/shared';

type RightPanel = 'chat' | 'itinerary' | 'prices' | 'weather' | 'budget';

export function TripPlannerPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const setActiveTrip = useTripStore((s) => s.setActiveTrip);
  const { viewCoords } = useMapStore();
  const [panel, setPanel] = useState<RightPanel>('chat');

  const { data: trip } = useQuery<Trip>({
    queryKey: ['trip', id],
    queryFn: async () => {
      const { data } = await api.get<{ data: Trip }>(`/trips/${id}`);
      setActiveTrip(data.data);
      return data.data;
    },
    enabled: !!id,
  });

  const navItems: { id: RightPanel; label: string; icon: React.ReactNode }[] = [
    { id: 'chat', label: 'AI Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'itinerary', label: 'Itinerary', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'prices', label: 'Prices', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'weather', label: 'Weather', icon: <Cloud className="w-4 h-4" /> },
    { id: 'budget', label: 'Budget', icon: <Wallet className="w-4 h-4" /> },
  ];

  const coords = trip?.destinationCoords;
  const hasCoords = coords && (coords.lat !== 0 || coords.lng !== 0);

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {/* Top Bar */}
      <header className="h-12 border-b border-border bg-card flex items-center px-3 gap-3 shrink-0 z-10">
        <button onClick={() => navigate('/dashboard')} className="p-1.5 hover:bg-accent rounded-lg transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 flex items-center gap-3">
          <SearchBar />
          {trip && (
            <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{trip.name}</span>
              <span>·</span>
              <span>{trip.destination}</span>
              <span>·</span>
              <span>₹{trip.budget.toLocaleString('en-IN')}</span>
            </div>
          )}
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Map — takes most of the space */}
        <div className="flex-1 relative">
          <MapView />
        </div>

        {/* Right Panel */}
        <div className="w-[380px] flex flex-col border-l border-border overflow-hidden shrink-0">
          {/* Panel Nav */}
          <div className="flex gap-1 p-2 border-b border-border bg-card shrink-0 overflow-x-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setPanel(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  panel === item.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>

          {/* Panel Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={panel}
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="flex-1 overflow-hidden"
            >
              {panel === 'chat' && id && <ChatPanel tripId={id} />}
              {panel === 'itinerary' && id && <ItineraryPanel tripId={id} />}
              {panel === 'prices' && trip && (
                <PriceComparison
                  tripId={trip._id}
                  from="DEL"
                  to="JAI"
                  cityCode={trip.destination.slice(0, 3).toUpperCase()}
                  date={trip.startDate.slice(0, 10)}
                  checkIn={trip.startDate.slice(0, 10)}
                  checkOut={trip.endDate.slice(0, 10)}
                />
              )}
              {panel === 'weather' && hasCoords && (
                <WeatherPanel lat={coords!.lat} lng={coords!.lng} />
              )}
              {panel === 'weather' && !hasCoords && (
                <div className="p-4 text-muted-foreground text-sm">
                  Chat with AI first to geocode your destination.
                </div>
              )}
              {panel === 'budget' && trip && (
                <BudgetBreakdown tripId={trip._id} budget={trip.budget} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
