<script>
	import { onMount } from 'svelte';

	let attrs = $props();

	onMount(async () => {
		await import('@krisenstab/dither-dither');
	});
</script>

<dither-dither dark="#433574" {...attrs}></dither-dither>
