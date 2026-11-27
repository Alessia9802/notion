import { cn } from '@/lib/utils';
import { Extension, ReactRenderer, type Editor, type Range } from '@tiptap/react';
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from '@tiptap/suggestion';
import { CheckSquare, Code, Heading1, Heading2, Heading3, List, ListOrdered, Minus, Quote, Type, type LucideIcon } from 'lucide-react';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';

interface CommandItem {
    title: string;
    description: string;
    icon: LucideIcon;
    keywords: string[];
    run: (editor: Editor, range: Range) => void;
}

const COMMANDS: CommandItem[] = [
    {
        title: 'Testo',
        description: 'Inizia a scrivere testo semplice.',
        icon: Type,
        keywords: ['text', 'paragrafo', 'p'],
        run: (e, r) => e.chain().focus().deleteRange(r).setParagraph().run(),
    },
    {
        title: 'Titolo 1',
        description: 'Titolo di sezione grande.',
        icon: Heading1,
        keywords: ['h1', 'heading', 'titolo'],
        run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 1 }).run(),
    },
    {
        title: 'Titolo 2',
        description: 'Titolo di sezione medio.',
        icon: Heading2,
        keywords: ['h2', 'heading', 'titolo'],
        run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 2 }).run(),
    },
    {
        title: 'Titolo 3',
        description: 'Titolo di sezione piccolo.',
        icon: Heading3,
        keywords: ['h3', 'heading', 'titolo'],
        run: (e, r) => e.chain().focus().deleteRange(r).setHeading({ level: 3 }).run(),
    },
    {
        title: 'Elenco puntato',
        description: 'Crea un semplice elenco puntato.',
        icon: List,
        keywords: ['bullet', 'ul', 'lista'],
        run: (e, r) => e.chain().focus().deleteRange(r).toggleBulletList().run(),
    },
    {
        title: 'Elenco numerato',
        description: 'Crea un elenco con numerazione.',
        icon: ListOrdered,
        keywords: ['numbered', 'ol', 'lista'],
        run: (e, r) => e.chain().focus().deleteRange(r).toggleOrderedList().run(),
    },
    {
        title: 'Lista di cose da fare',
        description: 'Tieni traccia delle attività con una checklist.',
        icon: CheckSquare,
        keywords: ['todo', 'task', 'checkbox', 'checklist'],
        run: (e, r) => e.chain().focus().deleteRange(r).toggleTaskList().run(),
    },
    {
        title: 'Citazione',
        description: 'Riporta una citazione.',
        icon: Quote,
        keywords: ['quote', 'blockquote'],
        run: (e, r) => e.chain().focus().deleteRange(r).toggleBlockquote().run(),
    },
    {
        title: 'Codice',
        description: 'Inserisci un blocco di codice.',
        icon: Code,
        keywords: ['code', 'snippet'],
        run: (e, r) => e.chain().focus().deleteRange(r).toggleCodeBlock().run(),
    },
    {
        title: 'Divisore',
        description: 'Separa visivamente i blocchi.',
        icon: Minus,
        keywords: ['divider', 'hr', 'linea'],
        run: (e, r) => e.chain().focus().deleteRange(r).setHorizontalRule().run(),
    },
];

function filterCommands(query: string): CommandItem[] {
    const q = query.toLowerCase();
    return COMMANDS.filter((c) => c.title.toLowerCase().includes(q) || c.keywords.some((k) => k.includes(q)));
}

interface CommandListHandle {
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
}

const CommandList = forwardRef<CommandListHandle, SuggestionProps<CommandItem>>(({ items, command }, ref) => {
    const [selected, setSelected] = useState(0);

    useEffect(() => setSelected(0), [items]);

    useImperativeHandle(ref, () => ({
        onKeyDown: ({ event }) => {
            if (event.key === 'ArrowDown') {
                setSelected((i) => (i + 1) % Math.max(items.length, 1));
                return true;
            }
            if (event.key === 'ArrowUp') {
                setSelected((i) => (i - 1 + items.length) % Math.max(items.length, 1));
                return true;
            }
            if (event.key === 'Enter') {
                if (items[selected]) command(items[selected]);
                return true;
            }
            return false;
        },
    }));

    if (items.length === 0) {
        return <div className="bg-popover text-muted-foreground w-72 rounded-lg border p-3 text-sm shadow-lg">Nessun blocco trovato</div>;
    }

    return (
        <div className="bg-popover text-popover-foreground max-h-80 w-72 overflow-y-auto rounded-lg border p-1 shadow-lg">
            <p className="text-muted-foreground px-2 py-1.5 text-xs">Blocchi di base</p>
            {items.map((item, i) => (
                <button
                    key={item.title}
                    type="button"
                    ref={(el) => {
                        if (i === selected) el?.scrollIntoView({ block: 'nearest' });
                    }}
                    onMouseEnter={() => setSelected(i)}
                    onClick={() => command(item)}
                    className={cn('flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left', i === selected && 'bg-accent')}
                >
                    <span className="bg-background flex size-9 shrink-0 items-center justify-center rounded-md border">
                        <item.icon className="size-4" />
                    </span>
                    <span className="min-w-0">
                        <span className="block text-sm">{item.title}</span>
                        <span className="text-muted-foreground block truncate text-xs">{item.description}</span>
                    </span>
                </button>
            ))}
        </div>
    );
});
CommandList.displayName = 'CommandList';

function placePopup(popup: HTMLElement, rect: DOMRect | null | undefined) {
    if (!rect) return;
    const spaceBelow = window.innerHeight - rect.bottom;
    popup.style.left = `${Math.min(rect.left, window.innerWidth - 300)}px`;
    if (spaceBelow < 340) {
        popup.style.top = '';
        popup.style.bottom = `${window.innerHeight - rect.top + 6}px`;
    } else {
        popup.style.bottom = '';
        popup.style.top = `${rect.bottom + 6}px`;
    }
}

export const SlashCommand = Extension.create({
    name: 'slashCommand',

    addProseMirrorPlugins() {
        return [
            Suggestion<CommandItem>({
                editor: this.editor,
                char: '/',
                startOfLine: false,
                items: ({ query }) => filterCommands(query),
                command: ({ editor, range, props }) => props.run(editor, range),
                render: () => {
                    let renderer: ReactRenderer<CommandListHandle, SuggestionProps<CommandItem>> | null = null;
                    let popup: HTMLDivElement | null = null;

                    return {
                        onStart: (props) => {
                            renderer = new ReactRenderer(CommandList, { props, editor: props.editor });
                            popup = document.createElement('div');
                            popup.style.position = 'fixed';
                            popup.style.zIndex = '50';
                            popup.appendChild(renderer.element);
                            document.body.appendChild(popup);
                            placePopup(popup, props.clientRect?.());
                        },
                        onUpdate: (props) => {
                            renderer?.updateProps(props);
                            if (popup) placePopup(popup, props.clientRect?.());
                        },
                        onKeyDown: (props) => {
                            if (props.event.key === 'Escape') {
                                popup?.remove();
                                return true;
                            }
                            return renderer?.ref?.onKeyDown(props) ?? false;
                        },
                        onExit: () => {
                            popup?.remove();
                            renderer?.destroy();
                            popup = null;
                            renderer = null;
                        },
                    };
                },
            }),
        ];
    },
});
