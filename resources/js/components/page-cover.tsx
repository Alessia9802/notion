import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { router } from '@inertiajs/react';
import { Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';

export const GRADIENTS: Record<string, string> = {
    'gradient:sunset': 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    'gradient:ocean': 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
    'gradient:forest': 'linear-gradient(135deg, #a8e063 0%, #56ab2f 100%)',
    'gradient:lavender': 'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)',
    'gradient:peach': 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    'gradient:night': 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    'gradient:rose': 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
    'gradient:sand': 'linear-gradient(135deg, #e6dada 0%, #274046 100%)',
};

export function randomGradient(): string {
    const keys = Object.keys(GRADIENTS);
    return keys[Math.floor(Math.random() * keys.length)];
}

export function coverStyle(cover: string): React.CSSProperties {
    return GRADIENTS[cover]
        ? { backgroundImage: GRADIENTS[cover] }
        : { backgroundImage: `url(${cover})`, backgroundSize: 'cover', backgroundPosition: 'center' };
}

export function PageCover({ pageId, cover, onChange }: { pageId: number; cover: string; onChange: (cover: string | null) => void }) {
    const fileInput = useRef<HTMLInputElement>(null);

    return (
        <div className="group/cover relative h-[30vh] max-h-72 min-h-40 w-full" style={coverStyle(cover)}>
            <div className="absolute right-4 bottom-3 opacity-0 transition-opacity group-hover/cover:opacity-100 has-[[data-state=open]]:opacity-100">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button
                            type="button"
                            className="rounded-md bg-white/85 px-3 py-1 text-xs font-medium text-neutral-700 shadow-sm hover:bg-white"
                        >
                            Cambia copertina
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-72 p-2">
                        <p className="text-muted-foreground px-1 pb-2 text-xs">Sfumature</p>
                        <div className="grid grid-cols-4 gap-2 pb-2">
                            {Object.entries(GRADIENTS).map(([key, value]) => (
                                <button
                                    key={key}
                                    type="button"
                                    aria-label={key.replace('gradient:', '')}
                                    className="ring-ring h-10 rounded-md hover:ring-2"
                                    style={{ backgroundImage: value }}
                                    onClick={() => onChange(key)}
                                />
                            ))}
                        </div>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                            <Upload />
                            Carica un'immagine
                        </DropdownMenuItem>
                        <DropdownMenuItem onSelect={() => onChange(null)}>
                            <Trash2 />
                            Rimuovi copertina
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            router.post(route('pages.cover', pageId), { cover: file }, { forceFormData: true, preserveScroll: true });
                        }
                        e.target.value = '';
                    }}
                />
            </div>
        </div>
    );
}
