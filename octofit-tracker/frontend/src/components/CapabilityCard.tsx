import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  roleLoading: boolean;
  error: string;
  children: ReactNode;
};

export function CapabilityCard({ title, description, roleLoading, error, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {roleLoading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!roleLoading && !error && children}
      </div>
    </section>
  );
}
