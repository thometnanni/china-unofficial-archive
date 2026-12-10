<script>
	let { data } = $props();

	let url = $derived.by(() => {
		try {
			return new URL(data.url);
		} catch {
			return null;
		}
	});

	// fallbacks when the API has no metadata: domain (without www.) and path
	let domain = $derived(url?.hostname.replace(/^www\./, '') ?? data.url);
	let path = $derived(url ? url.pathname.replace(/\/$/, '') + url.search : '');
</script>

<a
	href={data.url}
	target="_blank"
	rel="noopener"
	class="block border border-story bg-story px-3 py-2 text-sm text-background hover:bg-background hover:text-story"
>
	<section class="flex justify-between gap-5">
		<span>{data.siteName || domain}</span>
		<span>↗</span>
	</section>
	{#if data.title}
		<div class="text-xl font-medium">{data.title}</div>
	{:else if path}
		<!-- rtl puts the ellipsis at the start, so the end of the path stays visible;
		     the ltr bdi keeps the path's own character order (slashes stay in place) -->
		<div dir="rtl" class="truncate text-left text-xl font-medium" title={path}>
			<bdi dir="ltr">{path}</bdi>
		</div>
	{/if}
</a>
