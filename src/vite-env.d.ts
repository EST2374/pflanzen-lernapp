/// <reference types="vite/client" />

declare module "virtual:pflanzen-bilder" {
  const urls: string[];
  export default urls;
}

declare module "virtual:bildnachweise" {
  const credits: Record<string, { a: string; l: string; q: string }>;
  export default credits;
}
