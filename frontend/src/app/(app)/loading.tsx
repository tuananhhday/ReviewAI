import { KineticDotsLoader } from '@/components/ui/KineticDotsLoader';

export default function AppLoading() {
  return (
    <KineticDotsLoader
      className="rounded-lg border border-slate-200 bg-white/80 shadow-sm"
      minHeight={360}
      message="Đang tải không gian làm việc..."
      delayedMessage="Đang lấy dữ liệu mới nhất cho màn hình này."
    />
  );
}
