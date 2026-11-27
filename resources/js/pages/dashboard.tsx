import { coverStyle } from '@/components/page-cover';
import { createPage } from '@/components/page-tree';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { pageTitle } from '@/lib/api';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { FileText, Plus } from 'lucide-react';

interface RecentPage {
    id: number;
    title: string;
    icon: string | null;
    cover: string | null;
    updated_at: string;
}

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Home', href: '/dashboard' }];

function greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buongiorno';
    if (hour < 18) return 'Buon pomeriggio';
    return 'Buonasera';
}

export default function Dashboard({ recent }: { recent: RecentPage[] }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Home" />
            <div className="mx-auto w-full max-w-4xl px-6 py-12">
                <h1 className="mb-10 text-center text-3xl font-bold tracking-tight">
                    {greeting()}, {auth.user.name.split(' ')[0]}
                </h1>

                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-muted-foreground text-sm font-medium">Visitate di recente</h2>
                    <Button size="sm" variant="outline" onClick={() => createPage()}>
                        <Plus />
                        Nuova pagina
                    </Button>
                </div>

                {recent.length === 0 ? (
                    <div className="text-muted-foreground rounded-xl border border-dashed p-12 text-center text-sm">
                        Non hai ancora nessuna pagina.{' '}
                        <button type="button" className="text-foreground underline underline-offset-4" onClick={() => createPage()}>
                            Creane una
                        </button>
                        .
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                        {recent.map((page) => (
                            <Link
                                key={page.id}
                                href={route('pages.show', page.id)}
                                className="bg-card hover:bg-accent/50 overflow-hidden rounded-xl border shadow-xs transition-colors"
                            >
                                <div className="bg-muted h-12" style={page.cover ? coverStyle(page.cover) : undefined} />
                                <div className="relative px-3 pt-5 pb-3">
                                    <span className="absolute -top-4 left-3 text-2xl leading-none">
                                        {page.icon ?? <FileText className="text-muted-foreground bg-card size-7 rounded p-1" />}
                                    </span>
                                    <p className="truncate text-sm font-medium">{pageTitle(page.title)}</p>
                                    <p className="text-muted-foreground mt-1 text-xs">{new Date(page.updated_at).toLocaleDateString('it-IT')}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
