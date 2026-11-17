import { use } from 'react';

export function TipOfDark({ tipPromise }) {
    const tip = use(tipPromise);
    return <p className="muted">💡 {tip}</p>;
}
