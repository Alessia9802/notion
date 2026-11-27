import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface SharedData {
    name: string;
    quote: { message: string; author: string };
    auth: Auth;
    sidebarPages: SidebarPage[];
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    email_verified_at: string | null;
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface SidebarPage {
    id: number;
    parent_id: number | null;
    title: string;
    icon: string | null;
    is_favorite: boolean;
}

export interface PageData {
    id: number;
    parent_id: number | null;
    title: string;
    icon: string | null;
    cover: string | null;
    content: Record<string, unknown> | null;
    is_favorite: boolean;
    updated_at: string;
}

export interface PageLink {
    id: number;
    title: string;
    icon: string | null;
}
