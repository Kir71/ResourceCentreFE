import { Shell } from '@/components/layout/Shell';

export default function EarthworksLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <Shell>{children}</Shell>;
}