<script>
	import Scrolly from '../components/Scrolly.svelte';

	let { data } = $props();
</script>

{#if data.layout === 'scrolly'}
	<Scrolly media={data.media} />
{/if}
