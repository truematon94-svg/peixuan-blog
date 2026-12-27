/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 沙箱/低配环境下限制编译 worker，避免 fork 失败（Windows 资源限制）
  experimental: {
    cpus: 1,
  },
};

export default nextConfig;
