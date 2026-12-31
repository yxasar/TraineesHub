import { useEffect, useState } from 'react';

/** useState that remembers its value in localStorage (merged over the defaults so new fields still appear). */
export function usePersistedState(key, initial) {
    const [value, setValue] = useState(() => {
        try {
            const saved = localStorage.getItem(key);
            return saved ? { ...initial, ...JSON.parse(saved) } : initial;
        } catch { return initial; }
    });
    useEffect(() => {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable: fine */ }
    }, [key, value]);
    return [value, setValue];
}
