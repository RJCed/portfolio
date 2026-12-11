declare module 'aladin-lite' {
  // The package ships no type declarations. The spike deliberately treats it as
  // untyped; the application wraps it behind a typed adapter instead.
  export type AladinAny = any;
  const A: any;
  export default A;
}
