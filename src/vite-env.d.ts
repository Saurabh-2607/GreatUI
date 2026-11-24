/// <reference types="vite/client" />

declare module "*.wasm" {
  const mod: WebAssembly.Module;
  export default mod;
}
