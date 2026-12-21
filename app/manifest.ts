import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AidAtlas",
    short_name: "AidAtlas",
    description:
      "Compare college aid offers side by side with real loan plans.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F7FB",
    theme_color: "#001548",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
