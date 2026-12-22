/// <reference types="vite/client" />

interface ImportMetaEnv {
	readonly VITE_TF_KEY?: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
