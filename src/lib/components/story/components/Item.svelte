<script>
	import { getLocale } from '#lib/paraglide/runtime.js';
	import Card from './Card.svelte';

	let { data } = $props();
	let type = $derived(data.objectType?.[0].id);
	// "A, B, and C" / "A、B和C" / "A、B及C"
	let creators = $derived(
		new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(
			(data.creator ?? []).map((c) => c.title)
		)
	);
</script>

<Card href={data.id} thumbnail={data.thumbnail && `${data.thumbnail}?imagesize=mini`} {type}>
	<section class="flex gap-5 text-accent group-hover:text-accent-dark">
		<span>{data.published}</span>
		<span>{data.objectType?.[0].title}</span>
	</section>
	<h1 class="text-xl font-medium">
		{data.title}
	</h1>
	{#if data.creator?.length}
		<div class="mt-auto pt-5 text-balance text-accent group-hover:text-accent-dark">
			{creators}
		</div>
	{/if}
</Card>
