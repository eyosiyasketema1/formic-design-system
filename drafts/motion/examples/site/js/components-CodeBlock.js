"use client";
import { jsx as _jsx, jsxs as _jsxs } from "./react-jsx.js";
import { useMemo, useState } from "./react.js";
import { Icon, IconButton } from "./components-primitives.js";
const KEYWORDS = {
    ts: ["const", "let", "var", "function", "return", "if", "else", "for", "while", "import", "from", "export", "default", "type", "interface", "class", "extends", "new", "async", "await", "try", "catch", "throw", "switch", "case", "break", "continue", "typeof", "in", "of", "null", "undefined", "true", "false"],
    js: ["const", "let", "var", "function", "return", "if", "else", "for", "while", "import", "from", "export", "default", "class", "extends", "new", "async", "await", "try", "catch", "throw", "switch", "case", "break", "continue", "typeof", "in", "of", "null", "undefined", "true", "false"],
    py: ["def", "return", "if", "elif", "else", "for", "while", "import", "from", "as", "class", "try", "except", "raise", "with", "lambda", "pass", "None", "True", "False", "and", "or", "not", "in", "is", "yield"],
    json: ["true", "false", "null"],
    bash: ["if", "then", "else", "fi", "for", "do", "done", "echo", "export", "function", "case", "esac", "while", "local"],
    css: [],
    text: [],
};
const TOKEN_COLORS = {
    plain: "var(--ink-2)",
    keyword: "var(--accent)",
    string: "var(--green)",
    comment: "var(--ink-3)",
    number: "var(--orange)",
    fn: "var(--ink)",
};
const LANGUAGE_NAMES = { ts: "TypeScript", js: "JavaScript", py: "Python", json: "JSON", bash: "Shell", css: "CSS", text: "Text" };
function highlightLine(line, language) {
    if (language === "text")
        return [{ text: line, kind: "plain" }];
    const keywords = KEYWORDS[language];
    const comment = language === "py" || language === "bash"
        ? "#.*"
        : language === "css"
            ? "\\/\\*.*?\\*\\/"
            : "\\/\\/.*|\\/\\*.*?\\*\\/";
    const re = new RegExp(`(${comment})|("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b[A-Za-z_$][\\w$]*\\b)`, "g");
    const tokens = [];
    let cursor = 0;
    let match;
    while ((match = re.exec(line))) {
        if (match.index > cursor)
            tokens.push({ text: line.slice(cursor, match.index), kind: "plain" });
        const [full, com, str, num, word] = match;
        let kind = "plain";
        if (com)
            kind = "comment";
        else if (str)
            kind = "string";
        else if (num)
            kind = "number";
        else if (word)
            kind = keywords.includes(word) ? "keyword" : line[re.lastIndex] === "(" ? "fn" : "plain";
        tokens.push({ text: full, kind });
        cursor = re.lastIndex;
    }
    if (cursor < line.length)
        tokens.push({ text: line.slice(cursor), kind: "plain" });
    return tokens;
}
const DEFAULT_CODE = `export function sendInvoice(client: string, amount: number) {
  // draft from the timesheet, hold for approval
  const draft = draftInvoice(client, amount);
  return approve(draft)
    .then((invoice) => log(\`sent \${client} ETB \${amount}\`, invoice.id));
}`;
export default function CodeBlock({ code = DEFAULT_CODE, language = "ts", filename, lineNumbers = false, onCopy, className = "", } = {}) {
    const [copied, setCopied] = useState(false);
    const lines = useMemo(() => code.split("\n").map((line) => highlightLine(line, language)), [code, language]);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            onCopy?.(code);
            window.setTimeout(() => setCopied(false), 1600);
        }
        catch {
        }
    };
    return (_jsx("div", { className: `w-full min-w-0 ${className}`, children: _jsxs("div", { className: "overflow-hidden rounded-card bg-surface shadow-card", children: [_jsxs("div", { className: "primitive-card-bar flex items-center justify-between border-b border-line", children: [_jsx("span", { className: "min-w-0 truncate font-mono text-caption text-ink-3", children: filename ?? LANGUAGE_NAMES[language] }), _jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx("span", { "aria-live": "polite", className: "text-caption text-ink-3", children: copied ? "Copied" : "" }), _jsx(IconButton, { label: "Copy code", onClick: copy, className: copied ? "text-green" : "text-ink-3 hover:bg-hover hover:text-ink", children: _jsx(Icon, { name: copied ? "check" : "copy", size: 13, strokeWidth: 2 }) })] })] }), _jsx("div", { className: "overflow-x-auto", role: "region", "aria-label": `Code: ${filename ?? language}`, tabIndex: 0, children: _jsx("pre", { className: "w-fit min-w-full px-3.5 py-3 font-mono text-caption leading-relaxed", children: lines.map((tokens, index) => (_jsxs("div", { className: "flex min-h-[1lh] whitespace-pre", children: [lineNumbers && (_jsx("span", { "aria-hidden": true, className: "mr-3.5 w-5 shrink-0 select-none text-right text-ink-3", style: { opacity: 0.7 }, children: index + 1 })), _jsx("span", { className: "flex-1", children: tokens.map((token, i) => (_jsx("span", { style: { color: TOKEN_COLORS[token.kind] }, children: token.text }, i))) })] }, index))) }) })] }) }));
}
