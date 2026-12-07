<script>
	import { page } from '$app/state';
	import Header from './blocks/Header.svelte';
	import Gradient from './components/Gradient.svelte';

	let { item } = $derived(page.data);

	const components = {
		header: Header
	};
</script>

<article class="mb-32">
	<Gradient />
	{#each item.story.blocks as block, i (i)}
		{@const Block = components[block.type]}
		{#if Block}
			<Block data={block.data} />
		{/if}
	{/each}
</article>
