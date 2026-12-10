<script>
	import Card from '../components/Card.svelte';

	let { data } = $props();

	let inline = $derived(data.media?.type === 'image' || data.media?.type === 'video');
</script>

<!-- the tinted background is for inline images/videos; the card brings its own -->
<section
	class={[
		inline && 'bg-accent/10',
		data.layout === 'default' && 'col-text',
		data.layout === 'wider' && 'col-wide',
		data.layout === 'full' && 'col-full'
	]}
>
	{#if data.media?.type === 'image'}
		<img src="{data.media.url}?imagesize=inline" alt={data.media.alt} />
	{:else if data.media?.type === 'video'}
		<!-- svelte-ignore a11y_media_has_caption -->
		<video
			controls
			src={data.media.url}
			poster="{data.media.thumbnail}?imagesize=inline"
			class="w-full"
		></video>
		<!-- {:else if data.media?.type === 'pdf'} -->
	{:else if data.media}
		<Card href={data.media.url} thumbnail={data.media.thumbnail} external>
			{#if data.media.title}
				<h1 class="text-xl font-medium">{data.media.title}</h1>
			{/if}
			{#if data.media.description}
				<p class="text-pretty text-accent group-hover:text-accent-dark">
					{data.media.description}
				</p>
			{/if}
		</Card>
	{/if}
</section>
