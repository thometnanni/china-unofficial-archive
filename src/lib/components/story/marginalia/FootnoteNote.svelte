<script>
	import Nodes from '../markdown/Nodes.svelte';

	let { children, links } = $props();
</script>

<div class="bg-[color-mix(in_srgb,var(--color-accent)_20%,var(--color-background))] p-2 text-sm">
	<Nodes nodes={children} {links} inNote />
</div>
