import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Ranking = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ leaderboard: Ranking[] }>('/api/leaderboard')
      .then((data) => {
        if (!Array.isArray(data.leaderboard)) throw new Error('Invalid leaderboard response');
        setRankings(data.leaderboard);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load leaderboard'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals." roleLoading={loading} error={error}>
      {rankings.length === 0 ? (
        <p>No leaderboard rankings yet.</p>
      ) : (
        <ol className="list-group list-group-numbered">
          {rankings.map((entry) => (
            <li className="list-group-item" key={entry.teamName}>
              {entry.teamName} - {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
