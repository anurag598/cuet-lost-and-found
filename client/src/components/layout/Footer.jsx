import Container from './Container.jsx';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <Container className="flex flex-col gap-2 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>CUET Lost and Found — Software Engineering project.</p>
        <p>Chittagong University of Engineering &amp; Technology</p>
      </Container>
    </footer>
  );
}
