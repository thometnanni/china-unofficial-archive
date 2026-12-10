<script>
	import { onMount, tick } from 'svelte';

	let attrs = $props();
	let el = $state();
	let ready = $state(false);
	let dark = $state('#433574');
	let light = $state();

	// theme colours as they resolve where the element sits (follows any [data-type] above it)
	const read = (name) => getComputedStyle(el).getPropertyValue(name).trim() || undefined;

	onMount(async () => {
		await import('@krisenstab/dither-dither');
		await customElements.whenDefined('dither-dither');
		// Only create the element once it's defined: Safari (prod build, cold load) leaves
		// elements created before the definition un-upgraded, and customElements.upgrade()
		// can't recover them. Media loads async, so dark/light land before the first draw.
		ready = true;
		await tick();
		dark = read('--color-story') ?? dark;
		light = read('--color-accent');
	});
</script>

{#if ready}
	<!-- attrs last: a parent can still pass dark/light explicitly -->
	<dither-dither threshold-map="/threshold-contrast.png" bind:this={el} {dark} {light} {...attrs}
	></dither-dither>
{/if}
