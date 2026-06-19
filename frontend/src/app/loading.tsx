import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';

export default function Loading() {
  return (
    <main className="min-h-screen bg-slate-50">
      <KineticDotsLoader
        className="min-h-screen"
        message="Đang tải trang..."
        delayedMessage="Đang chuẩn bị giao diện, vui lòng đợi thêm một chút."
      />
    </main>
  );
}
