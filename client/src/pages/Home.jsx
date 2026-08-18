import Container from '../components/layout/Container.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import useApiStatus from '../hooks/useApiStatus.js';

function StatusRow({ label, value, tone = 'neutral' }) {
  const tones = {
    neutral: 'text-slate-900',
    good: 'text-brand-700',
    bad: 'text-red-600',
  };

  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-slate-100 py-2.5 last:border-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className={`text-sm font-medium ${tones[tone]}`}>{value}</dd>
    </div>
  );
}

function ConnectionPanel() {
  const { status, health, meta, error, reload } = useApiStatus();

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-base font-semibold text-slate-900">System check</h2>
        <Button variant="ghost" size="sm" onClick={reload} disabled={status === 'loading'}>
          Refresh
        </Button>
      </div>

      {status === 'loading' && (
        <p className="mt-4 flex items-center gap-2 text-sm text-slate-500">
          <Spinner label="Contacting the API" />
          Contacting the API…
        </p>
      )}

      {status === 'error' && (
        <div className="mt-4 rounded-lg bg-red-50 p-4">
          <p className="text-sm font-medium text-red-800">{error.message}</p>
          <p className="mt-1 text-sm text-red-700">
            Start the API with <code className="font-mono">npm run dev</code> from the project root,
            and check that MongoDB is running.
          </p>
        </div>
      )}

      {status === 'ready' && (
        <dl className="mt-3">
          <StatusRow
            label="API"
            value={health.status === 'ok' ? 'Reachable' : 'Degraded'}
            tone={health.status === 'ok' ? 'good' : 'bad'}
          />
          <StatusRow
            label="Database"
            value={health.database}
            tone={health.database === 'connected' ? 'good' : 'bad'}
          />
          <StatusRow label="Environment" value={health.environment} />
          <StatusRow label="Categories loaded" value={meta.categories.length} />
          <StatusRow label="Campus locations loaded" value={meta.places.length} />
        </dl>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Container className="py-10 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <section>
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-700">
            Phase 0 · Project skeleton
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Lost something on campus? Found something that isn&apos;t yours?
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            One place for CUET students to report lost belongings, post what they have found, and
            get things back to the people they belong to.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button size="lg" disabled title="Available in Phase 2">
              Report a lost item
            </Button>
            <Button size="lg" variant="secondary" disabled title="Available in Phase 2">
              Report a found item
            </Button>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Reporting opens up once accounts and items are built.
          </p>
        </section>

        <ConnectionPanel />
      </div>
    </Container>
  );
}
