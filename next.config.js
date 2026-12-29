/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Endereços antigos dos termos e da privacidade
  async redirects() {
    return [
      { source: "/privacidade", destination: "/privacy/pt", permanent: true },
      { source: "/privacidade/:lang", destination: "/privacy/:lang", permanent: true },
      { source: "/termos", destination: "/terms/pt", permanent: true },
      { source: "/termos/:lang", destination: "/terms/:lang", permanent: true },
    ];
  },
};

module.exports = nextConfig;
