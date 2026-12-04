/** Join truthy class names: cx('btn', open && 'open') -> "btn open". Returns undefined when empty. */
export const cx = (...names) => names.filter(Boolean).join(' ') || undefined;
