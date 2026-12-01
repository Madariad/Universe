import SchoolShell from '@/components/SchoolShell';

export const metadata = { title: 'Личный кабинет школы' };

export default function SchoolLayout({ children }) {
  return <SchoolShell>{children}</SchoolShell>;
}
