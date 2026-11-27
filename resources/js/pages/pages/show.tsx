import { BlockEditor } from '@/components/editor/block-editor';
import { EmojiPicker, randomEmoji } from '@/components/emoji-picker';
import { PageCover, randomGradient } from '@/components/page-cover';
import { createPage } from '@/components/page-tree';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import AppLayout from '@/layouts/app-layout';
import { apiFetch, pageTitle } from '@/lib/api';
import { cn } from '@/lib/utils';
import { type BreadcrumbItem, type PageData, type PageLink } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { type Editor, type JSONContent } from '@tiptap/react';
import { FileText, ImageIcon, MoreHorizontal, Plus, Smile, Star, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface Props {
    page: PageData;
    ancestors: PageLink[];
    children: PageLink[];
}

export default function ShowPage(props: Props) {
    // Remount per page so editor and local state never leak between pages.
    return <PageView key={props.page.id} {...props} />;
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

function PageView({ page, ancestors, children }: Props) {
    const [title, setTitle] = useState(page.title);
    const [icon, setIcon] = useState(page.icon);
    const [cover, setCover] = useState(page.cover);
    const [saveState, setSaveState] = useState<SaveState>('idle');
    const editorRef = useRef<Editor | null>(null);
    const titleRef = useRef<HTMLTextAreaElement>(null);

    // The cover upload round-trips through the server, so follow the prop.
    useEffect(() => setCover(page.cover), [page.cover]);

    const patchMeta = useCallback(
        (data: Partial<Pick<PageData, 'title' | 'icon' | 'cover' | 'is_favorite'>>) => {
            router.patch(route('pages.update', page.id), data, {
                preserveScroll: true,
                preserveState: true,
                async: true,
                only: ['sidebarPages', 'page'],
            });
        },
        [page.id],
    );

    // Debounced title save.
    const titleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const onTitleChange = (value: string) => {
        setTitle(value);
        clearTimeout(titleTimer.current);
        titleTimer.current = setTimeout(() => patchMeta({ title: value }), 400);
    };

    // Debounced content autosave; pending changes are flushed when leaving the page.
    const pendingContent = useRef<JSONContent | null>(null);
    const contentTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const flushContent = useCallback(() => {
        clearTimeout(contentTimer.current);
        const content = pendingContent.current;
        if (!content) return;
        pendingContent.current = null;
        setSaveState('saving');
        apiFetch(route('pages.update', page.id), { method: 'PATCH', body: JSON.stringify({ content }), keepalive: true })
            .then(() => setSaveState(pendingContent.current ? 'saving' : 'saved'))
            .catch(() => setSaveState('error'));
    }, [page.id]);

    const onContentChange = useCallback(
        (content: JSONContent) => {
            pendingContent.current = content;
            setSaveState('saving');
            clearTimeout(contentTimer.current);
            contentTimer.current = setTimeout(flushContent, 700);
        },
        [flushContent],
    );

    useEffect(() => {
        const beforeUnload = () => flushContent();
        window.addEventListener('beforeunload', beforeUnload);
        return () => {
            window.removeEventListener('beforeunload', beforeUnload);
            flushContent();
            clearTimeout(titleTimer.current);
        };
    }, [flushContent]);

    // Focus the title on brand-new, empty pages.
    useEffect(() => {
        if (page.title === '' && !page.content) titleRef.current?.focus();
    }, [page.title, page.content]);

    // Grow the title textarea with its content.
    useEffect(() => {
        const el = titleRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${el.scrollHeight}px`;
    }, [title]);

    const updateIcon = (value: string | null) => {
        setIcon(value);
        patchMeta({ icon: value });
    };
    const updateCover = (value: string | null) => {
        setCover(value);
        patchMeta({ cover: value });
    };

    const breadcrumbs: BreadcrumbItem[] = [
        ...ancestors.map((a) => ({ title: `${a.icon ?? ''} ${pageTitle(a.title)}`.trim(), href: route('pages.show', a.id) })),
        { title: `${icon ?? ''} ${pageTitle(title)}`.trim(), href: route('pages.show', page.id) },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={pageTitle(title)} />

            <div className="relative flex-1 pb-32">
                <div className="absolute top-3 right-4 z-10 flex items-center gap-1">
                    <span className="text-muted-foreground mr-2 text-xs">
                        {saveState === 'saving' && 'Salvataggio…'}
                        {saveState === 'saved' && 'Salvato'}
                        {saveState === 'error' && <span className="text-red-600">Errore nel salvataggio</span>}
                    </span>
                    <button
                        type="button"
                        onClick={() => patchMeta({ is_favorite: !page.is_favorite })}
                        className="hover:bg-accent rounded-md p-1.5"
                        aria-label={page.is_favorite ? 'Rimuovi dai preferiti' : 'Aggiungi ai preferiti'}
                    >
                        <Star className={cn('size-4', page.is_favorite && 'fill-yellow-400 text-yellow-400')} />
                    </button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button type="button" className="hover:bg-accent rounded-md p-1.5" aria-label="Altre azioni">
                                <MoreHorizontal className="size-4" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem
                                className="text-red-600 focus:text-red-600 dark:text-red-400 [&_svg]:text-current"
                                onSelect={() => router.post(route('pages.archive', page.id))}
                            >
                                <Trash2 />
                                Sposta nel cestino
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {cover ? <PageCover pageId={page.id} cover={cover} onChange={updateCover} /> : <div className="h-20" />}

                <div className="mx-auto w-full max-w-3xl px-6 md:px-12">
                    <div className="group/header">
                        {icon && (
                            <EmojiPicker onSelect={updateIcon} onRemove={() => updateIcon(null)}>
                                <button
                                    type="button"
                                    className={cn('hover:bg-accent relative rounded-lg p-1 text-7xl leading-none', cover && '-mt-12')}
                                    aria-label="Cambia icona"
                                >
                                    {icon}
                                </button>
                            </EmojiPicker>
                        )}

                        <div className="text-muted-foreground flex h-9 items-center gap-1 pt-2 text-sm opacity-0 transition-opacity group-hover/header:opacity-100 focus-within:opacity-100">
                            {!icon && (
                                <button
                                    type="button"
                                    onClick={() => updateIcon(randomEmoji())}
                                    className="hover:bg-accent flex items-center gap-1.5 rounded-md px-2 py-1"
                                >
                                    <Smile className="size-4" />
                                    Aggiungi icona
                                </button>
                            )}
                            {!cover && (
                                <button
                                    type="button"
                                    onClick={() => updateCover(randomGradient())}
                                    className="hover:bg-accent flex items-center gap-1.5 rounded-md px-2 py-1"
                                >
                                    <ImageIcon className="size-4" />
                                    Aggiungi copertina
                                </button>
                            )}
                        </div>

                        <textarea
                            ref={titleRef}
                            value={title}
                            onChange={(e) => onTitleChange(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    const editor = editorRef.current;
                                    editor?.commands.focus('start');
                                    editor?.view.focus(); // TipTap defers focus to the next frame; focus right away too.
                                }
                            }}
                            rows={1}
                            placeholder="Senza titolo"
                            className="placeholder:text-muted-foreground/50 w-full resize-none overflow-hidden bg-transparent text-4xl font-bold tracking-tight outline-none md:text-5xl"
                        />
                    </div>

                    <div className="mt-4">
                        <BlockEditor
                            content={page.content as JSONContent | null}
                            onChange={onContentChange}
                            onReady={(editor) => (editorRef.current = editor)}
                        />
                    </div>

                    <div className="mt-10 border-t pt-4">
                        <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">Sottopagine</p>
                        <ul className="flex flex-col">
                            {children.map((child) => (
                                <li key={child.id}>
                                    <Link
                                        href={route('pages.show', child.id)}
                                        className="hover:bg-accent flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
                                    >
                                        {child.icon ? <span>{child.icon}</span> : <FileText className="text-muted-foreground size-4" />}
                                        <span className="border-muted-foreground/30 truncate border-b">{pageTitle(child.title)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <button
                            type="button"
                            onClick={() => createPage(page.id)}
                            className="text-muted-foreground hover:bg-accent mt-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm"
                        >
                            <Plus className="size-4" />
                            Aggiungi una sottopagina
                        </button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
