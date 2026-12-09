<script>
	import DitherDither from './DitherDither.svelte';
	let { creator } = $props();
</script>

<a href={creator.id} class="story-card flex">
	{#if creator.thumbnail}
		<DitherDither height="100" cross-origin src="{creator.thumbnail}?imagesize=mini" alt="" />
	{/if}
	<div class="h-25 min-w-48 bg-story px-3 py-2 text-lg text-background">{creator.title}</div>
</a>
