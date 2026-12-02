declare module "subset-font" {
  import type { Buffer } from "node:buffer";

  export default function subsetFont(
    source: Buffer,
    text: string,
    options: { targetFormat: "sfnt" | "woff2"; variationAxes?: Record<string, number> },
  ): Promise<Buffer>;
}
