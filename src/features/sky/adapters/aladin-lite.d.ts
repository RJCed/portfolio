declare module 'aladin-lite' {
  // The published package ships no type declarations. The adapter below is the
  // only place that touches this untyped surface; everything above it is typed.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  export type AladinInstance = any;
  const A: any;
  export default A;
}
