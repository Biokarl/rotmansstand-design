/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      { source: '/v1/withdrawals', destination: '/api/v1/withdrawals' },
      { source: '/v1/withdrawals/:id', destination: '/api/v1/withdrawals/:id' },
    ];
  },
};

export default nextConfig;
