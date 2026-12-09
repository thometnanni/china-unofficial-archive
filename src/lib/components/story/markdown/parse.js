import { fromMarkdown } from 'mdast-util-from-markdown';
import * as commonmark from 'micromark-core-commonmark';

// micromark only knows `disable`, so we invert an allowlist: every CommonMark
// construct not listed here is switched off and stays literal text.
// Paragraphs (content, blank lines) have no name and can't be disabled.
const ALLOW = new Set([
	'attention', // *em*, **strong**
	'labelStartLink', // [text](href)
	'labelEnd',
	'characterEscape', // \*
	'characterReference', // &amp;
	'lineEnding'
]);

const disable = Object.values(commonmark)
	.map((construct) => construct?.name)
	.filter((name) => name && !ALLOW.has(name));

const options = { extensions: [{ disable: { null: disable } }] };

/**
 * Inline footnotes, Pandoc style: `text^[the note, may contain *em* or [links](…)]`.
 * micromark leaves `^[…]` as text (a bare `[…]` is no link), so we pick it up from the
 * tree: `^[` and its balancing `]` have to be siblings, like a link label.
 * The result is an `inlineFootnote` node holding the inline nodes in between.
 */
function inlineFootnotes(children) {
	const out = [];
	const queue = [...children];

	while (queue.length) {
		const node = queue.shift();

		if (node.type !== 'text') {
			if (node.children) node.children = inlineFootnotes(node.children);
			out.push(node);
			continue;
		}

		const start = node.value.indexOf('^[');
		if (start === -1) {
			out.push(node);
			continue;
		}

		const close = findClose([{ type: 'text', value: node.value.slice(start + 2) }, ...queue]);
		if (!close) {
			out.push(node);
			continue;
		}

		if (start > 0) out.push({ type: 'text', value: node.value.slice(0, start) });
		out.push({ type: 'inlineFootnote', children: inlineFootnotes(close.inner) });
		queue.splice(0, close.consumed - 1);
		if (close.rest) queue.unshift({ type: 'text', value: close.rest });
	}

	return out;
}

/** find the `]` balancing an opened `^[`; brackets inside text nodes count, other nodes are opaque */
function findClose(nodes) {
	let depth = 1;
	const inner = [];

	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		if (node.type !== 'text') {
			inner.push(node);
			continue;
		}
		for (let j = 0; j < node.value.length; j++) {
			const char = node.value[j];
			if (char === '[') depth++;
			if (char === ']' && --depth === 0) {
				if (j > 0) inner.push({ type: 'text', value: node.value.slice(0, j) });
				return { inner, rest: node.value.slice(j + 1), consumed: i + 1 };
			}
		}
		inner.push(node);
	}

	return null;
}

/**
 * @param {string} text markdown
 * @param {Record<string, any>} [links] link metadata from the API, keyed by href
 * @returns {{ tree: any, notes: Array<{ key: string, kind: string, data?: any, children?: any[] }> }}
 */
export function parse(text = '', links = {}) {
	const tree = fromMarkdown(text, options);
	tree.children = inlineFootnotes(tree.children);

	const notes = [];
	const seen = new Set();
	let footnotes = 0;

	(function walk(node) {
		if (node.type === 'link' && links[node.url] && !seen.has(node.url)) {
			seen.add(node.url);
			node.anchor = node.url;
			notes.push({ key: node.url, kind: links[node.url].kind, data: links[node.url] });
		} else if (node.type === 'inlineFootnote') {
			node.anchor = `fn:${footnotes++}`;
			notes.push({ key: node.anchor, kind: 'footnote', children: node.children });
			return; // links inside a footnote stay plain links
		}
		node.children?.forEach(walk);
	})(tree);

	return { tree, notes };
}
