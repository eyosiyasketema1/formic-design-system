"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "./react-jsx.js";
import { Children } from "./react.js";
import { Icon, Spinner } from "./components-primitives.js";
const glyph = (icon) => (typeof icon === "string" ? _jsx(Icon, { name: icon }) : icon);
const VARIANTS = {
    primary: "bg-ink text-canvas enabled:hover:opacity-90",
    secondary: "bg-surface text-ink shadow-btn enabled:hover:bg-hover",
    outline: "bg-surface text-ink shadow-btn enabled:hover:bg-hover",
    ghost: "text-ink-2 enabled:hover:bg-hover-2 enabled:hover:text-ink",
    link: "animated-underline !px-1 text-accent enabled:hover:opacity-90 disabled:pointer-events-none",
    destructive: "bg-red text-canvas enabled:hover:opacity-90",
    "destructive-soft": "bg-red-tint text-red enabled:hover:opacity-85",
    accent: "bg-accent text-canvas enabled:hover:opacity-90",
    "accent-soft": "bg-accent-tint text-accent enabled:hover:opacity-85",
    success: "bg-green text-canvas enabled:hover:opacity-90",
};
const SIZES = {
    xs: "h-6 gap-1 px-2 text-caption [&_svg]:size-3",
    sm: "h-8 gap-1.5 px-3 text-body [&_svg]:size-3.5",
    md: "h-10 gap-2 px-4 text-body [&_svg]:size-4",
    lg: "h-11 gap-2 px-4.5 text-lead [&_svg]:size-4",
};
export default function Button({ children = "Button", variant = "primary", size = "md", shape = "square", loading = false, disabled = false, fullWidth = false, icon, iconEnd, href, target, type = "button", className = "", style, onClick, ...rest }) {
    const classes = `${fullWidth ? "flex w-full" : "inline-flex"} items-center justify-center font-medium leading-none corner-smooth
    ${shape === "pill" ? "rounded-full" : "rounded-control"}
    transition-[background-color,color,box-shadow,opacity,transform] duration-150
    enabled:active:scale-[0.97] disabled:cursor-default disabled:opacity-45
    ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
    const content = (_jsxs(_Fragment, { children: [loading ? (_jsx(Spinner, {})) : (icon && _jsx("span", { "aria-hidden": true, className: "shrink-0", children: glyph(icon) })), _jsx("span", { className: "inline-flex items-center gap-[inherit] whitespace-nowrap", children: Children.map(children, (child) => typeof child === "string" || typeof child === "number" ? _jsx("span", { className: "optical-text", children: child }) : child) }), !loading && iconEnd && _jsx("span", { "aria-hidden": true, className: "shrink-0", children: glyph(iconEnd) })] }));
    if (href !== undefined && !disabled) {
        return (_jsx("a", { ...rest, href: href, target: target, rel: target === "_blank" ? "noreferrer" : undefined, "aria-busy": loading || undefined, "aria-disabled": loading || undefined, onClick: (event) => {
                if (loading) {
                    event.preventDefault();
                    return;
                }
                onClick?.(event);
            }, className: classes.replaceAll("enabled:", ""), style: style, children: content }));
    }
    return (_jsx("button", { ...rest, type: type, disabled: disabled, "aria-busy": loading || undefined, "aria-disabled": loading || undefined, onClick: (event) => {
            if (loading) {
                event.preventDefault();
                return;
            }
            onClick?.(event);
        }, className: classes, style: style, children: content }));
}
