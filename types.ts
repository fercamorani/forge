
export interface ExerciseHistory {
  date: string;
  weight: number;
  reps: number;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight: number;
  history: ExerciseHistory[];
}

export interface Workout {
  id: string;
  label: string;
  name: string;
  exercises: Exercise[];
}

export interface Routine {
  id: string;
  name: string;
  exercises: Exercise[];
  createdAt: string;
}

export type AppState = {
  workouts: Workout[];
  activeWorkoutId: string;
  savedRoutines: Routine[];
  markedDates: string[]; // Format: YYYY-MM-DD
};
