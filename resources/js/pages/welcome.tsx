import AppLogoIcon from '@/components/app-logo-icon';
import { type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, CheckSquare, FileText, FolderTree, ImageIcon, Search, Star, Trash2, type LucideIcon } from 'lucide-react';

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: FolderTree, title: 'Pagine annidate', text: 'Organizza tutto in pagine e sottopagine, senza limiti di profondità.' },
    { icon: FileText, title: 'Editor a blocchi', text: "Digita '/' per inserire titoli, liste, checklist, citazioni e codice." },
    { icon: ImageIcon, title: 'Icone e copertine', text: 'Dai personalità a ogni pagina con un’emoji e una copertina.' },
    { icon: Search, title: 'Ricerca istantanea', text: 'Trova qualsiasi pagina da titolo o contenuto con ⌘K.' },
    { icon: Star, title: 'Preferiti', text: 'Tieni le pagine che usi di più sempre in cima alla sidebar.' },
    { icon: Trash2, title: 'Cestino', text: 'Hai eliminato qualcosa per errore? Ripristinalo in un clic.' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Il tuo spazio per pensare e organizzare" />
            <div className="bg-background text-foreground min-h-screen">
                <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                    <Link href={route('home')} className="flex items-center gap-2 font-semibold">
                        <span className="bg-foreground text-background flex size-8 items-center justify-center rounded-md">
                            <AppLogoIcon className="size-5 fill-current" />
                        </span>
                        Notion Clone
                    </Link>
                    <nav className="flex items-center gap-2 text-sm">
                        {auth.user ? (
                            <Link
                                href={route('dashboard')}
                                className="bg-foreground text-background rounded-md px-4 py-2 font-medium hover:opacity-90"
                            >
                                Apri le tue pagine
                            </Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="hover:bg-accent rounded-md px-3 py-2">
                                    Accedi
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="bg-foreground text-background rounded-md px-4 py-2 font-medium hover:opacity-90"
                                >
                                    Registrati gratis
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main>
                    <section className="mx-auto max-w-4xl px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-24">
                        <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
                            Scrivi, pianifica, organizza. Tutto in un unico posto.
                        </h1>
                        <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg text-balance">
                            Appunti, liste di cose da fare e documenti in pagine che puoi annidare, decorare e ritrovare in un attimo.
                        </p>
                        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Link
                                href={auth.user ? route('dashboard') : route('register')}
                                className="bg-foreground text-background inline-flex items-center gap-2 rounded-md px-5 py-2.5 font-medium hover:opacity-90"
                            >
                                {auth.user ? 'Vai alla tua Home' : 'Inizia ora, è gratis'}
                                <ArrowRight className="size-4" />
                            </Link>
                            {!auth.user && (
                                <Link href={route('login')} className="hover:bg-accent rounded-md px-5 py-2.5 font-medium">
                                    Ho già un account
                                </Link>
                            )}
                        </div>
                    </section>

                    {/* Static preview of the workspace */}
                    <section className="mx-auto max-w-5xl px-4 sm:px-6" aria-hidden="true">
                        <div className="bg-card overflow-hidden rounded-xl border shadow-xl">
                            <div className="flex items-center gap-1.5 border-b px-4 py-3">
                                <span className="size-3 rounded-full bg-red-400" />
                                <span className="size-3 rounded-full bg-yellow-400" />
                                <span className="size-3 rounded-full bg-green-400" />
                            </div>
                            <div className="flex min-h-80">
                                <aside className="bg-sidebar hidden w-56 shrink-0 space-y-1 border-r p-3 text-sm sm:block">
                                    <p className="text-muted-foreground px-2 py-1 text-xs">Privato</p>
                                    <p className="bg-sidebar-accent rounded px-2 py-1">🚀 Progetto lancio</p>
                                    <p className="px-2 py-1 pl-6">📋 Attività</p>
                                    <p className="px-2 py-1 pl-6">💡 Idee</p>
                                    <p className="px-2 py-1">📚 Letture</p>
                                    <p className="px-2 py-1">✈️ Viaggio a Lisbona</p>
                                </aside>
                                <div className="min-w-0 flex-1">
                                    <div className="h-20 bg-[linear-gradient(135deg,#e0c3fc_0%,#8ec5fc_100%)]" />
                                    <div className="px-6 pb-8 sm:px-10">
                                        <div className="-mt-7 text-5xl">🚀</div>
                                        <p className="mt-2 text-2xl font-bold sm:text-3xl">Progetto lancio</p>
                                        <p className="mt-4 text-lg font-semibold">Da fare questa settimana</p>
                                        <ul className="mt-2 space-y-1.5 text-sm">
                                            <li className="text-muted-foreground flex items-center gap-2 line-through">
                                                <CheckSquare className="size-4 text-[#2383e2]" /> Definire il messaggio principale
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <span className="size-4 rounded-sm border" /> Preparare la landing page
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <span className="size-4 rounded-sm border" /> Scrivere la newsletter
                                            </li>
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
                        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">Tutto quello che ti serve, niente di superfluo</h2>
                        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {FEATURES.map((feature) => (
                                <div key={feature.title} className="bg-card rounded-xl border p-5">
                                    <feature.icon className="size-5" />
                                    <h3 className="mt-3 font-semibold">{feature.title}</h3>
                                    <p className="text-muted-foreground mt-1 text-sm">{feature.text}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                </main>

                <footer className="text-muted-foreground border-t py-8 text-center text-sm">Notion Clone · Laravel + React</footer>
            </div>
        </>
    );
}
