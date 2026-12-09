<script>
	import { page } from '$app/state';
	import Header from './blocks/Header.svelte';
	import Text from './blocks/Text.svelte';
	import Gallery from './blocks/Gallery.svelte';
	import Gradient from './components/Gradient.svelte';

	let { item } = $derived(page.data);

	const components = {
		header: Header,
		text: Text,
		gallery: Gallery
	};
</script>

<article class="story-grid mb-32">
	<Gradient />
	{#each item.story.blocks as block, i (i)}
		{@const Block = components[block.type]}
		{#if Block}
			<div class="story-block">
				<Block data={block.data} />
			</div>
		{/if}
	{/each}
</article>
