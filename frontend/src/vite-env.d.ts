/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the backend API (must end with /api). */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
