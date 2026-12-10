<script>
	import DitherDither from './DitherDither.svelte';
	let { href, thumbnail, external = false, type, children } = $props();
</script>

<a
	{href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener' : undefined}
	class="story-card group flex w-full max-w-full"
	data-type={type}
>
	{#if thumbnail}
		<div class="flex min-w-0 shrink justify-center overflow-hidden">
			<DitherDither height="240" cross-origin src={thumbnail} alt="" />
		</div>
	{/if}
	<div
		class={[
			'relative flex min-h-60 min-w-[40%] shrink-0 grow basis-[40%] flex-col border border-story bg-story px-3 py-2 text-sm text-background group-hover:bg-background group-hover:text-story',
			thumbnail && 'mt-5 -ml-10'
		]}
	>
		{@render children()}
	</div>
</a>
