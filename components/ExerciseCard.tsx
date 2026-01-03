
import React, { useState } from 'react';
import { Exercise } from '../types';
import { ICONS } from '../constants';

interface ExerciseCardProps {
  exercise: Exercise;
  onUpdate: (exerciseId: string, weight: number) => void;
  onDelete: (exerciseId: string) => void;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise, onUpdate, onDelete }) => {
  const [weight, setWeight] = useState(exercise.weight);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onUpdate(exercise.id, weight);
    setIsEditing(false);
  };

  return (
    <div className="bg-[#111] border border-zinc-800 rounded-xl p-4 transition-all hover:border-red-600/50 group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-white group-hover:text-red-500 transition-colors uppercase tracking-tight">
            {exercise.name}
          </h3>
          <p className="text-zinc-500 text-sm font-medium">
            {exercise.sets} Séries de {exercise.reps} Reps
          </p>
        </div>
        <button 
          onClick={() => onDelete(exercise.id)}
          className="text-zinc-600 hover:text-red-500 transition-colors p-1"
        >
          <ICONS.Trash className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-4 bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">
        <div className="flex-1">
          <label className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block mb-1">Carga Atual (kg)</label>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <input 
                type="number" 
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="bg-black border border-red-600 text-white w-20 px-2 py-1 rounded outline-none"
                autoFocus
              />
            ) : (
              <span className="text-2xl font-black text-red-600">{exercise.weight}</span>
            )}
            <span className="text-zinc-500 font-medium">kg</span>
          </div>
        </div>
        
        {isEditing ? (
          <button 
            onClick={handleSave}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold uppercase transition-colors"
          >
            Salvar
          </button>
        ) : (
          <button 
            onClick={() => setIsEditing(true)}
            className="border border-zinc-700 hover:border-red-600 text-zinc-400 hover:text-red-500 px-4 py-2 rounded-lg text-sm font-bold uppercase transition-colors"
          >
            Editar
          </button>
        )}
      </div>

      {exercise.history.length > 0 && (
        <div className="mt-4 pt-4 border-t border-zinc-800/50">
          <p className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest mb-2 flex items-center gap-1">
            <ICONS.History className="w-3 h-3" /> Último Registro: {exercise.history[exercise.history.length - 1].date}
          </p>
          <div className="flex justify-between items-baseline">
            <span className="text-xs text-zinc-500">Peso anterior</span>
            <span className="text-sm font-mono text-zinc-400">{exercise.history[exercise.history.length - 1].weight}kg</span>
          </div>
        </div>
      )}
    </div>
  );
};
