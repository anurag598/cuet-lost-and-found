import { Link } from 'react-router-dom';
import Container from '../components/layout/Container.jsx';

export default function NotFound() {
  return (
    <Container className="flex flex-col items-start gap-4 py-20">
      <p className="font-mono text-sm text-brand-700">404</p>
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">This page does not exist</h1>
      <p className="max-w-md text-slate-600">
        The link may be out of date, or the page may not have been built yet.
      </p>
      <Link
        to="/"
        className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Back to home
      </Link>
    </Container>
  );
}
