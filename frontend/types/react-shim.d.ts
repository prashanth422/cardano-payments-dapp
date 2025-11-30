declare module 'react' {
  const anything: any;
  export default anything;
  export const useState: any;
  export const useEffect: any;
  export type ReactNode = any;
}

declare module 'react/jsx-runtime' {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

// Allow JSX elements to be any intrinsic elements while types are not installed
declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}
