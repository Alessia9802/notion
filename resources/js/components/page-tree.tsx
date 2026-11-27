import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { pageTitle } from '@/lib/api';
import { cn } from '@/lib/utils';
import { type SidebarPage } from '@/types';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronRight, FileText, MoreHorizontal, Plus, Star, StarOff, Trash2 } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'notion:expanded-pages';

interface TreeContextValue {
    childrenOf: Map<number | null, SidebarPage[]>;
    expanded: Set<number>;
    toggle: (id: number, open?: boolean) => void;
    activeId: number | null;
}

const TreeContext = createContext<TreeContextValue | null>(null);

function useTree() {
    const ctx = useContext(TreeContext);
    if (!ctx) throw new Error('useTree must be used inside <PageTreeProvider>');
    return ctx;
}

function readExpanded(): Set<number> {
    try {
        return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'));
    } catch {
        return new Set();
    }
}

export function PageTreeProvider({ pages, children }: { pages: SidebarPage[]; children: React.ReactNode }) {
    const { url } = usePage();
    const activeId = useMemo(() => {
        const match = url.match(/^\/pages\/(\d+)/);
        return match ? Number(match[1]) : null;
    }, [url]);

    const childrenOf = useMemo(() => {
        const map = new Map<number | null, SidebarPage[]>();
        for (const page of pages) {
            const list = map.get(page.parent_id) ?? [];
            list.push(page);
            map.set(page.parent_id, list);
        }
        return map;
    }, [pages]);

    const [expanded, setExpanded] = useState<Set<number>>(readExpanded);

    const persist = (next: Set<number>) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
        } catch {
            // Storage can be unavailable (private mode); expansion just won't be remembered.
        }
        return next;
    };

    const toggle = useCallback((id: number, open?: boolean) => {
        setExpanded((prev) => {
            const next = new Set(prev);
            const shouldOpen = open ?? !next.has(id);
            if (shouldOpen) next.add(id);
            else next.delete(id);
            return persist(next);
        });
    }, []);

    // Always reveal the page being viewed by expanding its ancestors.
    useEffect(() => {
        if (activeId === null) return;
        const byId = new Map(pages.map((p) => [p.id, p]));
        const ancestors: number[] = [];
        let parent = byId.get(activeId)?.parent_id ?? null;
        while (parent !== null) {
            ancestors.push(parent);
            parent = byId.get(parent)?.parent_id ?? null;
        }
        if (ancestors.length === 0) return;
        setExpanded((prev) => (ancestors.every((id) => prev.has(id)) ? prev : persist(new Set([...prev, ...ancestors]))));
    }, [activeId, pages]);

    return <TreeContext.Provider value={{ childrenOf, expanded, toggle, activeId }}>{children}</TreeContext.Provider>;
}

export function createPage(parentId: number | null = null) {
    router.post(route('pages.store'), { parent_id: parentId });
}

export function PageTree({ parentId = null, depth = 0 }: { parentId?: number | null; depth?: number }) {
    const { childrenOf } = useTree();
    const pages = childrenOf.get(parentId) ?? [];

    if (pages.length === 0) {
        return depth > 0 ? (
            <p className="text-muted-foreground py-1 text-xs" style={{ paddingLeft: depth * 12 + 30 }}>
                Nessuna pagina all'interno
            </p>
        ) : null;
    }

    return (
        <ul className="flex flex-col gap-px">
            {pages.map((page) => (
                <PageTreeItem key={page.id} page={page} depth={depth} />
            ))}
        </ul>
    );
}

export function PageTreeItem({ page, depth, nested = true }: { page: SidebarPage; depth: number; nested?: boolean }) {
    const { childrenOf, expanded, toggle, activeId } = useTree();
    const isOpen = expanded.has(page.id);
    const hasChildren = (childrenOf.get(page.id)?.length ?? 0) > 0;

    return (
        <li>
            <div
                className={cn(
                    'group/row text-sidebar-foreground hover:bg-sidebar-accent flex h-7 items-center gap-1 rounded-md pr-1 text-sm',
                    activeId === page.id && 'bg-sidebar-accent text-sidebar-accent-foreground font-medium',
                )}
                style={{ paddingLeft: depth * 12 + 4 }}
            >
                <button
                    type="button"
                    onClick={() => toggle(page.id)}
                    className="hover:bg-sidebar-border/60 text-muted-foreground relative flex size-5 shrink-0 items-center justify-center rounded"
                    aria-label={isOpen ? 'Comprimi' : 'Espandi'}
                >
                    <span className="flex items-center justify-center group-hover/row:hidden">
                        {page.icon ? <span className="text-sm leading-none">{page.icon}</span> : <FileText className="size-4" />}
                    </span>
                    <ChevronRight
                        className={cn(
                            'hidden size-4 transition-transform group-hover/row:block',
                            isOpen && 'rotate-90',
                            !hasChildren && 'opacity-50',
                        )}
                    />
                </button>

                <Link href={route('pages.show', page.id)} prefetch className="min-w-0 flex-1 truncate py-1">
                    {pageTitle(page.title)}
                </Link>

                <div className="flex items-center opacity-0 group-hover/row:opacity-100 has-[[data-state=open]]:opacity-100">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                className="hover:bg-sidebar-border/60 flex size-5 items-center justify-center rounded"
                                aria-label="Altre azioni"
                            >
                                <MoreHorizontal className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right" align="start" className="w-48">
                            <DropdownMenuItem
                                onSelect={() =>
                                    router.patch(
                                        route('pages.update', page.id),
                                        { is_favorite: !page.is_favorite },
                                        { preserveScroll: true, preserveState: true },
                                    )
                                }
                            >
                                {page.is_favorite ? <StarOff /> : <Star />}
                                {page.is_favorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                className="text-red-600 focus:text-red-600 dark:text-red-400 [&_svg]:text-current"
                                onSelect={() => router.post(route('pages.archive', page.id), {}, { preserveScroll: true })}
                            >
                                <Trash2 />
                                Sposta nel cestino
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <button
                        type="button"
                        onClick={() => {
                            toggle(page.id, true);
                            createPage(page.id);
                        }}
                        className="hover:bg-sidebar-border/60 flex size-5 items-center justify-center rounded"
                        aria-label="Aggiungi una pagina all'interno"
                    >
                        <Plus className="size-4" />
                    </button>
                </div>
            </div>

            {nested && isOpen && <PageTree parentId={page.id} depth={depth + 1} />}
        </li>
    );
}
