export interface ScrollState {
  progress: number;
  velocity: number;
  direction: number;
}

export interface PointerState {
  x: number;
  y: number;
}

export const scrollState: ScrollState = {
  progress: 0,
  velocity: 0,
  direction: 0,
};

export const pointerState: PointerState = {
  x: 0,
  y: 0,
};
