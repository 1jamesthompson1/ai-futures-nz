/// <reference types="astro/client" />

declare module '*.canvas?raw' {
  const content: string;
  export default content;
}
