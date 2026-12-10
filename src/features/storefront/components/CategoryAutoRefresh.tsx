'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CategoryAutoRefresh({
    intervalMs = 60_000,
} : {
    intervalMs?: number
}) {
    const router = useRouter();

    useEffect(() => {
        const refresh = () => {
            if (document.visibilityState === 'visible') router.refresh();
        }

        const id = setInterval(refresh, intervalMs);
        document.addEventListener('visibilitychange', refresh);

        return () => {
            clearInterval(id);
            document.removeEventListener('visibilitychange', refresh);
        }
    }, [router, intervalMs]);

    return null;
}