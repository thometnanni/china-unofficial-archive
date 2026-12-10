<script>
	let { data } = $props();
</script>

<a href={data.url} target="_blank" rel="noopener" class="block bg-accent-dark p-2 text-sm">
	{#if data.siteName}
		<section class="flex justify-between gap-5 text-white">
			<span>{data.siteName}</span>
			<span>↗</span>
		</section>
	{/if}
	<div class="text-xl font-medium text-white">{data.title ?? data.url}</div>
</a>
