import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../api/axios.js';
import { formatINR } from '../../utils/formatCurrency.js';

const COLORS: Record<string, string> = {
  hotel: '#3B82F6', food: '#F59E0B', transport: '#10B981',
  activities: '#8B5CF6', shopping: '#EC4899', buffer: '#6B7280', other: '#D1D5DB',
};

interface Expense {
  _id: string;
  category: string;
  amount: number;
  description: string;
  date: string;
}

interface Props { tripId: string; budget: number; }

export function BudgetBreakdown({ tripId, budget }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ category: 'food', amount: '', description: '' });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ['expenses', tripId],
    queryFn: async () => {
      const { data } = await api.get<{ data: Expense[] }>(`/trips/${tripId}/expenses`);
      return data.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: () => api.post(`/trips/${tripId}/expenses`, {
      ...form, amount: Number(form.amount), date: new Date().toISOString(),
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['expenses', tripId] });
      setForm({ category: 'food', amount: '', description: '' });
      toast.success('Expense added');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/trips/${tripId}/expenses/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['expenses', tripId] }),
  });

  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const pieData = Object.entries(
    expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold">Budget: {formatINR(budget)}</h4>
        <span className={`text-sm font-bold ${total > budget ? 'text-red-500' : 'text-emerald-500'}`}>
          Spent: {formatINR(total)}
        </span>
      </div>

      <div className="w-full bg-muted rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all ${total > budget ? 'bg-red-500' : 'bg-primary'}`}
          style={{ width: `${Math.min((total / budget) * 100, 100)}%` }}
        />
      </div>

      {pieData.length > 0 && (
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" outerRadius={65} dataKey="value">
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name] ?? '#D1D5DB'} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatINR(v)} />
            <Legend iconSize={8} />
          </PieChart>
        </ResponsiveContainer>
      )}

      <div className="space-y-1.5 max-h-32 overflow-y-auto">
        {expenses.map((e) => (
          <div key={e._id} className="flex items-center justify-between text-xs bg-muted rounded px-2 py-1.5">
            <span className="font-medium capitalize">{e.category}</span>
            <span>{e.description}</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{formatINR(e.amount)}</span>
              <button onClick={() => deleteMutation.mutate(e._id)} className="text-muted-foreground hover:text-red-500">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 border-t border-border pt-3">
        <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
          className="text-xs border border-input rounded px-2 py-1.5 bg-background">
          {Object.keys(COLORS).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          placeholder="Description" className="flex-1 text-xs border border-input rounded px-2 py-1.5 bg-background" />
        <input type="number" value={form.amount} onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          placeholder="₹" className="w-20 text-xs border border-input rounded px-2 py-1.5 bg-background" />
        <button onClick={() => addMutation.mutate()} disabled={!form.amount}
          className="p-1.5 bg-primary text-primary-foreground rounded disabled:opacity-40">
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
