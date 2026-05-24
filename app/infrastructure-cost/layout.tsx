import { Shell } from '@/components/layout/Shell';

export default function InfrastructureCostLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <Shell>{children}</Shell>;
}