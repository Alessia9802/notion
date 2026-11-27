function xsrfToken(): string {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : '';
}

/** JSON request to the Laravel backend that carries the session's CSRF token. */
export async function apiFetch(url: string, init: RequestInit = {}): Promise<Response> {
    const response = await fetch(url, {
        credentials: 'same-origin',
        ...init,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-XSRF-TOKEN': xsrfToken(),
            ...init.headers,
        },
    });

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    return response;
}

export function pageTitle(title: string | null | undefined): string {
    return title && title.trim() !== '' ? title : 'Senza titolo';
}
