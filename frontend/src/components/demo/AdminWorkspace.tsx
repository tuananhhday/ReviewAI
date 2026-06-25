'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  CheckCircle2,
  Clock3,
  CreditCard,
  Globe2,
  KeyRound,
  LockKeyhole,
  Mail,
  MoreHorizontal,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  UserCog,
  UserPlus,
  Users,
} from 'lucide-react';
import { DemoPageHeader } from './DemoPageHeader';
import { showFlashMessage } from '@/lib/ui-feedback';
import { useRouter } from 'next/navigation';
import { getAuthSession } from '@/lib/auth-session';

type UserStatus = 'Active' | 'Pending' | 'Locked';
type UserRole = 'Admin' | 'Manager' | 'Editor' | 'Viewer';

const roleLabel: Record<UserRole, string> = {
  Admin: 'Quản trị viên',
  Manager: 'Quản lý',
  Editor: 'Biên tập viên',
  Viewer: 'Người xem',
};

const statusLabel: Record<UserStatus, string> = {
  Active: 'Hoạt động',
  Pending: 'Chờ kích hoạt',
  Locked: 'Đã khóa',
};

const teamLabel: Record<string, string> = {
  Executive: 'Ban điều hành',
  'Guest Relation': 'Chăm sóc khách hàng',
  Operations: 'Vận hành',
  Partner: 'Đối tác',
  'F&B': 'Ẩm thực',
};

const users = [
  { name: 'Lê Quang Minh', email: 'minh.le@reviewai.tourism', role: 'Admin' as UserRole, status: 'Active' as UserStatus, team: 'Executive', joined: '12/01/2024', lastSeen: '5 phút trước' },
  { name: 'Nguyễn Thu Hà', email: 'ha.nguyen@reviewai.tourism', role: 'Manager' as UserRole, status: 'Active' as UserStatus, team: 'Guest Relation', joined: '18/02/2024', lastSeen: '22 phút trước' },
  { name: 'Trần Quốc Bảo', email: 'bao.tran@reviewai.tourism', role: 'Editor' as UserRole, status: 'Active' as UserStatus, team: 'Operations', joined: '04/03/2024', lastSeen: 'Hôm nay' },
  { name: 'Mai Linh', email: 'linh.mai@reviewai.tourism', role: 'Viewer' as UserRole, status: 'Pending' as UserStatus, team: 'F&B', joined: 'Đang mời', lastSeen: 'Chưa kích hoạt' },
  { name: 'Oliver Smith', email: 'oliver@partner.travel', role: 'Viewer' as UserRole, status: 'Locked' as UserStatus, team: 'Partner', joined: '20/04/2024', lastSeen: '7 ngày trước' },
];

const roleMatrix = [
  { role: 'Admin', users: 1, scope: 'Toàn quyền hệ thống', permissions: ['Quản lý thanh toán', 'Quản lý người dùng', 'Xóa dữ liệu'] },
  { role: 'Manager', users: 3, scope: 'Vận hành & báo cáo', permissions: ['Giao việc', 'Xuất báo cáo', 'Cấu hình cảnh báo'] },
  { role: 'Editor', users: 5, scope: 'Xử lý đánh giá', permissions: ['Phản hồi đánh giá', 'Đánh dấu xử lý', 'Tạo hành động'] },
  { role: 'Viewer', users: 3, scope: 'Chỉ xem bảng điều khiển', permissions: ['Xem bảng điều khiển', 'Xem báo cáo'] },
];

const auditLog = [
  { time: '09:20', user: 'Lê Quang Minh', event: 'Bật xác thực 2 lớp cho workspace', type: 'success' },
  { time: '08:40', user: 'Nguyễn Thu Hà', event: 'Mời Mai Linh vào nhóm F&B', type: 'info' },
  { time: 'Hôm qua', user: 'Hệ thống', event: 'Khóa Oliver Smith do đăng nhập lỗi 5 lần', type: 'warning' },
];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cx('rounded-lg border border-slate-200 bg-white p-5 shadow-sm', className)}>{children}</section>;
}

function SectionHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cx('inline-flex rounded-full px-2.5 py-1 text-xs font-semibold', className)}>{children}</span>;
}

function statusClass(status: UserStatus) {
  if (status === 'Active') return 'bg-green-100 text-green-800';
  if (status === 'Pending') return 'bg-amber-100 text-amber-800';
  return 'bg-red-100 text-red-800';
}

