import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';

const EMOJI_GROUPS: Record<string, string[]> = {
    Frequenti: ['📄', '📝', '📌', '📚', '💡', '🚀', '✅', '⭐', '🔥', '🎯', '📅', '🗂️'],
    Oggetti: [
        '💻',
        '📱',
        '🖥️',
        '⌨️',
        '📷',
        '🎧',
        '📦',
        '🔑',
        '🔧',
        '🧰',
        '🧪',
        '📎',
        '✏️',
        '🖊️',
        '📒',
        '📓',
        '📔',
        '📕',
        '📗',
        '📘',
        '📙',
        '🗒️',
        '🗓️',
        '📈',
    ],
    Natura: ['🌱', '🌿', '🍀', '🌸', '🌻', '🌙', '☀️', '🌈', '⚡', '❄️', '🌊', '🌍', '🐶', '🐱', '🦊', '🐼', '🐝', '🦋'],
    Cibo: ['🍎', '🍋', '🍓', '🥑', '🍕', '🍝', '🍣', '🍰', '☕', '🍵', '🍷', '🥐'],
    Attività: ['⚽', '🏀', '🎾', '🎮', '🎨', '🎬', '🎵', '🎸', '🏆', '🧘', '🏃', '✈️', '🏠', '🏖️', '🗺️', '🧳'],
    Simboli: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '✨', '💬', '❓', '❗', '🔔', '🔒', '♻️', '🏷️', '💰'],
};

const ALL_EMOJI = Object.values(EMOJI_GROUPS).flat();

export function randomEmoji(): string {
    return ALL_EMOJI[Math.floor(Math.random() * ALL_EMOJI.length)];
}

export function EmojiPicker({
    children,
    onSelect,
    onRemove,
}: {
    children: React.ReactNode;
    onSelect: (emoji: string) => void;
    onRemove?: () => void;
}) {
    const [open, setOpen] = useState(false);

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-80 p-2">
                <div className="mb-2 flex items-center justify-between px-1">
                    <span className="text-sm font-medium">Emoji</span>
                    <div className="flex gap-1">
                        <button
                            type="button"
                            className="hover:bg-accent rounded px-2 py-1 text-xs"
                            onClick={() => {
                                onSelect(randomEmoji());
                                setOpen(false);
                            }}
                        >
                            Casuale
                        </button>
                        {onRemove && (
                            <button
                                type="button"
                                className="hover:bg-accent rounded px-2 py-1 text-xs"
                                onClick={() => {
                                    onRemove();
                                    setOpen(false);
                                }}
                            >
                                Rimuovi
                            </button>
                        )}
                    </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                    {Object.entries(EMOJI_GROUPS).map(([group, emojis]) => (
                        <div key={group} className="mb-2">
                            <p className="text-muted-foreground px-1 py-1 text-xs">{group}</p>
                            <div className="grid grid-cols-8 gap-0.5">
                                {emojis.map((emoji) => (
                                    <button
                                        key={emoji}
                                        type="button"
                                        className="hover:bg-accent flex size-8 items-center justify-center rounded text-xl"
                                        onClick={() => {
                                            onSelect(emoji);
                                            setOpen(false);
                                        }}
                                    >
                                        {emoji}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
