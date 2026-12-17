<script>
	let { media } = $props();

	/** px between images, horizontally and vertically (matches gap-3) */
	const GAP = 12;
	/** aspect ratio assumed until an image has loaded */
	const FALLBACK_RATIO = 3 / 2;

	let width = $state(0);
	let ratios = $state({});

	/** the height rows aim for: a share of the width, within limits */
	let target = $derived(Math.min(750, Math.max(270, (width || 1000) * 0.6)));

	let rows = $derived(partition(media, width || 1000, target));

	/**
	 * Split the images into rows so every row fills the width and its height
	 * stays as close to the target as possible (minimal squared deviation).
	 */
	function partition(items, available, targetHeight) {
		const n = items.length;
		const ratio = (item) => ratios[item.id] ?? FALLBACK_RATIO;
		const cost = new Array(n + 1).fill(Infinity);
		const breakAt = new Array(n + 1).fill(0);
		cost[0] = 0;

		for (let end = 1; end <= n; end++) {
			let sum = 0;
			for (let start = end - 1; start >= 0; start--) {
				sum += ratio(items[start]);
				const height = (available - GAP * (end - start - 1)) / sum;
				if (height <= 0) break;
				const c = cost[start] + (height - targetHeight) ** 2;
				if (c < cost[end]) {
					cost[end] = c;
					breakAt[end] = start;
				}
				// once a row is far below the target, longer rows only get worse
				if (height < targetHeight / 3) break;
			}
		}

		const result = [];
		for (let end = n; end > 0; end = breakAt[end]) {
			result.unshift(items.slice(breakAt[end], end).map((item) => ({ item, ratio: ratio(item) })));
		}
		return result;
	}

	/** read the aspect ratio once the image is loaded (or right away if cached) */
	const measure = (id) => (img) => {
		const read = () => {
			if (img.naturalWidth) ratios[id] = img.naturalWidth / img.naturalHeight;
		};
		read();
		img.addEventListener('load', read);
		return () => img.removeEventListener('load', read);
	};
</script>

<div bind:clientWidth={width} class="col-full flex flex-col gap-3">
	{#each rows as row, r (r)}
		<div class="flex items-start gap-3">
			{#each row as { item, ratio } (item.id)}
				<img
					{@attach measure(item.id)}
					src="{item.url}?imagesize=inline"
					alt={item.alt ?? item.description ?? ''}
					class="block min-w-0 bg-accent/10 object-cover"
					style:flex="{ratio} 1 0%"
					style:aspect-ratio={ratio}
					loading="lazy"
				/>
			{/each}
		</div>
	{/each}
</div>
