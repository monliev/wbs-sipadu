"use client";

import { SessionProvider, useSession, signOut } from "next-auth/react";
import { useEffect } from "react";

function InactivityHandler() {
    const { data: session } = useSession();

    useEffect(() => {
        if (!session) return;

        // Batas tidak aktif: 30 menit (30 * 60 * 1000 ms)
        const INACTIVITY_LIMIT = 30 * 60 * 1000;
        let timeoutId: NodeJS.Timeout;

        const handleActivity = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(logout, INACTIVITY_LIMIT);
        };

        const logout = () => {
            signOut({ callbackUrl: "/auth/login?reason=inactivity" });
        };

        const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
        const onActivity = () => {
            handleActivity();
        };

        events.forEach((event) => {
            window.addEventListener(event, onActivity);
        });

        // Jalankan timer pertama kali
        handleActivity();

        return () => {
            clearTimeout(timeoutId);
            events.forEach((event) => {
                window.removeEventListener(event, onActivity);
            });
        };
    }, [session]);

    return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <SessionProvider>
            <InactivityHandler />
            {children}
        </SessionProvider>
    );
}
