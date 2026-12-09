<script>
	import { page } from '$app/state';
	import Creator from '../components/Creator.svelte';
	let { data } = $props();
	let item = $derived(page.data.item);
</script>

{#if data.media}
	<img
		src="{data.media.url}?imagesize=header"
		alt={data.media.title || ''}
		class="col-full -mb-30 h-[70vh] max-h-200 w-full bg-center object-cover"
	/>
{:else}
	<div class="col-full h-64"></div>
{/if}
<header class="story-subgrid col-header grid grid-cols-subgrid bg-background pt-10">
	<section class="col-main text-balance">
		<section class="flex gap-5 text-accent-dark">
			<span>{item.published}</span>
			<span>{item.objectType?.[0].title}</span>
		</section>
		<h1 class="text-8xl font-medium text-story">
			{data.title}
		</h1>
		{#if item.creator}
			<div class="mt-5 flex gap-5">
				{#each item.creator as creator (creator.id)}
					<Creator {creator} />
				{/each}
			</div>
		{/if}
	</section>
</header>
