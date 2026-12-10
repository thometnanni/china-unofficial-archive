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

	/**
	 * Below md the marginalia only peeks in (25px of each item). Tapping an item's peek, or its
	 * highlight in the text, slides that one item in over the text. Tapping the highlight again
	 * closes it; only the item itself follows its link.
	 */
	const PEEK_QUERY = '(width < 48rem)';
	const peekMode = () => matchMedia(PEEK_QUERY).matches;
	/** key of the item that is slid in */
	let openKey = $state(null);

	// tapping an item's peek opens it; once open, the item's link works as usual
	function onMarginaliaClick(event) {
		const key = event.target.closest('[data-note]')?.dataset.note;
		if (!key || !peekMode() || openKey === key) return;
		event.preventDefault();
		event.stopPropagation();
		openKey = key;
	}

	// tapping a highlight in the text toggles its item and never follows the link
	function onTextClick(event) {
		const key = event.target.closest('[data-anchor]')?.dataset.anchor;
		if (!key || !peekMode()) return;
		event.preventDefault();
		event.stopPropagation();
		openKey = openKey === key ? null : key;
	}

	// while open: close on a tap anywhere but the item or its highlight, on Escape,
	// or when leaving peek mode
	$effect(() => {
		if (!openKey) return;
		const key = CSS.escape(openKey);
		const query = matchMedia(PEEK_QUERY);
		const close = () => (openKey = null);
		const onPointer = (event) => {
			if (!event.target.closest(`[data-note="${key}"], [data-anchor="${key}"]`)) close();
		};
		const onKey = (event) => {
			if (event.key === 'Escape') close();
		};
		const onQuery = (event) => {
			if (!event.matches) close();
		};
		document.addEventListener('pointerdown', onPointer);
		document.addEventListener('keydown', onKey);
		query.addEventListener('change', onQuery);
		return () => {
			document.removeEventListener('pointerdown', onPointer);
			document.removeEventListener('keydown', onKey);
			query.removeEventListener('change', onQuery);
		};
	});

	const lastRect = (el) => {
		const rects = el.getClientRects();
		return rects[rects.length - 1];
	};

	function layout() {
		if (!root || !textEl || !aside) return;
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

		tops = Object.fromEntries(items.map((item) => [item.key, item.top - asideTop]));
		stackHeight = Math.max(0, prevBottom - asideTop);
		geometry = { items, gap: margin.left - text.right };
		measured = true;
		drawPaths();
	}

	/** vertical positions from the last layout(); x is read live so the lines follow a sliding item */
	let geometry = { items: [], gap: 0 };

	function drawPaths() {
		if (!root || !aside) return;
		const origin = root.getBoundingClientRect();
		const overhang = (geometry.gap * (GRADIENT_SCALE - 1)) / 2;

		paths = geometry.items.map((item, i) => {
			const el = aside.querySelector(`[data-note="${CSS.escape(item.key)}"]`);
			const itemX = el.getBoundingClientRect().left - origin.left;
			const y = item.top + item.height / 2;
			const mid = item.anchorX + (itemX - item.anchorX) / 2;
			return {
				key: item.key,
				id: `${uid}-connector-${i}`,
				type: item.type,
				x: item.anchorX,
				y: item.anchorY,
				// across the gap in front of the item, wherever the item currently is
				gradientStart: itemX - geometry.gap - overhang,
				gradientEnd: itemX + overhang,
				d: `M ${item.anchorX} ${item.anchorY} C ${mid} ${item.anchorY} ${mid} ${y} ${itemX} ${y}`
			};
		});
	}

	// redraw the connectors every frame while an item slides in or out
	$effect(() => {
		openKey;
		let frame;
		const until = performance.now() + 300;
		const tick = () => {
			drawPaths();
			if (performance.now() < until) frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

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
	<svg class="story-connectors pointer-events-none absolute inset-0 h-full w-full">
		{#each paths as path (path.key)}
			<!-- horizontal, centred on the gap in front of the item (GRADIENT_SCALE × its width):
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
	<div
		bind:this={textEl}
		class="paragraphs relative col-text row-start-1 self-start"
		onclickcapture={onTextClick}
	>
		<Nodes nodes={tree.children} links={data.links} />
	</div>

	<aside
		bind:this={aside}
		class="story-marginalia relative col-margin row-start-1"
		onclickcapture={onMarginaliaClick}
		style:min-height="{stackHeight}px"
	>
		{#each notes as note (note.key)}
			<div
				data-note={note.key}
				data-type={noteType(note)}
				data-open={openKey === note.key || undefined}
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
