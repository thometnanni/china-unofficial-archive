<script>
	let { data } = $props();
	console.log(data);
</script>

{#if data.layout === 'scrolly'}
	<div class="col-full grid grid-cols-subgrid">
		<div class="sticky h-screen w-screen">
			{#each data.media as media (media.id)}
				<img
					src="{media.url}?imagesize=full"
					class="h-screen w-screen object-cover"
					alt={media.alt}
				/>
			{/each}
		</div>
		<div class="z-10 col-text text-lg">
			{#each data.media as media (media.id)}
				<div class="mt-[90vh] w-125 bg-background/60 p-5 backdrop-blur-lg">
					{#if media.title}
						<h3>{media.title}</h3>
					{/if}

					{#if media.description}
						<p class="text-pretty">{media.description}</p>
					{/if}
				</div>
			{/each}
		</div>
	</div>
{/if}
