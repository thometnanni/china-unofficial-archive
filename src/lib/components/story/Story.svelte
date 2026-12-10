<script>
	import { page } from '$app/state';
	import Header from './blocks/Header.svelte';
	import Text from './blocks/Text.svelte';
	import Gallery from './blocks/Gallery.svelte';
	import Gradient from './components/Gradient.svelte';
	import Quote from './blocks/Quote.svelte';
	import Media from './blocks/Media.svelte';
	import LinkedResources from './blocks/LinkedResources.svelte';

	let item = $derived(page.data.item);
	let type = $derived(item.objectType?.[0].id);

	const components = {
		header: Header,
		text: Text,
		gallery: Gallery,
		quote: Quote,
		media: Media,
		linked_resources: LinkedResources
	};
</script>

<article class="story-grid mb-32" data-type={type}>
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
