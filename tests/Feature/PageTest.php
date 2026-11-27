<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PageTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_root_and_child_pages()
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post('/pages')->assertRedirect();
        $root = $user->pages()->firstOrFail();

        $this->actingAs($user)->post('/pages', ['parent_id' => $root->id])->assertRedirect();
        $this->assertSame($root->id, $user->pages()->latest('id')->first()->parent_id);
    }

    public function test_user_can_view_and_update_own_page()
    {
        $page = Page::factory()->create();

        $this->actingAs($page->user)->get("/pages/{$page->id}")->assertOk();

        $content = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Ciao']]]]];
        $this->actingAs($page->user)
            ->patchJson("/pages/{$page->id}", ['title' => 'Nuovo', 'icon' => '🚀', 'content' => $content, 'is_favorite' => true])
            ->assertNoContent();

        $page->refresh();
        $this->assertSame('Nuovo', $page->title);
        $this->assertSame('🚀', $page->icon);
        $this->assertSame($content, $page->content);
        $this->assertTrue($page->is_favorite);
    }

    public function test_user_cannot_access_someone_elses_page()
    {
        $page = Page::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($other)->get("/pages/{$page->id}")->assertNotFound();
        $this->actingAs($other)->patch("/pages/{$page->id}", ['title' => 'x'])->assertNotFound();
        $this->actingAs($other)->delete("/pages/{$page->id}")->assertNotFound();
        $this->actingAs($other)->post('/pages', ['parent_id' => $page->id])->assertNotFound();
    }

    public function test_archive_and_restore_cascade_to_children()
    {
        $parent = Page::factory()->create();
        $child = Page::factory()->for($parent->user)->create(['parent_id' => $parent->id]);
        $grandchild = Page::factory()->for($parent->user)->create(['parent_id' => $child->id]);

        $this->actingAs($parent->user)->post("/pages/{$parent->id}/archive");
        $this->assertNotNull($grandchild->fresh()->archived_at);

        $this->actingAs($parent->user)->get('/trash')->assertOk();

        $this->actingAs($parent->user)->post("/pages/{$parent->id}/restore");
        $this->assertNull($grandchild->fresh()->archived_at);
    }

    public function test_restoring_a_child_of_an_archived_page_moves_it_to_root()
    {
        $parent = Page::factory()->create(['archived_at' => now()]);
        $child = Page::factory()->for($parent->user)->create(['parent_id' => $parent->id, 'archived_at' => now()]);

        $this->actingAs($parent->user)->post("/pages/{$child->id}/restore");

        $child->refresh();
        $this->assertNull($child->archived_at);
        $this->assertNull($child->parent_id);
    }

    public function test_destroy_removes_page_and_descendants()
    {
        $parent = Page::factory()->create();
        $child = Page::factory()->for($parent->user)->create(['parent_id' => $parent->id]);

        $this->actingAs($parent->user)->delete("/pages/{$parent->id}");

        $this->assertModelMissing($parent);
        $this->assertModelMissing($child);
    }

    public function test_search_finds_pages_by_title_and_content_for_owner_only()
    {
        $user = User::factory()->create();
        Page::factory()->for($user)->create(['title' => 'Ricette di casa']);
        Page::factory()->for($user)->create(['title' => 'Altro', 'content' => ['type' => 'doc', 'text' => 'ricette segrete']]);
        Page::factory()->create(['title' => 'Ricette di qualcun altro']);

        $this->actingAs($user)->getJson('/pages/search?q=ricette')->assertOk()->assertJsonCount(2);
    }

    public function test_cover_upload_stores_image()
    {
        Storage::fake('public');
        $page = Page::factory()->create();

        $this->actingAs($page->user)->post("/pages/{$page->id}/cover", ['cover' => UploadedFile::fake()->image('cover.jpg')]);

        $this->assertStringStartsWith('/storage/covers/', $page->fresh()->cover);
    }
}
