<script>
	let { data } = $props();
</script>

{#if data.media}
	<img
		src={`${data.media.url}?imagesize=story-header`}
		alt={data.media.title || ''}
		class="col-full h-[70vh] max-h-200 w-full bg-center object-cover"
	/>
{/if}
<h1 class="col-main">{data.title}</h1>
