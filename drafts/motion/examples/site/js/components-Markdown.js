"use client";
import { jsx as _jsx, jsxs as _jsxs } from "./react-jsx.js";
import { useMemo } from "./react.js";
import CodeBlock from "./components-CodeBlock.js";
import { InlineCitation, DEFAULT_SOURCES } from "./components-Sources.js";
const CODE_LANGUAGES = ["ts", "js", "py", "json", "bash", "css"];
const asLanguage = (lang) => CODE_LANGUAGES.includes(lang) ? lang : "text";
const safeHref = (href) => {
    const trimmed = href.trim();
    if (trimmed.startsWith("//"))
        return undefined;
    return /^(https?:|mailto:|\/|#|\.)/i.test(trimmed) ? trimmed : undefined;
};
const INLINE = /(`[^`\n]+`)|(\[\^?\d+(?:\s*,\s*\d+)*\])|(\*\*\*[^*\n]+\*\*\*)|(\*\*(?:[^*\n]|\*(?!\*))+\*\*)|(\*[^*\n]+\*)|(~~[^~\n]+~~)|(\[[^\]\n]+\]\([^()\s]+\))/g;
function renderInline(text, keyBase, sourcesMap) {
    const nodes = [];
    const re = new RegExp(INLINE.source, "g");
    let cursor = 0;
    let match;
    let sequence = 0;
    const key = () => `${keyBase}-${(sequence += 1)}`;
    while ((match = re.exec(text))) {
        if (match.index > cursor)
            nodes.push(text.slice(cursor, match.index));
        const [full, code, citation, boldItalic, bold, italic, strike, link] = match;
        if (code) {
            nodes.push(_jsx("code", { className: "rounded-[4px] bg-inset px-1 font-mono text-caption text-ink shadow-hairline", children: full.slice(1, -1) }, key()));
        }
        else if (citation) {
            const ids = citation.slice(1, -1).replace(/^\^/, "").split(",").map((s) => s.trim());
            const matchedSources = ids.map((id) => sourcesMap?.get(id)).filter(Boolean);
            const effectiveSources = matchedSources.length > 0 ? matchedSources : DEFAULT_SOURCES.filter((s) => ids.includes(String(s.id)));
            if (effectiveSources.length > 0) {
                nodes.push(_jsx(InlineCitation, { source: effectiveSources }, key()));
            }
            else {
                nodes.push(_jsx("span", { className: "align-super text-caption font-medium text-ink-3 leading-none px-0.5", children: citation }, key()));
            }
        }
        else if (boldItalic) {
            nodes.push(_jsx("strong", { className: "font-semibold text-ink", children: _jsx("em", { children: renderInline(full.slice(3, -3), key(), sourcesMap) }) }, key()));
        }
        else if (bold) {
            nodes.push(_jsx("strong", { className: "font-semibold text-ink", children: renderInline(full.slice(2, -2), key(), sourcesMap) }, key()));
        }
        else if (italic) {
            nodes.push(_jsx("em", { children: renderInline(full.slice(1, -1), key(), sourcesMap) }, key()));
        }
        else if (strike) {
            nodes.push(_jsx("s", { className: "text-ink-3", children: renderInline(full.slice(2, -2), key(), sourcesMap) }, key()));
        }
        else if (link) {
            const inner = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(full);
            const href = inner ? safeHref(inner[2]) : undefined;
            nodes.push(href ? (_jsx("a", { href: href, target: "_blank", rel: "noreferrer", className: "animated-underline font-medium text-accent", children: renderInline(inner[1], key(), sourcesMap) }, key())) : (inner?.[1] ?? full));
        }
        cursor = re.lastIndex;
    }
    if (cursor < text.length)
        nodes.push(text.slice(cursor));
    return nodes;
}
const splitRow = (line) => line.replace(/^\|/, "").replace(/\|\s*$/, "").split("|").map((cell) => cell.trim());
function parseBlocks(markdown) {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const blocks = [];
    let index = 0;
    while (index < lines.length) {
        const line = lines[index];
        if (!line.trim()) {
            index += 1;
            continue;
        }
        const fence = /^```(\w*)\s*$/.exec(line);
        if (fence) {
            const body = [];
            index += 1;
            while (index < lines.length && !/^```\s*$/.test(lines[index])) {
                body.push(lines[index]);
                index += 1;
            }
            index += 1;
            blocks.push({ type: "code", lang: fence[1], code: body.join("\n") });
            continue;
        }
        const heading = /^(#{1,6})\s+(.*)$/.exec(line);
        if (heading) {
            blocks.push({ type: "heading", level: heading[1].length, text: heading[2] });
            index += 1;
            continue;
        }
        if (/^(-{3,}|\*{3,})\s*$/.test(line)) {
            blocks.push({ type: "hr" });
            index += 1;
            continue;
        }
        if (/^>\s?/.test(line)) {
            const quote = [];
            while (index < lines.length && /^>\s?/.test(lines[index])) {
                quote.push(lines[index].replace(/^>\s?/, ""));
                index += 1;
            }
            blocks.push({ type: "quote", lines: quote });
            continue;
        }
        const isTableRow = (candidate) => {
            const trimmed = candidate.trim();
            return trimmed.includes("|") && (trimmed.startsWith("|") || / \| /.test(trimmed));
        };
        const isTableSeparator = (candidate) => candidate !== undefined &&
            /^\|?[\s:|-]+\|?\s*$/.test(candidate) &&
            candidate.includes("-") &&
            candidate.includes("|");
        if (isTableRow(line) && isTableSeparator(lines[index + 1])) {
            const header = splitRow(line);
            index += 2;
            const rows = [];
            while (index < lines.length && lines[index].trim() && isTableRow(lines[index])) {
                rows.push(splitRow(lines[index]));
                index += 1;
            }
            blocks.push({ type: "table", header, rows });
            continue;
        }
        const listMatch = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(line);
        if (listMatch && listMatch[1].length === 0) {
            const ordered = /\d/.test(listMatch[2]);
            const items = [];
            while (index < lines.length) {
                const entry = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lines[index]);
                if (!entry)
                    break;
                if (entry[1].length === 0)
                    items.push({ text: entry[3], sub: [] });
                else if (items.length > 0)
                    items[items.length - 1].sub.push(entry[3]);
                index += 1;
            }
            blocks.push({ type: "list", ordered, items });
            continue;
        }
        const paragraph = [line];
        index += 1;
        while (index < lines.length &&
            lines[index].trim() &&
            !/^(#{1,6}\s|```|>|\||(\s*)([-*]|\d+\.)\s|(-{3,}|\*{3,})\s*$)/.test(lines[index])) {
            paragraph.push(lines[index]);
            index += 1;
        }
        blocks.push({ type: "paragraph", text: paragraph.join(" ") });
    }
    return blocks;
}
const HEADING_CLASSES = {
    1: "text-title font-semibold text-ink",
    2: "text-lead font-semibold text-ink",
    3: "text-body font-semibold text-ink",
};
const DEFAULT_CONTENT = `### Northwind brand refresh
Northwind Bank is **the largest open proposal** this quarter at *ETB 724,000*; the brief is in [the proposal](https://formicai.dev/).

- Confirm the two phases with the client
- Book the brand team for October
  - Web joins after the identity sign-off
- Retire ~~the old rate card~~ quietly

1. Send the follow-up Monday
2. Ask for the purchase order
3. Invoice phase one on receipt

> Legal signed off on Friday; nothing blocks the start.

| Phase | Value | Status |
| --- | --- | --- |
| Brand identity | ETB 310,000 | Signed |
| Website | ETB 414,000 | Proposed |

\`\`\`ts
const plan = schedule("northwind", { phases: 2 });
\`\`\``;
export default function Markdown({ content = DEFAULT_CONTENT, sources, className = "", } = {}) {
    const blocks = useMemo(() => parseBlocks(content), [content]);
    const sourcesMap = useMemo(() => {
        if (!sources)
            return undefined;
        const map = new Map();
        sources.forEach((s) => map.set(String(s.id), s));
        return map;
    }, [sources]);
    return (_jsx("div", { className: `flex w-full flex-col gap-3 ${className}`, children: blocks.map((block, index) => {
            const key = `block-${index}`;
            switch (block.type) {
                case "heading": {
                    const Tag = (`h${Math.min(block.level + 2, 6)}`);
                    return (_jsx(Tag, { className: HEADING_CLASSES[Math.min(block.level, 3)], children: renderInline(block.text, key, sourcesMap) }, key));
                }
                case "paragraph":
                    return (_jsx("p", { className: "text-body leading-relaxed text-ink", children: renderInline(block.text, key, sourcesMap) }, key));
                case "code":
                    return _jsx(CodeBlock, { code: block.code, language: asLanguage(block.lang) }, key);
                case "quote":
                    return (_jsx("blockquote", { className: "border-l-2 border-line-strong pl-3 text-body leading-relaxed text-ink-2", children: block.lines.map((quoteLine, quoteIndex) => (_jsx("p", { children: renderInline(quoteLine, `${key}-${quoteIndex}`, sourcesMap) }, quoteIndex))) }, key));
                case "list": {
                    const ListTag = block.ordered ? "ol" : "ul";
                    return (_jsx(ListTag, { className: `flex flex-col gap-1 pl-5 text-body leading-relaxed text-ink ${block.ordered ? "list-decimal" : "list-disc"} marker:text-ink-3`, children: block.items.map((item, itemIndex) => (_jsxs("li", { children: [renderInline(item.text, `${key}-${itemIndex}`, sourcesMap), item.sub.length > 0 && (_jsx("ul", { className: "mt-1 flex list-[circle] flex-col gap-1 pl-5 marker:text-ink-3", children: item.sub.map((subItem, subIndex) => (_jsx("li", { children: renderInline(subItem, `${key}-${itemIndex}-${subIndex}`, sourcesMap) }, subIndex))) }))] }, itemIndex))) }, key));
                }
                case "table":
                    return (_jsx("div", { role: "region", "aria-label": "Table", tabIndex: 0, className: "overflow-x-auto rounded-md shadow-hairline", children: _jsxs("table", { className: "w-full border-collapse text-left", children: [_jsx("thead", { children: _jsx("tr", { className: "border-b border-line", children: block.header.map((cell, cellIndex) => (_jsx("th", { className: "primitive-table-cell text-caption font-medium whitespace-nowrap text-ink-3", children: renderInline(cell, `${key}-h${cellIndex}`, sourcesMap) }, cellIndex))) }) }), _jsx("tbody", { children: block.rows.map((row, rowIndex) => (_jsx("tr", { className: "border-b border-line last:border-0", children: row.map((cell, cellIndex) => (_jsx("td", { className: "primitive-table-cell text-body text-ink", children: renderInline(cell, `${key}-${rowIndex}-${cellIndex}`, sourcesMap) }, cellIndex))) }, rowIndex))) })] }) }, key));
                case "hr":
                    return _jsx("hr", { className: "border-line" }, key);
                default:
                    return null;
            }
        }) }));
}
