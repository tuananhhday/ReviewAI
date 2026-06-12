import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-md bg-surface p-lg">
      <h1 className="font-headline-lg text-on-surface">Không tìm thấy trang</h1>
      <p className="font-body-md text-on-surface-variant">Trang bạn tìm không tồn tại.</p>
      <Link
        href="/dashboard"
        className="bg-primary-container text-on-primary-container px-lg py-sm rounded-lg font-label-md hover:opacity-90"
      >
        Về Trang chủ
      </Link>
    </div>
  );
}