function roleClass(role: UserRole) {
  if (role === 'Admin') return 'bg-slate-950 text-white';
  if (role === 'Manager') return 'bg-blue-100 text-blue-700';
  if (role === 'Editor') return 'bg-green-100 text-green-800';
  return 'bg-slate-100 text-slate-700';
}

function StatCard({
  icon: Icon,
  label,
  value,
  helper,
  tone = 'emerald',
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  helper: string;
  tone?: 'emerald' | 'blue' | 'amber' | 'rose';
}) {
  const toneClass = {
    emerald: 'bg-green-100 text-green-800',
    blue: 'bg-blue-100 text-blue-700',
    amber: 'bg-amber-100 text-amber-800',
    rose: 'bg-red-100 text-red-800',
  }[tone];

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold text-slate-950">{value}</p>
          <p className="mt-1 text-sm text-slate-500">{helper}</p>
        </div>
        <span className={cx('rounded-lg p-2', toneClass)}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </Card>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={cx('flex h-6 w-11 items-center rounded-full p-1 transition', enabled ? 'bg-emerald-600' : 'bg-slate-300')}
    >
      <span className={cx('h-4 w-4 rounded-full bg-white transition', enabled && 'translate-x-5')} />
    </button>
  );
}

export function UsersHome() {
  const [role, setRole] = useState<'All' | UserRole>('All');
  const [query, setQuery] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [openUserMenuEmail, setOpenUserMenuEmail] = useState<string | null>(null);
  const visibleUsers = users.filter((user) => (role === 'All' || user.role === role) && `${user.name} ${user.email}`.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (!(event.target as HTMLElement | null)?.closest('[data-user-menu-root]')) {
        setOpenUserMenuEmail(null);
      }
    };

    document.addEventListener('mousedown', closeMenu);
    return () => document.removeEventListener('mousedown', closeMenu);
  }, []);

  const handleUserAction = (user: (typeof users)[number], action: string) => {
    setOpenUserMenuEmail(null);
    showFlashMessage(`${action}: ${user.name}`);
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Người dùng"
        title="Quản lý thành viên và phân quyền"
        description="Theo dõi trạng thái tài khoản, vai trò truy cập và lời mời đang chờ kích hoạt trong không gian làm việc."
        action={
          <Link href="/users/new" className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">
            <UserPlus className="h-4 w-4" />
            Thêm người dùng
          </Link>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Tổng thành viên" value="12" helper="5 vai trò đang sử dụng" />
        <StatCard icon={CheckCircle2} label="Đang hoạt động" value="10" helper="Trực tuyến trong 7 ngày" />
        <StatCard icon={Clock3} label="Lời mời chờ" value="2" helper="Cần kích hoạt email" tone="amber" />
        <StatCard icon={AlertTriangle} label="Tài khoản khóa" value="1" helper="Cần kiểm tra bảo mật" tone="rose" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.9fr]">
        <Card>
          <SectionHeader
            title="Danh sách thành viên"
            description="Tìm nhanh người dùng, lọc theo vai trò và xử lý quyền truy cập."
            action={
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((value) => !value)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {showAdvancedFilters ? 'Ẩn bộ lọc' : 'Bộ lọc'}
              </button>
            }
          />
          {showAdvancedFilters && (
            <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              Lọc nâng cao theo trạng thái và đội phụ trách — dùng thanh tìm kiếm và vai trò phía trên.
            </div>
          )}
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                placeholder="Tìm theo tên hoặc email"
              />
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              {(['All', 'Admin', 'Manager', 'Editor', 'Viewer'] as const).map((item) => (
                <button key={item} type="button" onClick={() => setRole(item)} className={cx('rounded-md px-3 py-1.5 text-sm font-semibold', role === item ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100')}>
                  {item === 'All' ? 'Tất cả' : roleLabel[item]}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-visible rounded-lg border border-slate-200">
            <div className="hidden grid-cols-[1.5fr_0.8fr_0.8fr_0.9fr_56px] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 lg:grid">
              <span>Người dùng</span>
              <span>Vai trò</span>
              <span>Trạng thái</span>
              <span>Hoạt động</span>
              <span />
            </div>
            <div className="divide-y divide-slate-200">
              {visibleUsers.map((user) => (
                <div key={user.email} className="grid gap-3 bg-white p-4 lg:grid-cols-[1.5fr_0.8fr_0.8fr_0.9fr_56px] lg:items-center">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                      {user.name.split(' ').slice(-1)[0].slice(0, 1)}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-950">{user.name}</p>
                      <p className="text-sm text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <Badge className={roleClass(user.role)}>{roleLabel[user.role]}</Badge>
                  <Badge className={statusClass(user.status)}>{statusLabel[user.status]}</Badge>
                  <div className="text-sm text-slate-600">
                    <p>{user.lastSeen}</p>
                    <p className="text-xs text-slate-400">{teamLabel[user.team] ?? user.team}</p>
                  </div>
                  <div className="relative" data-user-menu-root>
                    <button
                      type="button"
                      onClick={() => setOpenUserMenuEmail((current) => (current === user.email ? null : user.email))}
                      className={cx(
                        'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50',
                        openUserMenuEmail === user.email && 'border-emerald-300 bg-emerald-50/60 text-emerald-700',
                      )}
                      aria-expanded={openUserMenuEmail === user.email}
                      aria-haspopup="menu"
                      aria-label={`Tùy chọn cho ${user.name}`}
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                    {openUserMenuEmail === user.email && (
                      <div
                        role="menu"
                        className="absolute right-0 z-20 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 text-sm shadow-lg"
                      >
                        {[
                          'Xem quyền',
                          'Sửa người dùng',
                          user.status === 'Locked' ? 'Mở khóa tài khoản' : 'Khóa tài khoản',
                          'Gửi lại lời mời',
                        ].map((action) => (
                          <button
                            key={action}
                            type="button"
                            role="menuitem"
                            onClick={() => handleUserAction(user, action)}
                            className="block w-full px-3 py-2 text-left font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Ma trận quyền" description="Tóm tắt quyền theo vai trò." />
            <div className="space-y-3">
              {roleMatrix.map((item) => (
                <div key={item.role} className="rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <Badge className={roleClass(item.role as UserRole)}>{roleLabel[item.role as UserRole]}</Badge>
                    <span className="text-sm font-semibold text-slate-500">{item.users} người</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950">{item.scope}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{item.permissions.join(' · ')}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHeader title="Nhật ký bảo mật" description="Hoạt động quản trị gần nhất." />
            <div className="space-y-3">
              {auditLog.map((item) => (
                <div key={`${item.time}-${item.event}`} className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">{item.time} · {item.user}</p>
                  <p className="mt-1 text-sm text-slate-700">{item.event}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export function NewUserHome() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>('Viewer');
  const [sendInvite, setSendInvite] = useState(true);
  const [name, setName] = useState('Mai Linh');
  const [email, setEmail] = useState('linh.mai@reviewai.tourism');
  const [team, setTeam] = useState('F&B');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInvite = async () => {
    if (!name.trim() || !email.trim()) {
      setError('Vui lòng nhập họ tên và email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Email không hợp lệ.');
      return;
    }
    setError(null);
    setSubmitting(true);
    window.setTimeout(() => {
      setSubmitting(false);
      showFlashMessage(sendInvite ? `Đã gửi lời mời tới ${email.trim()}.` : `Đã tạo lời mời cho ${name.trim()}.`);
      router.push('/users');
    }, 800);
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Thêm người dùng"
        title="Mời thành viên mới"
        description="Tạo lời mời truy cập, chọn vai trò và giới hạn quyền ngay từ đầu để đội vận hành làm việc an toàn."
        action={
          <Link href="/users" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50">
            Quay lại danh sách
          </Link>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <SectionHeader title="Thông tin lời mời" description="Email mời sẽ dẫn người dùng tới bước thiết lập mật khẩu và xác thực." />
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="text-sm font-semibold text-slate-700">
                Họ và tên
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Email công việc
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </label>
            </div>
            <label className="text-sm font-semibold text-slate-700">
              Đội phụ trách
              <select
                value={team}
                onChange={(event) => setTeam(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              >
                <option value="Guest Relation">Chăm sóc khách hàng</option>
                <option value="Operations">Vận hành</option>
                <option value="F&B">Ẩm thực</option>
                <option value="Executive">Ban điều hành</option>
              </select>
            </label>
            <div>
              <p className="text-sm font-semibold text-slate-700">Vai trò</p>
              <div className="mt-2 grid gap-3 md:grid-cols-2">
                {roleMatrix.map((item) => (
                  <button
                    key={item.role}
                    type="button"
                    onClick={() => setRole(item.role as UserRole)}
                    className={cx('rounded-lg border p-4 text-left transition', role === item.role ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200 bg-white hover:bg-slate-50')}
                  >
                    <p className="font-semibold text-slate-950">{roleLabel[item.role as UserRole]}</p>
                    <p className="mt-1 text-sm text-slate-500">{item.scope}</p>
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-4">
              <span>
                <span className="block text-sm font-semibold text-slate-950">Gửi email mời ngay</span>
                <span className="text-sm text-slate-500">Người dùng nhận liên kết kích hoạt tài khoản.</span>
              </span>
              <Toggle enabled={sendInvite} onChange={() => setSendInvite((value) => !value)} />
            </label>
            {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
            <button
              type="button"
              onClick={handleInvite}
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-70"
            >
              <Mail className="h-4 w-4" />
              {submitting ? 'Đang gửi…' : 'Gửi lời mời'}
            </button>
          </div>
        </Card>

        <Card>
          <SectionHeader title="Xem trước quyền truy cập" description={`Vai trò đang chọn: ${roleLabel[role]}`} />
          <div className="space-y-3">
            {(roleMatrix.find((item) => item.role === role)?.permissions ?? []).map((permission) => (
              <div key={permission} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm font-medium text-slate-700">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                {permission}
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-800">
            Vai trò có thể đổi sau trong trang quản lý người dùng. Với tài khoản đối tác, nên bắt đầu bằng Người xem.
          </div>
        </Card>
      </div>
    </div>
  );
}

export function SettingsHome() {
  const [dailyReport, setDailyReport] = useState(true);
  const [twoFactor, setTwoFactor] = useState(true);
  const [apiAlerts, setApiAlerts] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Live settings state
  const [settings, setSettings] = useState<any>({
    hotelName: 'Dalat Palace Heritage Hotel',
    hotelAddress: '2 Tran Phu, Dalat',
    organizationName: 'Dalat Palace',
    plan: 'PRO',
    timezone: 'Asia/Bangkok',
    currency: 'VND',
    language: 'vi',
  });
  const [userProfile, setUserProfile] = useState<any>({
    fullName: 'Lê Quang Minh',
    email: 'minh.le@luxurydalat.resort',
    role: 'Quản trị viên',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    // Load current user profile from local storage session
    try {
      const session = getAuthSession();
      if (session) {
        let roleLabel = 'Quản trị viên';
        if (session.role === 'manager') roleLabel = 'Quản lý';
        else if (session.role === 'user') roleLabel = 'Nhân viên';

        setUserProfile({
          fullName: session.fullName || 'Người dùng',
          email: session.email || '',
          role: roleLabel,
        });
      }
    } catch (e) {
      console.warn('Failed to load auth session:', e);
    }

    // Load hotel & workspace details from backend
    fetch('/api/settings')
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP error: ${res.status}`);
        return await res.json();
      })
      .then((data) => {
        if (!active) return;
        if (data && !data.error) {
          setSettings(data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load settings:', err);
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const saveSettings = () => {
    if (saving) return;
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      showFlashMessage('Cài đặt đã được lưu thành công.');
    }, 700);
  };

  return (
    <div className="space-y-6">
      <DemoPageHeader
        eyebrow="Cài đặt"
        title="Cài đặt hệ thống"
        description="Quản lý hồ sơ doanh nghiệp, bảo mật, ngôn ngữ, gói dịch vụ và các thiết lập tự động hóa cho không gian làm việc của bạn."
        action={
          <button
            type="button"
            onClick={saveSettings}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-70"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
          </button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Building2} label="Không gian làm việc" value={settings.organizationName} helper={`${settings.timezone} · ${settings.currency}`} />
        <StatCard icon={ShieldCheck} label="Bảo mật" value="Tốt" helper="2FA đang bật" />
        <StatCard icon={Globe2} label="Ngôn ngữ" value="10+" helper="VI là ngôn ngữ chính" tone="blue" />
        <StatCard icon={CreditCard} label="Gói dịch vụ" value={settings.plan} helper={settings.plan === 'PRO' ? 'Gia hạn 15/10/2026' : 'Gia hạn 15/10/2026'} tone="amber" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
        <div className="space-y-6">
          <Card>
            <SectionHeader title="Thông tin workspace" description="Cấu hình nhận diện doanh nghiệp và chuẩn hiển thị." />
            <div className="grid gap-5 md:grid-cols-[220px_1fr]">
              <button
                type="button"
                onClick={() => showFlashMessage('Chọn file logo (PNG/JPG, tối đa 2MB) — tính năng tải lên sẽ kết nối API uploads.')}
                className="flex h-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm font-semibold text-slate-500 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Upload className="mb-2 h-5 w-5" />
                Tải logo lên
              </button>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="text-sm font-semibold text-slate-700">
                  Tên khách sạn/khu nghỉ dưỡng
                  <input key={settings.hotelName} className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" defaultValue={settings.hotelName} />
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Múi giờ
                  <select className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" defaultValue="Asia/Bangkok">
                    <option value="Asia/Bangkok">(GMT+07:00) Bangkok, Hà Nội, Jakarta</option>
                    <option value="Asia/Singapore">(GMT+08:00) Singapore, Kuala Lumpur</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Tiền tệ
                  <select className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" defaultValue="VND">
                    <option value="VND">VND</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </label>
                <label className="text-sm font-semibold text-slate-700">
                  Ngôn ngữ phân tích chính
                  <select className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100" defaultValue="vi">
                    <option value="vi">Tiếng Việt</option>
                    <option value="en">Tiếng Anh</option>
                  </select>
                </label>
              </div>
            </div>
          </Card>

          <Card>
            <SectionHeader title="Tự động hóa" description="Quy tắc gửi báo cáo, cảnh báo và kiểm soát dữ liệu." />
            <div className="space-y-3">
              {[
                { title: 'Báo cáo tóm tắt hàng ngày', desc: 'Gửi cho quản lý lúc 08:00 mỗi ngày.', enabled: dailyReport, onChange: () => setDailyReport((value) => !value), icon: Bell },
                { title: 'Cảnh báo lỗi tích hợp API', desc: 'Thông báo khi kết nối lỗi hoặc mã truy cập hết hạn.', enabled: apiAlerts, onChange: () => setApiAlerts((value) => !value), icon: AlertTriangle },
                { title: 'Xác thực hai lớp bắt buộc', desc: 'Yêu cầu 2FA cho Quản trị viên và Quản lý.', enabled: twoFactor, onChange: () => setTwoFactor((value) => !value), icon: LockKeyhole },
              ].map((item) => (
                <div key={item.title} className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="flex items-start gap-3">
                    <span className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-slate-950">{item.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                  <Toggle enabled={item.enabled} onChange={item.onChange} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <SectionHeader title="Hồ sơ tài khoản" description="Tài khoản quản trị hiện tại." />
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-xl font-bold text-emerald-700">
                {userProfile.fullName ? userProfile.fullName.charAt(0).toUpperCase() : 'U'}
              </span>
              <div>
                <p className="font-semibold text-slate-950">{userProfile.fullName}</p>
                <p className="text-sm text-slate-500">{userProfile.email}</p>
                <Badge className="mt-2 bg-slate-950 text-white">{userProfile.role}</Badge>
              </div>
            </div>
            <div className="mt-5 grid gap-2">
              <button
                type="button"
                onClick={() => showFlashMessage('Mở form đổi mật khẩu — cần API backend reset password.')}
                className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <span className="inline-flex items-center gap-2">
                  <KeyRound className="h-4 w-4" />
                  Đổi mật khẩu
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <Link href="/users" className="inline-flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                <span className="inline-flex items-center gap-2">
                  <UserCog className="h-4 w-4" />
                  Quản lý người dùng
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>

          <Card className="border-slate-900 bg-slate-950 text-white">
            <SectionHeader title="Gói dịch vụ" description={`Gói ${settings.plan} · tự động gia hạn`} />
            <p className="text-3xl font-bold">{settings.plan === 'PRO' ? '$199' : 'Miễn phí'}</p>
            <p className="mt-1 text-sm text-slate-300">Gia hạn tiếp theo: 15/10/2026</p>
            <div className="mt-5 grid gap-2">
              <button type="button" onClick={() => showFlashMessage('Liên hệ sales@reviewai.tourism để nâng cấp gói Doanh nghiệp.')} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-400">Nâng cấp gói Doanh nghiệp</button>
              <button type="button" onClick={() => showFlashMessage('Mở cổng thanh toán — cần tích hợp billing API.')} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/15">Quản lý thanh toán</button>
            </div>
          </Card>

          <Card className="border-red-200 bg-red-50/50">
            <SectionHeader title="Vùng nguy hiểm" description="Các thao tác ảnh hưởng dữ liệu workspace." />
            <button
              type="button"
              onClick={() => showFlashMessage('Vô hiệu hóa workspace cần xác nhận quản trị — API chưa triển khai.')}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              Vô hiệu hóa workspace
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
