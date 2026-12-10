<script>
	import { onMount } from 'svelte';

	let attrs = $props();
	let el = $state();
	let dark = $state('#433574');
	let light = $state();

	// theme colours as they resolve where the element sits (follows any [data-type] above it)
	const read = (name) => getComputedStyle(el).getPropertyValue(name).trim() || undefined;

	onMount(async () => {
		dark = read('--color-story') ?? dark;
		light = read('--color-accent');
		await import('@krisenstab/dither-dither');
	});
</script>

<!-- attrs last: a parent can still pass dark/light explicitly -->
<dither-dither threshold-map="/threshold-contrast.png" bind:this={el} {dark} {light} {...attrs}
></dither-dither>
