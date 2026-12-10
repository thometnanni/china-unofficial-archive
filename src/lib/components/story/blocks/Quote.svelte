<script>
	let { data } = $props();
</script>

<section
	class="col-wide grid grid-cols-subgrid border-l-2 border-accent bg-accent/10 py-10 text-xl"
	class:!text-2xl={data.layout === 'large'}
>
	<!-- pre-line: \n in the text become line breaks, other whitespace still collapses -->
	<p class="col-text whitespace-pre-line">{data.text}</p>
</section>
