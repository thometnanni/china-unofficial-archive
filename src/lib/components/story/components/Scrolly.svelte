<script>
	let { media } = $props();

	/** index of the media whose text block last entered the trigger band */
	let active = $state(0);
	let steps = $state([]);

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) active = Number(entry.target.dataset.index);
				}
			},
			{ rootMargin: '-20% 0px -20% 0px' }
		);
		steps.forEach((el) => el && observer.observe(el));
		return () => observer.disconnect();
	});
</script>

<div class="relative col-full grid grid-cols-subgrid">
	<!-- self-start: the sticky layer must not stretch to the text's height -->
	<div class="sticky top-0 col-full row-start-1 h-screen self-start overflow-hidden bg-black">
		{#each media as item, i (item.id)}
			<img
				src="{item.url}?imagesize=full"
				class="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none {i ===
				active
					? 'opacity-100'
					: 'opacity-0'}"
				alt={item.alt}
			/>
		{/each}
	</div>
	<div class="z-10 col-text row-start-1 flex flex-col gap-[95vh] py-[95vh] text-lg">
		{#each media as item, i (item.id)}
			<div
				bind:this={steps[i]}
				data-index={i}
				class="w-125 max-w-full bg-story/50 p-5 text-white backdrop-blur-lg"
			>
				{#if item.title}
					<h3>{item.title}</h3>
				{/if}

				{#if item.description}
					<p class="text-pretty">{item.description}</p>
				{/if}
			</div>
		{/each}
	</div>
</div>
