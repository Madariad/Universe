import AdminShell from '@/components/AdminShell';

export const metadata = { title: 'Кабинет Центра карьеры' };

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
