<script>
	import Scrolly from '../components/Scrolly.svelte';
	import Horizontal from '../components/Horizontal.svelte';
	import Justified from '../components/Justified.svelte';

	let { data } = $props();
</script>

{#if data.layout === 'justified'}
	<Justified media={data.media} />
{:else if data.layout === 'scrolly'}
	<Scrolly media={data.media} />
{:else if data.layout === 'horizontal'}
	<Horizontal media={data.media} />
{/if}
