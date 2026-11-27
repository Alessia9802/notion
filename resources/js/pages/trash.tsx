import AppLayout from '@/layouts/app-layout';
import { pageTitle } from '@/lib/api';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { FileText, RotateCcw, Trash2 } from 'lucide-react';

interface TrashedPage {
    id: number;
    title: string;
    icon: string | null;
    parent_id: number | null;
    archived_at: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Cestino', href: '/trash' }];

export default function Trash({ pages }: { pages: TrashedPage[] }) {
    const ids = new Set(pages.map((p) => p.id));
    // Show only the top of each archived subtree; restoring it brings the children back too.
    const roots = pages.filter((p) => p.parent_id === null || !ids.has(p.parent_id));

    const destroy = (page: TrashedPage) => {
        if (confirm(`Eliminare definitivamente "${pageTitle(page.title)}" e le sue sottopagine? L'operazione non si può annullare.`)) {
            router.delete(route('pages.destroy', page.id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Cestino" />
            <div className="mx-auto w-full max-w-3xl px-6 py-12">
                <h1 className="mb-1 text-3xl font-bold tracking-tight">Cestino</h1>
                <p className="text-muted-foreground mb-8 text-sm">Le pagine nel cestino possono essere ripristinate o eliminate definitivamente.</p>

                {roots.length === 0 ? (
                    <p className="text-muted-foreground rounded-xl border border-dashed p-12 text-center text-sm">Il cestino è vuoto.</p>
                ) : (
                    <ul className="divide-y rounded-xl border">
                        {roots.map((page) => (
                            <li key={page.id} className="flex items-center gap-3 px-4 py-3">
                                {page.icon ? <span className="text-lg">{page.icon}</span> : <FileText className="text-muted-foreground size-4" />}
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium">{pageTitle(page.title)}</p>
                                    <p className="text-muted-foreground text-xs">Eliminata il {new Date(page.archived_at).toLocaleString('it-IT')}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => router.post(route('pages.restore', page.id), {}, { preserveScroll: true })}
                                    className="hover:bg-accent rounded-md p-2"
                                    title="Ripristina"
                                >
                                    <RotateCcw className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => destroy(page)}
                                    className="rounded-md p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                    title="Elimina definitivamente"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </AppLayout>
    );
}
