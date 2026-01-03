
import React, { useMemo } from 'react';
import { Workout } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ProgressionViewProps {
  workouts: Workout[];
}

export const ProgressionView: React.FC<ProgressionViewProps> = ({ workouts }) => {
  const allExercises = useMemo(() => {
    return workouts.flatMap(w => w.exercises);
  }, [workouts]);

  if (allExercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-zinc-500">
        <p className="text-lg">Sem dados de progressão ainda.</p>
        <p className="text-sm">Adicione exercícios e registre cargas para ver seu avanço.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="mb-6">
        <h2 className="text-3xl font-black uppercase tracking-tighter text-white italic">
          Power <span className="text-red-600 underline decoration-red-600 underline-offset-8">Metrics</span>
        </h2>
        <p className="text-zinc-500 mt-2 font-medium">Visualize sua evolução de força ao longo do tempo.</p>
      </header>

      {allExercises.map(exercise => {
        const chartData = [
          ...exercise.history.map(h => ({ date: h.date, weight: h.weight })),
          { date: 'Hoje', weight: exercise.weight }
        ];

        return (
          <div key={exercise.id} className="bg-[#111] border border-zinc-800 rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white uppercase tracking-tight">{exercise.name}</h3>
              <div className="text-right">
                <span className="text-xs text-zinc-500 block uppercase font-bold">Recorde Atual</span>
                <span className="text-2xl font-black text-red-600">{exercise.weight}kg</span>
              </div>
            </div>

            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#555" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#555" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    unit="kg"
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#000', border: '1px solid #ff0000', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                    itemStyle={{ color: '#ff0000' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="weight" 
                    stroke="#ff0000" 
                    strokeWidth={4} 
                    dot={{ fill: '#ff0000', strokeWidth: 2, r: 6 }} 
                    activeDot={{ r: 8, stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}
    </div>
  );
};
