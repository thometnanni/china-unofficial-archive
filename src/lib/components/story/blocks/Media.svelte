<script>
	let { data } = $props();
</script>

<section
	class="col-text bg-accent/10"
	class:col-wide={data.layout === 'wider'}
	class:col-full={data.layout === 'full'}
>
	{#if data.media?.type === 'image'}
		<img src="{data.media.url}?imagesize=inline" alt={data.media.alt} />
	{:else if data.media?.type === 'video'}
		<!-- svelte-ignore a11y_media_has_caption -->
		<video src="{data.media.url}?imagesize=inline"></video>
		<!-- {:else if data.media?.type === 'pdf'} -->
	{:else if data.media}
		<!-- anything else (pdf, …): thumbnail left, title and description right, linking to the file -->
		<a href={data.media.url} target="_blank" rel="noopener" class="flex items-start gap-5 p-3">
			{#if data.media.thumbnail}
				<img
					src={data.media.thumbnail}
					alt=""
					class="w-40 shrink-0 border border-accent/30"
					loading="lazy"
				/>
			{/if}
			<div class="min-w-0">
				{#if data.media.title}
					<div class="text-xl font-medium">{data.media.title}</div>
				{/if}
				{#if data.media.description}
					<p class="mt-1 text-pretty">{data.media.description}</p>
				{/if}
			</div>
		</a>
	{/if}
</section>
