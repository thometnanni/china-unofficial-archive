<script>
	import Scrolly from '../components/Scrolly.svelte';
	import Horizontal from '../components/Horizontal.svelte';

	let { data } = $props();
</script>

{#if data.layout === 'scrolly'}
	<Scrolly media={data.media} />
{:else if data.layout === 'horizontal'}
	<Horizontal media={data.media} />
{/if}
