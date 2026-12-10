<script>
	import { getLocale } from '#lib/paraglide/runtime.js';
	import DitherDither from './DitherDither.svelte';
	let { data } = $props();
	let type = $derived(data.objectType?.[0].id);
	// "A, B, and C" / "A、B和C" / "A、B及C"
	let creators = $derived(
		new Intl.ListFormat(getLocale(), { type: 'conjunction' }).format(
			(data.creator ?? []).map((c) => c.title)
		)
	);
</script>

<!--
	Flex row, never wider than its parent (the marginalia):
	- the image keeps its natural width but may shrink; its wrapper crops it (centered)
	- the text takes at least 40%, grows into any space the image leaves, and is pulled
	  20px left/down with negative margins so the overlap is part of the layout (≥ 20px)
-->
<a href={data.id} class="story-card group flex w-full max-w-full" data-type={type}>
	{#if data.thumbnail}
		<div class="flex min-w-0 shrink justify-center overflow-hidden">
			<DitherDither height="240" cross-origin src="{data.thumbnail}?imagesize=mini" alt="" />
		</div>
	{/if}
	<div
		class={[
			'relative flex min-h-60 min-w-[40%] shrink-0 grow basis-[40%] flex-col border border-story bg-story px-3 py-2 text-sm text-background group-hover:bg-background group-hover:text-story',
			data.thumbnail && 'mt-5 -ml-10'
		]}
	>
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
	</div>
</a>
