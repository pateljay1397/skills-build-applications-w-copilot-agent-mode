import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = {
  title: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const email = encodeURIComponent('mona@example.com');
    getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${email}`)
      .then((data) => {
        if (!Array.isArray(data.suggestions)) throw new Error('Invalid workout suggestions response');
        setSuggestions(data.suggestions);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load workout suggestions'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns." roleLoading={loading} error={error}>
      {suggestions.length === 0 ? (
        <p>No workout suggestions found.</p>
      ) : (
        <ul className="list-group">
          {suggestions.map((workout) => (
            <li className="list-group-item" key={workout.title}>
              {workout.title}{workout.reason ? ` - ${workout.reason}` : ''}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
