const { createElement, Fragment } = window.React;
export { Fragment };
const keyed = (props, key) => (key === undefined ? props : { ...props, key });
export const jsx = (type, props, key) => createElement(type, keyed(props, key));
export const jsxs = (type, { children, ...props }, key) => createElement(type, keyed(props, key), ...children);
