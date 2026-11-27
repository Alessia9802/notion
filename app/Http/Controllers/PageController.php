<?php

namespace App\Http\Controllers;

use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class PageController extends Controller
{
    public function home(Request $request): InertiaResponse
    {
        return Inertia::render('dashboard', [
            'recent' => $request->user()->pages()->active()
                ->latest('updated_at')
                ->limit(8)
                ->get(['id', 'title', 'icon', 'cover', 'updated_at']),
        ]);
    }

    public function show(Request $request, Page $page): InertiaResponse|RedirectResponse
    {
        $this->authorizeOwner($request, $page);

        if ($page->archived_at) {
            return redirect()->route('trash');
        }

        return Inertia::render('pages/show', [
            'page' => $page->only(['id', 'parent_id', 'title', 'icon', 'cover', 'content', 'is_favorite', 'updated_at']),
            'ancestors' => $page->ancestors()->map->only(['id', 'title', 'icon'])->values(),
            'children' => $page->children()->active()->get(['id', 'title', 'icon']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:pages,id'],
        ]);

        $parentId = $data['parent_id'] ?? null;

        if ($parentId) {
            $this->authorizeOwner($request, Page::findOrFail($parentId));
        }

        $page = $request->user()->pages()->create([
            'parent_id' => $parentId,
            'position' => (int) $request->user()->pages()->where('parent_id', $parentId)->max('position') + 1,
        ]);

        return redirect()->route('pages.show', $page);
    }

    public function update(Request $request, Page $page): RedirectResponse|Response
    {
        $this->authorizeOwner($request, $page);

        $data = $request->validate([
            'title' => ['sometimes', 'nullable', 'string', 'max:255'],
            'icon' => ['sometimes', 'nullable', 'string', 'max:32'],
            'cover' => ['sometimes', 'nullable', 'string', 'max:255'],
            'content' => ['sometimes', 'nullable', 'array'],
            'is_favorite' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('title', $data)) {
            $data['title'] = (string) $data['title'];
        }

        $page->update($data);

        // Content autosave is sent with fetch() and doesn't need a page reload.
        if ($request->wantsJson()) {
            return response()->noContent();
        }

        return back();
    }

    public function uploadCover(Request $request, Page $page): RedirectResponse
    {
        $this->authorizeOwner($request, $page);

        $request->validate(['cover' => ['required', 'image', 'max:5120']]);

        $this->deleteStoredCover($page);

        $path = $request->file('cover')->store('covers', 'public');
        $page->update(['cover' => Storage::url($path)]);

        return back();
    }

    public function archive(Request $request, Page $page): RedirectResponse
    {
        $this->authorizeOwner($request, $page);

        Page::whereIn('id', $page->descendantIdsWithSelf())->update(['archived_at' => now()]);

        // If the user was viewing this page (or a child), leave it.
        $from = parse_url((string) $request->headers->get('referer'), PHP_URL_PATH);
        $archivedPaths = $page->descendantIdsWithSelf()->map(fn ($id) => "/pages/{$id}");

        return $archivedPaths->contains($from)
            ? redirect()->route('dashboard')
            : back();
    }

    public function restore(Request $request, Page $page): RedirectResponse
    {
        $this->authorizeOwner($request, $page);

        // Restoring under an archived parent would hide the page, so move it to the root.
        if ($page->parent && $page->parent->archived_at) {
            $page->parent_id = null;
        }

        $page->save();
        Page::whereIn('id', $page->descendantIdsWithSelf())->update(['archived_at' => null]);

        return back();
    }

    public function destroy(Request $request, Page $page): RedirectResponse
    {
        $this->authorizeOwner($request, $page);

        Page::whereIn('id', $page->descendantIdsWithSelf())->get()->each(fn (Page $p) => $this->deleteStoredCover($p));
        $page->delete(); // children are removed by the cascading foreign key

        return back();
    }

    public function trash(Request $request): InertiaResponse
    {
        return Inertia::render('trash', [
            'pages' => $request->user()->pages()->archived()
                ->latest('archived_at')
                ->get(['id', 'title', 'icon', 'parent_id', 'archived_at']),
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        $query = $request->user()->pages()->active();

        if ($q !== '') {
            $query->where(fn ($w) => $w->where('title', 'like', "%{$q}%")->orWhere('content', 'like', "%{$q}%"));
        }

        return response()->json(
            $query->latest('updated_at')->limit(20)->get(['id', 'title', 'icon', 'parent_id']),
        );
    }

    private function authorizeOwner(Request $request, Page $page): void
    {
        abort_unless($page->user_id === $request->user()->id, 404);
    }

    private function deleteStoredCover(Page $page): void
    {
        if ($page->cover && str_starts_with($page->cover, '/storage/covers/')) {
            Storage::disk('public')->delete(substr($page->cover, strlen('/storage/')));
        }
    }
}
