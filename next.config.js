/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/fhir/:path*',
        destination: `${process.env.FHIR_BASE_URL || 'http://localhost:8080/fhir'}/:path*`,
      },
      {
        source: '/api/ehr/:path*',
        destination: `${process.env.EHR_API_URL || 'http://localhost:8081/api'}/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
