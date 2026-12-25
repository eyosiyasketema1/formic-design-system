"use client";
import { useEffect, useState } from "./react.js";
const cache = new Map();
export function doodleSvg(seed) {
    let p = cache.get(seed);
    if (!p) {
        p = Promise.all([import("./empty.js"), import("./empty.js")]).then(([{ createAvatar }, notionists]) => createAvatar(notionists, { seed, size: 128 }).toString());
        cache.set(seed, p);
    }
    return p;
}
let warned = false;
function warnOnce(error) {
    if (warned)
        return;
    warned = true;
    console.warn("[formic] doodle avatars need @dicebear/core and @dicebear/notionists: npm i @dicebear/core @dicebear/notionists", error);
}
export function photoFor(name) {
    let hash = 0;
    for (const char of name)
        hash = (hash * 31 + char.charCodeAt(0)) % 9973;
    return `https://i.pravatar.cc/128?img=${(hash % 70) + 1}`;
}
export function useDoodle(seed, enabled = true) {
    const [svg, setSvg] = useState(null);
    useEffect(() => {
        if (!enabled)
            return;
        let live = true;
        doodleSvg(seed).then((s) => { if (live)
            setSvg(s); }).catch(warnOnce);
        return () => { live = false; };
    }, [seed, enabled]);
    return enabled ? svg : null;
}
