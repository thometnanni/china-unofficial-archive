<script>
	import Item from '../components/Item.svelte';

	let { data } = $props();
</script>

<!-- only the list layout exists so far; other layouts render nothing -->
{#if data.layout === 'list' && data.items?.length}
	<!-- two cards per row across the wide span (one per row below md) -->
	<ul class="col-wide grid gap-x-15 gap-y-10 md:grid-cols-2">
		{#each data.items as item (item.id)}
			<li class="min-w-0">
				<Item data={item} />
			</li>
		{/each}
	</ul>
{/if}
