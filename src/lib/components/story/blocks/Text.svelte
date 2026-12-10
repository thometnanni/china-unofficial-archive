<script>
	import { parse } from '../markdown/parse.js';
	import Nodes from '../markdown/Nodes.svelte';
	import ExternalNote from '../marginalia/ExternalNote.svelte';
	import FootnoteNote from '../marginalia/FootnoteNote.svelte';
	import Item from '../components/Item.svelte';

	let { data } = $props();

	let { tree, notes } = $derived(parse(data.text, data.links));

	const uid = $props.id();

	/**
	 * data-type for a note's card and the end of its connector:
	 * archive items use their object type, external links the base type colour
	 * (any data-type without its own rule), footnotes stay in the story colour
	 */
	const noteType = (note) => {
		if (note.kind === 'item') return note.data?.objectType?.[0]?.id ?? 'item';
		if (note.kind === 'external') return 'external';
	};

	/** vertical space between stacked marginalia items */
	const GAP = 16;
	/** radius of the circle at the start of each connector */
	const MARKER_RADIUS = 3;
	/** connector gradient width relative to the text–marginalia gap, centred on the gap */
	const GRADIENT_SCALE = 2;

	let root = $state();
	let textEl = $state();
	let aside = $state();

	let measured = $state(false);
	let tops = $state({});
	let paths = $state([]);
	let stackHeight = $state(0);

	const lastRect = (el) => {
		const rects = el.getClientRects();
		return rects[rects.length - 1];
	};

	function layout() {
		if (!root || !textEl || !aside) return;
		if (getComputedStyle(aside).display === 'none') {
			paths = [];
			return;
		}

		const origin = root.getBoundingClientRect();
		const text = textEl.getBoundingClientRect();
		const margin = aside.getBoundingClientRect();
		const asideTop = margin.top - origin.top;
		const limit = text.bottom - origin.top;

		const items = notes
			.map((note) => {
				const key = CSS.escape(note.key);
				const anchor = textEl.querySelector(`[data-anchor="${key}"]`);
				const el = aside.querySelector(`[data-note="${key}"]`);
				if (!anchor || !el) return null;
				const r = lastRect(anchor);
				return {
					key: note.key,
					type: noteType(note),
					anchorX: r.right - origin.left,
					anchorY: r.top - origin.top + 5,
					top: r.top - origin.top,
					height: el.offsetHeight
				};
			})
			.filter(Boolean);

		// push down: align with the anchor, stack on collision
		let prevBottom = -Infinity;
		for (const item of items) {
			item.top = Math.max(item.top, prevBottom + GAP);
			prevBottom = item.top + item.height;
		}

		// pull up: keep the stack above the end of the text
		let nextTop = limit + GAP;
		for (const item of items.toReversed()) {
			item.top = Math.min(item.top, nextTop - GAP - item.height);
			nextTop = item.top;
		}

		// stack taller than the text: start at 0 and let the block grow
		prevBottom = -GAP;
		for (const item of items) {
			item.top = Math.max(item.top, prevBottom + GAP, 0);
			prevBottom = item.top + item.height;
		}

		const itemX = margin.left - origin.left;
		const gapX = text.right - origin.left;
		const overhang = ((itemX - gapX) * (GRADIENT_SCALE - 1)) / 2;
		const gradientStart = gapX - overhang;
		const gradientEnd = itemX + overhang;

		tops = Object.fromEntries(items.map((item) => [item.key, item.top - asideTop]));
		stackHeight = Math.max(0, prevBottom - asideTop);
		paths = items.map((item, i) => {
			const y = item.top + item.height / 2;
			const mid = item.anchorX + (itemX - item.anchorX) / 2;
			return {
				key: item.key,
				id: `${uid}-connector-${i}`,
				type: item.type,
				x: item.anchorX,
				y: item.anchorY,
				gradientStart,
				gradientEnd,
				d: `M ${item.anchorX} ${item.anchorY} C ${mid} ${item.anchorY} ${mid} ${y} ${itemX} ${y}`
			};
		});
		measured = true;
	}

	$effect(() => {
		notes;
		const observer = new ResizeObserver(() => layout());
		observer.observe(root);
		observer.observe(textEl);
		aside.querySelectorAll('[data-note]').forEach((el) => observer.observe(el));
		document.fonts?.ready.then(layout);
		layout();
		return () => observer.disconnect();
	});
</script>

<div bind:this={root} class="story-text relative col-main grid grid-cols-subgrid text-xl">
	<svg class="story-connectors pointer-events-none absolute inset-0 hidden h-full w-full xl:block">
		{#each paths as path (path.key)}
			<!-- horizontal, centred on the text–marginalia gap (GRADIENT_SCALE × its width):
			     story accent before it, the note's accent after it (data-type on the last stop) -->
			<linearGradient
				id={path.id}
				gradientUnits="userSpaceOnUse"
				x1={path.gradientStart}
				y1="0"
				x2={path.gradientEnd}
				y2="0"
			>
				<stop offset="0" />
				<stop offset="1" data-type={path.type} />
			</linearGradient>
			<path d={path.d} style:stroke="url(#{path.id})" />
			<circle cx={path.x} cy={path.y} r={MARKER_RADIUS} />
		{/each}
	</svg>

	<!-- self-start: the text must not stretch to the marginalia's height (it's the pull-up limit) -->
	<div bind:this={textEl} class="paragraphs relative col-text row-start-1 self-start">
		<Nodes nodes={tree.children} links={data.links} />
	</div>

	<aside
		bind:this={aside}
		class="relative col-margin row-start-1 hidden xl:block"
		style:min-height="{stackHeight}px"
	>
		{#each notes as note (note.key)}
			<div
				data-note={note.key}
				data-type={noteType(note)}
				class={measured ? 'absolute inset-x-0' : 'mb-4'}
				style:top={measured ? `${tops[note.key] ?? 0}px` : undefined}
			>
				{#if note.kind === 'item'}
					<Item data={note.data} />
				{:else if note.kind === 'external'}
					<ExternalNote data={note.data} />
				{:else if note.kind === 'footnote'}
					<FootnoteNote children={note.children} links={data.links} />
				{/if}
			</div>
		{/each}
	</aside>
</div>
