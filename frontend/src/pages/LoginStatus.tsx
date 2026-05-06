import { Button, Card, Loader } from '../lib/ui';

type Props = { loading: boolean; error?: string; onLogin: () => void };

export function LoginStatus({ loading, error, onLogin }: Props) {
  return <Card>
    <h1 className="text-xl font-semibold">BB Mini</h1>
    <p className="mt-2 text-sm text-hint">Open from Telegram after bot login, or use local demo login.</p>
    {loading ? <Loader /> : <Button className="mt-4" onClick={onLogin}>Local demo login</Button>}
    {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
  </Card>;
}
