import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, MapPin, Calendar, Users, LogOut, Compass } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import api from '../api/axios.js';
import { useAuthStore } from '../store/authStore.js';
import { useTripStore } from '../store/tripStore.js';
import type { Trip } from '@roamwise/shared';

export function DashboardPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, clearAuth } = useAuthStore();
  const setActiveTrip = useTripStore((s) => s.setActiveTrip);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: '', destination: '', startDate: '', endDate: '',
    budget: '', groupType: 'solo', groupSize: '1', travelStyle: 'comfort',
  });

  const { data: trips = [] } = useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: async () => {
      const { data } = await api.get<{ data: Trip[] }>('/trips');
      return data.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: () => api.post<{ data: Trip }>('/trips', {
      ...form, budget: Number(form.budget), groupSize: Number(form.groupSize),
    }),
    onSuccess: ({ data }) => {
      qc.invalidateQueries({ queryKey: ['trips'] });
      setActiveTrip(data.data);
      navigate(`/plan/${data.data._id}`);
    },
    onError: () => toast.error('Failed to create trip'),
  });

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    clearAuth();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <nav className="border-b border-border bg-card/80 backdrop-blur px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          <span className="font-bold text-lg">RoamWise</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground hidden sm:block">Hi, {user?.name}</span>
          <button onClick={logout} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">My Trips</h1>
            <p className="text-muted-foreground text-sm mt-0.5">Plan, explore, and remember every journey</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors font-medium">
            <Plus className="w-4 h-4" /> New Trip
          </button>
        </div>

        {trips.length === 0 && !showForm && (
          <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-4">
            <Compass className="w-14 h-14 opacity-20" />
            <div className="text-center">
              <p className="font-medium">No trips yet</p>
              <p className="text-sm mt-1">Create your first trip and let AI plan it for you</p>
            </div>
          </div>
        )}

        {showForm && (
          <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card border border-border rounded-2xl p-6 mb-6 shadow-sm">
            <h2 className="font-semibold text-lg mb-4">New Trip</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: 'Trip Name', key: 'name', type: 'text', placeholder: 'e.g. Jaipur Heritage Tour' },
                { label: 'Destination', key: 'destination', type: 'text', placeholder: 'e.g. Jaipur, Rajasthan' },
                { label: 'Start Date', key: 'startDate', type: 'date' },
                { label: 'End Date', key: 'endDate', type: 'date' },
                { label: 'Budget (₹)', key: 'budget', type: 'number', placeholder: 'e.g. 15000' },
                { label: 'Group Size', key: 'groupSize', type: 'number', placeholder: '1' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="text-sm font-medium">{label}</label>
                  <input type={type} value={(form as any)[key]} placeholder={placeholder}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    className="mt-1 w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring" />
                </div>
              ))}
              <div>
                <label className="text-sm font-medium">Group Type</label>
                <select value={form.groupType} onChange={(e) => setForm((f) => ({ ...f, groupType: e.target.value }))}
                  className="mt-1 w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                  {['solo', 'couple', 'family', 'friends', 'business'].map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium">Travel Style</label>
                <select value={form.travelStyle} onChange={(e) => setForm((f) => ({ ...f, travelStyle: e.target.value }))}
                  className="mt-1 w-full border border-input rounded-lg px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-ring">
                  {['budget', 'comfort', 'luxury', 'backpacker'].map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => createMutation.mutate()} disabled={createMutation.isPending || !form.name || !form.destination}
                className="bg-primary text-primary-foreground px-5 py-2 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors">
                {createMutation.isPending ? 'Creating...' : 'Create & Plan'}
              </button>
              <button onClick={() => setShowForm(false)} className="text-sm text-muted-foreground hover:text-foreground">Cancel</button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trips.map((trip, i) => (
            <motion.div key={trip._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => { setActiveTrip(trip); navigate(`/plan/${trip._id}`); }}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-base leading-snug">{trip.name}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${
                  trip.status === 'planning' ? 'bg-blue-100 text-blue-700' :
                  trip.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'
                }`}>{trip.status}</span>
              </div>
              <div className="space-y-1.5 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{trip.destination}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{format(new Date(trip.startDate), 'MMM d')} – {format(new Date(trip.endDate), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 shrink-0" />
                  <span className="capitalize">{trip.groupType} · {trip.groupSize} {trip.groupSize === 1 ? 'person' : 'people'}</span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground flex justify-between">
                <span>Budget: ₹{trip.budget.toLocaleString('en-IN')}</span>
                <Link to={`/plan/${trip._id}`} className="text-primary font-medium hover:underline">Open →</Link>
              </div>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}
