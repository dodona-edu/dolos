/// <reference types="vite/client" />
/// <reference types="vite-plugin-comlink/client" />

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent;
  export default component;
}

interface ImportMetaEnv {
  readonly VITE_MODE?: string;
  readonly VITE_API_URL?: string;
}
