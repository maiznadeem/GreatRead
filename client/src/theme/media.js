// Hover effects only where a real pointer can hover. On touch screens a tap would otherwise leave
// the hover state stuck on (a lifted book, a dimmed link) until the next tap elsewhere.
export const CAN_HOVER = "@media (hover: hover) and (pointer: fine)";
