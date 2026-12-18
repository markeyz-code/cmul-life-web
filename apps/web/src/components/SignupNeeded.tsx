import { Link } from 'react-router-dom';
import { Button } from './Button';
import { LogoMark } from './Logo';

export function SignupNeeded() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <LogoMark size={64} />
      <h1 className="h2">Sign in to build a character</h1>
      <p className="max-w-sm text-sm text-ink/55">
        Character creation needs an account so your XP, streaks and progress can be saved.
      </p>
      <div className="flex gap-2">
        <Link to="/login"><Button>Sign in</Button></Link>
        <Link to="/login?mode=signup"><Button variant="sun">Create account</Button></Link>
      </div>
    </div>
  );
}
