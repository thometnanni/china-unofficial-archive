<script>
	import { localizeHref } from '#lib/paraglide/runtime.js';
	import Nodes from './Nodes.svelte';

	/** inNote: rendering inside the marginalia, so no anchors */
	let { nodes = [], links = {}, inNote = false } = $props();

	function href(url) {
		if (links[url]?.kind === 'item' || /^\d+$/.test(url)) return localizeHref(`/archive/${url}`);
		return url;
	}

	const external = (url) => /^https?:\/\//.test(url);
</script>

<!-- allowlist: any node type not handled here renders nothing -->
{#each nodes as node, i (i)}
	{#if node.type === 'text'}
		{node.value}
	{:else if node.type === 'paragraph'}
		<p><Nodes nodes={node.children} {links} {inNote} /></p>
	{:else if node.type === 'emphasis'}
		<em><Nodes nodes={node.children} {links} {inNote} /></em>
	{:else if node.type === 'strong'}
		<strong><Nodes nodes={node.children} {links} {inNote} /></strong>
	{:else if node.type === 'link'}
		<a
			href={href(node.url)}
			target={external(node.url) ? '_blank' : undefined}
			rel={external(node.url) ? 'noopener' : undefined}
			data-anchor={inNote ? undefined : node.anchor}
			><Nodes nodes={node.children} {links} {inNote} /></a
		>
	{:else if node.type === 'inlineFootnote' && node.anchor && !inNote}
		<span class="story-anchor" data-anchor={node.anchor}></span>
	{/if}
{/each}
