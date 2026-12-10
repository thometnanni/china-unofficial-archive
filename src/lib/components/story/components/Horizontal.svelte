<script>
	import Gallery from '#lib/components/Gallery.svelte';

	let { media } = $props();
</script>

<div class="col-full">
	<Gallery>
		{#each media as item (item.id)}
			<!-- w-min: the figure (and its caption) takes the image's width
			     self-start: align image tops, regardless of caption length -->
			<figure class="w-min self-start">
				<img
					src="{item.url}?imagesize=full"
					alt={item.alt}
					class="block h-[60vh] max-w-none"
					loading="lazy"
				/>
				{#if item.title || item.description}
					<figcaption class="mt-2 text-pretty">
						{#if item.title}
							<span class="font-bold">{item.title}</span>
						{/if}
						{#if item.description}
							<span>{item.description}</span>
						{/if}
					</figcaption>
				{/if}
			</figure>
		{/each}
	</Gallery>
</div>
