<script>
	let { data } = $props();
</script>

<a href={data.url} target="_blank" rel="noopener" class="block text-sm">
	{#if data.siteName}
		<div class="text-accent-dark">{data.siteName}</div>
	{/if}
	<div class="font-medium">{data.title ?? data.url}</div>
</a>
