<script>
	import DitherDither from './DitherDither.svelte';

	/** height of the gradient in px */
	const HEIGHT = 240;

	let wrapper = $state();
	let width = $state(0);
	// fades from the story colour (DitherDither's dark) into the page background
</script>

<!--
	/gradient-ramp.png is a 1×240 grey ramp (same height as HEIGHT, so rows map 1:1):
	linear black → white. dither-dither stretches it to the full width
	and dithers it in the theme colours
-->
<div
	bind:this={wrapper}
	bind:clientWidth={width}
	aria-hidden="true"
	class="absolute w-full overflow-hidden leading-none"
	style:height="{HEIGHT}px"
>
	{#if width}
		<!-- threshold-map unset: dither-dither's own blue noise instead of DitherDither's contrast map -->
		<DitherDither
			src="/gradient-ramp.png"
			threshold-map={undefined}
			{width}
			height={HEIGHT}
			light="transparent"
			immediate
		/>
	{/if}
</div>
