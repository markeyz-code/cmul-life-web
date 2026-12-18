import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { LogoMark } from '../components/Logo';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <LogoMark size={64} />
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-ink/40">Wrong turn · 404</p>
      <h1 className="h1 text-4xl">This corridor dead-ends.</h1>
      <p className="max-w-md text-sm text-ink/55">No such page. Ask the information desk, or head back to the map.</p>
      <div className="flex gap-2">
        <Link to="/play"><Button variant="dark">Back to map</Button></Link>
        <Link to="/guide"><Button variant="sun">Wayfinding guide</Button></Link>
      </div>
    </div>
  );
}
