import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  serverExternalPackages: ["@libsql/client", "@prisma/adapter-libsql"],
  outputFileTracingIncludes: {
    "/api/invoices/[id]/pdf": ["./public/images/brand/hands-holding-logo-invoice.png"],
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async redirects() {
    return [
      // Legacy WordPress /products/* vertical transport & engineering pages -> Elevator Services tab
      {
        source: "/products/elevator",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      {
        source: "/products/escalator",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      {
        source: "/products/travelator",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      {
        source: "/products/dumbwaiter",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      {
        source: "/products/hydraulic-platform",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      {
        source: "/products/car-parking-systems",
        destination: "/services?mode=elevators#solutions",
        permanent: true,
      },
      // Legacy WordPress /products/air-conditioners -> AC & Cooling catalog
      {
        source: "/products/air-conditioners",
        destination: "/shop?category=air-conditioning-fans",
        permanent: true,
      },
      // Legacy WordPress /products & spare parts -> Online Electronics Shop
      {
        source: "/products",
        destination: "/shop",
        permanent: true,
      },
      {
        source: "/products/:slug*",
        destination: "/shop",
        permanent: true,
      },
      // Legacy WordPress default "Hello world!" post -> Homepage (so zero 404 clicks until de-indexed)
      {
        source: "/hello-world",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/videos/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          {
            key: "Accept-Ranges",
            value: "bytes",
          },
        ],
      },
      {
        source: "/google9d9a77a97cf4cdf2.html",
        headers: [
          {
            key: "Content-Type",
            value: "text/html; charset=utf-8",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/:file(favicon\\.ico|favicon-.*\\.png|apple-touch-icon\\.png|site\\.webmanifest)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
