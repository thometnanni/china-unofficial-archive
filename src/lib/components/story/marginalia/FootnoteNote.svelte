<script>
	import Nodes from '../markdown/Nodes.svelte';

	let { children, links } = $props();
</script>

<div class="bg-accent/20 p-2 text-sm">
	<Nodes nodes={children} {links} inNote />
</div>
