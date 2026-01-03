
import React, { useState, useEffect } from 'react';
import { Workout, Exercise, Routine } from './types';
import { INITIAL_WORKOUTS, ICONS } from './constants';
import { ExerciseCard } from './components/ExerciseCard';
import { ProgressionView } from './components/ProgressionView';
import { parseWorkoutCommand } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'workouts' | 'progression' | 'library'>('home');
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    const saved = localStorage.getItem('forge_workouts');
    return saved ? JSON.parse(saved) : INITIAL_WORKOUTS;
  });
  const [savedRoutines, setSavedRoutines] = useState<Routine[]>(() => {
    const saved = localStorage.getItem('forge_routines');
    return saved ? JSON.parse(saved) : [];
  });
  const [markedDates, setMarkedDates] = useState<string[]>(() => {
    const saved = localStorage.getItem('forge_calendar');
    return saved ? JSON.parse(saved) : [];
  });
  const [activeId, setActiveId] = useState<string>(workouts[0]?.id || '1');
  const [isAdding, setIsAdding] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExSets, setNewExSets] = useState('3');
  const [newExReps, setNewExReps] = useState('12');
  const [newExWeight, setNewExWeight] = useState('0');
  const [aiLoading, setAiLoading] = useState(false);

  // Calendar State
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    localStorage.setItem('forge_workouts', JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem('forge_routines', JSON.stringify(savedRoutines));
  }, [savedRoutines]);

  useEffect(() => {
    localStorage.setItem('forge_calendar', JSON.stringify(markedDates));
  }, [markedDates]);

  const activeWorkout = workouts.find(w => w.id === activeId);

  const toggleDate = (dateStr: string) => {
    setMarkedDates(prev => 
      prev.includes(dateStr) 
        ? prev.filter(d => d !== dateStr) 
        : [...prev, dateStr]
    );
  };

  const addExercise = () => {
    if (!newExName) return;
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: newExName,
      sets: parseInt(newExSets) || 3,
      reps: newExReps,
      weight: parseFloat(newExWeight) || 0,
      history: []
    };
    setWorkouts(prev => prev.map(w => 
      w.id === activeId ? { ...w, exercises: [...w.exercises, newExercise] } : w
    ));
    setNewExName('');
    setIsAdding(false);
  };

  const handleSmartAdd = async () => {
    if (!newExName) return;
    setAiLoading(true);
    const parsed = await parseWorkoutCommand(newExName);
    setAiLoading(false);
    if (parsed && !parsed.error) {
      setNewExName(parsed.name);
      setNewExSets(parsed.sets.toString());
      setNewExReps(parsed.reps);
      setNewExWeight(parsed.weight.toString());
    }
  };

  const updateWeight = (exerciseId: string, newWeight: number) => {
    const today = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    setWorkouts(prev => prev.map(w => ({
      ...w,
      exercises: w.exercises.map(ex => {
        if (ex.id === exerciseId) {
          return {
            ...ex,
            weight: newWeight,
            history: [...ex.history, { date: today, weight: ex.weight, reps: parseInt(ex.reps) || 0 }]
          };
        }
        return ex;
      })
    })));
  };

  const deleteExercise = (exerciseId: string) => {
    setWorkouts(prev => prev.map(w => ({
      ...w,
      exercises: w.exercises.filter(ex => ex.id !== exerciseId)
    })));
  };

  const addNewWorkout = () => {
    const labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const nextLabel = labels[workouts.length] || 'X';
    const newWorkout: Workout = {
      id: Date.now().toString(),
      label: nextLabel,
      name: `Treino ${nextLabel}`,
      exercises: []
    };
    setWorkouts([...workouts, newWorkout]);
    setActiveId(newWorkout.id);
  };

  const saveCurrentAsRoutine = () => {
    if (!activeWorkout || activeWorkout.exercises.length === 0) return;
    const routine: Routine = {
      id: Date.now().toString(),
      name: activeWorkout.name,
      exercises: [...activeWorkout.exercises],
      createdAt: new Date().toLocaleDateString('pt-BR')
    };
    setSavedRoutines([...savedRoutines, routine]);
    alert('Conjunto salvo na Biblioteca!');
  };

  const loadRoutine = (routine: Routine) => {
    if (!activeWorkout) return;
    if (confirm(`Substituir exercícios do ${activeWorkout.label} pelos da rotina "${routine.name}"?`)) {
      setWorkouts(prev => prev.map(w => 
        w.id === activeId ? { ...w, name: routine.name, exercises: routine.exercises } : w
      ));
      setView('workouts');
    }
  };

  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);

    const monthName = currentMonth.toLocaleString('pt-BR', { month: 'long' });

    return (
      <div className="bg-[#111] border border-zinc-800 rounded-3xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-black uppercase italic text-white flex items-center gap-2">
            <span className="text-red-600">●</span> {monthName} {year}
          </h3>
          <div className="flex gap-1">
            <button 
              onClick={() => setCurrentMonth(new Date(year, month - 1))}
              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
            >
              <ICONS.ChevronLeft className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentMonth(new Date(year, month + 1))}
              className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
            >
              <ICONS.ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
            <span key={d} className="text-[10px] font-black text-zinc-600 uppercase tracking-tighter">{d}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {days.map((day, idx) => {
            if (day === null) return <div key={`empty-${idx}`} />;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isMarked = markedDates.includes(dateStr);
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString();

            return (
              <button
                key={dateStr}
                onClick={() => toggleDate(dateStr)}
                className={`relative aspect-square flex items-center justify-center rounded-xl text-sm font-bold transition-all border ${
                  isMarked 
                    ? 'bg-red-600/10 border-red-600/40 text-red-500' 
                    : isToday 
                      ? 'border-red-600 bg-black text-white' 
                      : 'border-zinc-900 bg-zinc-900/30 text-zinc-500 hover:border-zinc-700'
                }`}
              >
                {day}
                {isMarked && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-[2px] bg-red-600 rotate-45 absolute opacity-60" />
                    <div className="w-full h-[2px] bg-red-600 -rotate-45 absolute opacity-60" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white pb-28 md:pb-8">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/95 backdrop-blur-md border-b border-zinc-900 px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-red-600 p-1.5 rounded-lg shadow-[0_0_20px_rgba(255,0,0,0.4)]">
              <ICONS.Dumbbell className="w-6 h-6 text-black" strokeWidth={3} />
            </div>
            <h1 className="text-3xl font-black uppercase italic tracking-tighter leading-none">FORGE</h1>
          </div>
          <div className="hidden md:flex gap-1 bg-zinc-900/50 p-1 rounded-2xl border border-zinc-800">
            {[
              { id: 'home', label: 'Home', icon: ICONS.Home },
              { id: 'workouts', label: 'Treino', icon: ICONS.Dumbbell },
              { id: 'library', label: 'Fichas', icon: ICONS.Book },
              { id: 'progression', label: 'Evolução', icon: ICONS.Chart }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setView(tab.id as any)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase transition-all ${view === tab.id ? 'bg-red-600 text-black shadow-lg' : 'text-zinc-500 hover:text-white'}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {view === 'home' && (
          <div className="animate-in fade-in duration-700 max-w-2xl mx-auto space-y-10">
            <section className="text-center pt-4">
              <h2 className="text-5xl font-black italic uppercase tracking-tighter leading-none mb-2">
                Work <span className="text-red-600">Harder</span>
              </h2>
              <p className="text-zinc-500 font-medium uppercase tracking-widest text-xs">A disciplina é o único caminho para a excelência.</p>
            </section>

            <section className="grid grid-cols-2 gap-4">
              <div className="bg-[#111] border border-zinc-800 rounded-2xl p-5">
                <p className="text-[10px] font-black uppercase text-zinc-600 tracking-widest mb-1">Check-ins</p>
                <p className="text-4xl font-black text-white italic">{markedDates.length}</p>
              </div>
              <div className="bg-[#111] border border-zinc-800 rounded-2xl p-5">
                <p className="text-[10px] font-black uppercase text-zinc-600 tracking-widest mb-1">Status</p>
                <p className="text-xl font-black text-red-600 uppercase italic">Em Foco</p>
              </div>
            </section>

            {renderCalendar()}

            <button 
              onClick={() => setView('workouts')}
              className="w-full bg-white text-black py-5 rounded-3xl font-black uppercase tracking-widest text-lg hover:bg-red-600 hover:text-white transition-all shadow-xl active:scale-95 flex items-center justify-center gap-3"
            >
              <ICONS.Dumbbell className="w-6 h-6" />
              Ir para o Treino
            </button>
          </div>
        )}

        {view === 'workouts' && (
          <div className="animate-in fade-in duration-500">
            <div className="flex flex-wrap gap-3 mb-10 items-center justify-center md:justify-start">
              {workouts.map(w => (
                <button
                  key={w.id}
                  onClick={() => setActiveId(w.id)}
                  className={`min-w-[56px] h-14 rounded-2xl border-2 flex items-center justify-center font-black text-2xl transition-all ${
                    activeId === w.id 
                    ? 'border-red-600 bg-red-600 text-black shadow-[0_0_20px_rgba(255,0,0,0.3)]' 
                    : 'border-zinc-800 text-zinc-600 hover:border-zinc-600'
                  }`}
                >
                  {w.label}
                </button>
              ))}
              <button 
                onClick={addNewWorkout}
                className="w-14 h-14 rounded-2xl border-2 border-dashed border-zinc-800 text-zinc-600 flex items-center justify-center hover:border-red-600 hover:text-red-500 transition-all"
              >
                <ICONS.Plus className="w-6 h-6" />
              </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div className="flex items-center gap-3 group">
                {isEditingName ? (
                  <input 
                    autoFocus
                    className="bg-zinc-900 border-b-2 border-red-600 text-4xl font-black uppercase italic tracking-tighter text-white outline-none px-2 w-full md:w-auto"
                    value={activeWorkout?.name}
                    onChange={(e) => setWorkouts(prev => prev.map(w => w.id === activeId ? { ...w, name: e.target.value } : w))}
                    onBlur={() => setIsEditingName(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
                  />
                ) : (
                  <h2 
                    onClick={() => setIsEditingName(true)}
                    className="text-4xl font-black uppercase italic tracking-tighter text-white cursor-pointer hover:text-red-500 transition-colors flex items-center gap-4"
                  >
                    {activeWorkout?.name}
                    <ICONS.Edit className="w-6 h-6 text-zinc-700 opacity-0 md:group-hover:opacity-100 transition-opacity" />
                  </h2>
                )}
              </div>
              
              <div className="flex gap-3">
                <button 
                  onClick={saveCurrentAsRoutine}
                  className="flex-1 md:flex-none bg-zinc-900 text-zinc-400 hover:text-red-500 border border-zinc-800 px-6 py-3 rounded-2xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2"
                >
                  <ICONS.Save className="w-4 h-4" />
                  Salvar Ficha
                </button>
                <button 
                  onClick={() => setIsAdding(true)}
                  className="flex-1 md:flex-none bg-white text-black hover:bg-red-600 hover:text-white px-6 py-3 rounded-2xl font-black text-xs uppercase transition-all flex items-center justify-center gap-2"
                >
                  <ICONS.Plus className="w-4 h-4" />
                  Exercício
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {activeWorkout?.exercises.map(ex => (
                <ExerciseCard 
                  key={ex.id} 
                  exercise={ex} 
                  onUpdate={updateWeight} 
                  onDelete={deleteExercise}
                />
              ))}
              {activeWorkout?.exercises.length === 0 && (
                <div className="col-span-full py-24 text-center text-zinc-700 border-2 border-dashed border-zinc-900 rounded-3xl">
                  <ICONS.Dumbbell className="w-16 h-16 mx-auto mb-6 opacity-20" />
                  <p className="text-xl font-black uppercase italic">Treino Vazio</p>
                  <p className="text-zinc-600 font-medium">Monte seu ciclo de 2 meses ou carregue uma ficha.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'library' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <header className="mb-10 text-center md:text-left">
              <h2 className="text-4xl font-black uppercase tracking-tighter text-white italic">
                Minhas <span className="text-red-600">Fichas</span>
              </h2>
              <p className="text-zinc-500 mt-2 font-medium uppercase tracking-widest text-xs">Gerencie seus ciclos de treinamento.</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedRoutines.map(routine => (
                <div key={routine.id} className="bg-[#111] border border-zinc-800 rounded-3xl p-6 hover:border-red-600 transition-all group relative">
                  <button 
                    onClick={() => setSavedRoutines(savedRoutines.filter(r => r.id !== routine.id))}
                    className="absolute top-6 right-6 text-zinc-700 hover:text-red-500 transition-colors"
                  >
                    <ICONS.Trash className="w-5 h-5" />
                  </button>
                  <div className="mb-6">
                    <h3 className="text-2xl font-black uppercase italic text-white group-hover:text-red-500 transition-colors leading-tight mb-1">{routine.name}</h3>
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">Salvo em {routine.createdAt}</p>
                  </div>
                  <div className="space-y-2 mb-8 bg-black/30 p-4 rounded-2xl border border-zinc-900">
                    {routine.exercises.slice(0, 4).map(ex => (
                      <p key={ex.id} className="text-xs text-zinc-400 truncate flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-red-600 rounded-full" /> {ex.name}
                      </p>
                    ))}
                    {routine.exercises.length > 4 && (
                      <p className="text-[10px] text-zinc-700 font-black uppercase mt-2">+{routine.exercises.length - 4} outros exercícios</p>
                    )}
                  </div>
                  <button 
                    onClick={() => loadRoutine(routine)}
                    className="w-full bg-zinc-900 hover:bg-white text-white hover:text-black border border-zinc-800 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all"
                  >
                    Aplicar ao Treino {activeWorkout?.label}
                  </button>
                </div>
              ))}
              {savedRoutines.length === 0 && (
                <div className="col-span-full py-28 text-center text-zinc-700 border-2 border-dashed border-zinc-900 rounded-3xl">
                  <ICONS.Book className="w-16 h-16 mx-auto mb-6 opacity-20" />
                  <p className="text-xl font-black uppercase italic">Nenhuma Ficha</p>
                  <p className="text-zinc-600 font-medium">Salve seus treinos atuais para guardá-los aqui.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {view === 'progression' && <ProgressionView workouts={workouts} />}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-black/95 backdrop-blur-xl border-t border-zinc-900 flex justify-around p-3 pb-6">
        {[
          { id: 'home', label: 'Home', icon: ICONS.Home },
          { id: 'workouts', label: 'Treino', icon: ICONS.Dumbbell },
          { id: 'library', label: 'Fichas', icon: ICONS.Book },
          { id: 'progression', label: 'Evo', icon: ICONS.Chart }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setView(tab.id as any)}
            className={`flex flex-col items-center gap-1.5 px-4 py-1 rounded-2xl transition-all ${view === tab.id ? 'text-red-500' : 'text-zinc-600'}`}
          >
            <tab.icon className={`w-6 h-6 ${view === tab.id ? 'stroke-[3]' : ''}`} />
            <span className="text-[10px] font-black uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* Add Exercise Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-[#0a0a0a] border border-zinc-800 w-full max-w-md rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-black uppercase text-white tracking-tighter italic leading-none">Novo Exercício</h3>
              <button 
                onClick={() => setIsAdding(false)} 
                className="w-10 h-10 flex items-center justify-center rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="text-[10px] text-zinc-600 uppercase font-black tracking-widest block mb-2">Nome ou Comando AI</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={newExName}
                    onChange={(e) => setNewExName(e.target.value)}
                    placeholder="Supino 3x12 50kg"
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-red-600 transition-colors font-medium placeholder:text-zinc-700"
                  />
                  <button 
                    onClick={handleSmartAdd}
                    disabled={aiLoading}
                    className="absolute right-2 top-2 bottom-2 bg-red-600 hover:bg-red-700 text-black text-[10px] font-black uppercase px-4 rounded-xl transition-all active:scale-95"
                  >
                    {aiLoading ? '...' : 'SMART'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] text-zinc-600 uppercase font-black tracking-widest block mb-2">Séries</label>
                  <input 
                    type="number" 
                    value={newExSets}
                    onChange={(e) => setNewExSets(e.target.value)}
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-600 uppercase font-black tracking-widest block mb-2">Reps</label>
                  <input 
                    type="text" 
                    value={newExReps}
                    onChange={(e) => setNewExReps(e.target.value)}
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-zinc-600 uppercase font-black tracking-widest block mb-2">Carga (kg)</label>
                  <input 
                    type="number" 
                    value={newExWeight}
                    onChange={(e) => setNewExWeight(e.target.value)}
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-5 py-4 text-white outline-none focus:border-red-600"
                  />
                </div>
              </div>

              <button 
                onClick={addExercise}
                className="w-full bg-white text-black hover:bg-red-600 hover:text-white font-black uppercase tracking-widest py-5 rounded-2xl shadow-xl transition-all active:scale-95 text-lg"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
