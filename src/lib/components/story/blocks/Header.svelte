<script>
	let { data } = $props();

	console.log(data);
</script>

{#if data.media}
	<img
		src={`${data.media.url}?imagesize=story-header`}
		alt={data.media.title || ''}
		class="h-[70vh] max-h-200 w-full bg-center object-cover"
	/>
{/if}
<h1>{data.title}</h1>
