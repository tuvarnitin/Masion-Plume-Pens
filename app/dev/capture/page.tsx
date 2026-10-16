import { notFound } from 'next/navigation';
import CaptureStage from '@/components/dev/CaptureStage';

export const metadata = { title: 'capture (dev only)', robots: { index: false } };

export default function Page() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <CaptureStage />;
}
