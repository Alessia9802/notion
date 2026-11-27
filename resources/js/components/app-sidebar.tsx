import { NavUser } from '@/components/nav-user';
import { createPage, PageTree, PageTreeItem, PageTreeProvider } from '@/components/page-tree';
import { SearchDialog } from '@/components/search-dialog';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupAction,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { Home, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { sidebarPages, auth } = usePage<SharedData>().props;
    const { url } = usePage();
    const [searchOpen, setSearchOpen] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setSearchOpen((o) => !o);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const favorites = sidebarPages.filter((p) => p.is_favorite);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={route('dashboard')} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => setSearchOpen(true)} tooltip="Cerca">
                            <Search />
                            <span>Cerca</span>
                            <kbd className="text-muted-foreground ml-auto text-xs">⌘K</kbd>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={url === '/dashboard'} tooltip="Home">
                            <Link href={route('dashboard')} prefetch>
                                <Home />
                                <span>Home</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={() => createPage()} tooltip="Nuova pagina">
                            <Plus />
                            <span>Nuova pagina</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="group-data-[collapsible=icon]:hidden">
                <PageTreeProvider pages={sidebarPages}>
                    {favorites.length > 0 && (
                        <SidebarGroup className="py-0">
                            <SidebarGroupLabel>Preferiti</SidebarGroupLabel>
                            <ul className="flex flex-col gap-px">
                                {favorites.map((page) => (
                                    <PageTreeItem key={page.id} page={page} depth={0} />
                                ))}
                            </ul>
                        </SidebarGroup>
                    )}

                    <SidebarGroup className="py-0">
                        <SidebarGroupLabel>Privato</SidebarGroupLabel>
                        <SidebarGroupAction title="Nuova pagina" onClick={() => createPage()}>
                            <Plus />
                        </SidebarGroupAction>
                        <PageTree />
                        {sidebarPages.length === 0 && (
                            <button
                                type="button"
                                onClick={() => createPage()}
                                className="text-muted-foreground hover:bg-sidebar-accent flex h-7 items-center gap-2 rounded-md px-2 text-sm"
                            >
                                <Plus className="size-4" />
                                Aggiungi una pagina
                            </button>
                        )}
                    </SidebarGroup>
                </PageTreeProvider>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild isActive={url === '/trash'} tooltip="Cestino">
                            <Link href={route('trash')}>
                                <Trash2 />
                                <span>Cestino</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
                {auth.user && <NavUser />}
            </SidebarFooter>

            <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
        </Sidebar>
    );
}
