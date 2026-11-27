import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { apiFetch, pageTitle } from '@/lib/api';
import { cn } from '@/lib/utils';
import { type PageLink } from '@/types';
import { router } from '@inertiajs/react';
import { FileText, Search } from 'lucide-react';
import { useEffect, useState } from 'react';

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<PageLink[]>([]);
    const [selected, setSelected] = useState(0);

    useEffect(() => {
        if (!open) return;
        const controller = new AbortController();
        const timer = setTimeout(() => {
            apiFetch(route('pages.search', { q: query }), { signal: controller.signal })
                .then((r) => r.json())
                .then((data: PageLink[]) => {
                    setResults(data);
                    setSelected(0);
                })
                .catch(() => {});
        }, 150);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [query, open]);

    useEffect(() => {
        if (!open) setQuery('');
    }, [open]);

    const go = (page: PageLink | undefined) => {
        if (!page) return;
        onOpenChange(false);
        router.visit(route('pages.show', page.id));
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="top-[20%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0 [&>button]:hidden">
                <DialogTitle className="sr-only">Cerca pagine</DialogTitle>
                <div className="flex items-center gap-2 border-b px-4">
                    <Search className="text-muted-foreground size-4" />
                    <input
                        autoFocus
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowDown') {
                                e.preventDefault();
                                setSelected((i) => Math.min(i + 1, results.length - 1));
                            } else if (e.key === 'ArrowUp') {
                                e.preventDefault();
                                setSelected((i) => Math.max(i - 1, 0));
                            } else if (e.key === 'Enter') {
                                e.preventDefault();
                                go(results[selected]);
                            }
                        }}
                        placeholder="Cerca nelle tue pagine…"
                        className="h-12 flex-1 bg-transparent text-sm outline-none"
                    />
                </div>
                <ul className="max-h-80 overflow-y-auto p-1">
                    {results.length === 0 && <li className="text-muted-foreground px-3 py-6 text-center text-sm">Nessun risultato</li>}
                    {results.map((page, i) => (
                        <li key={page.id}>
                            <button
                                type="button"
                                onMouseEnter={() => setSelected(i)}
                                onClick={() => go(page)}
                                className={cn('flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm', i === selected && 'bg-accent')}
                            >
                                {page.icon ? <span>{page.icon}</span> : <FileText className="text-muted-foreground size-4" />}
                                <span className="truncate">{pageTitle(page.title)}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </DialogContent>
        </Dialog>
    );
}
