import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  mascot?: string;
  members: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => {
        if (!Array.isArray(data.teams)) throw new Error('Invalid teams response');
        setTeams(data.teams);
      })
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load teams'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members." roleLoading={loading} error={error}>
      {teams.length === 0 ? (
        <p>No teams found.</p>
      ) : (
        <ul className="list-group">
          {teams.map((team) => (
            <li className="list-group-item" key={team.name}>
              {team.name}{team.mascot ? ` - ${team.mascot}` : ''}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
