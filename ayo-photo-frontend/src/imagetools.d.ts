// Types for vite-imagetools query imports (e.g. photo.jpg?w=480;800&format=webp&as=srcset)
declare module '*as=srcset' {
  const srcset: string;
  export default srcset;
}
declare module '*as=metadata' {
  const meta: { width: number; height: number };
  export default meta;
}
declare module '*quality=75' {
  const src: string;
  export default src;
}