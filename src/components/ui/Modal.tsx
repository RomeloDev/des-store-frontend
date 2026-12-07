'use client';

import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

interface ModalProps {
    title: string;
    triggerLabel?: string;
    error?: string | null;
    onClose?: () => void;
    children: (close: () => void) => ReactNode;
}

export default function Modal({ title, triggerLabel, error, onClose, children }: ModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const isVisible = !triggerLabel || isOpen;

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!isVisible || !dialog) return;

        dialog.showModal();
        return () => dialog.close();
    }, [isVisible]);

    function close() {
        setIsOpen(false);
        onClose?.();
    }

    return (
        <>
            {triggerLabel && (
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setIsOpen(true)}
                    className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 md:w-auto md:shrink-0 dark:focus-visible:ring-offset-zinc-950"
                >
                    {triggerLabel}
                </button>
            )}
            <dialog
                ref={dialogRef}
                aria-labelledby={titleId}
                onCancel={(event) => {
                    event.preventDefault();
                    close();
                }}
                className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 text-zinc-900 shadow-2xl backdrop:bg-zinc-950/60 backdrop:backdrop-blur-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 [&>form]:rounded-none [&>form]:border-0 [&>form]:bg-transparent [&>form]:p-0 [&>form]:shadow-none"
            >
                <h2 id={titleId} className="mb-4 text-lg font-semibold tracking-tight">
                    {title}
                </h2>
                {error && (
                    <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300">
                        {error}
                    </p>
                )}
                {children(close)}
            </dialog>
        </>
    );
}
