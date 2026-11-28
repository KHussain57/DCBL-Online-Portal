/**src/app/admin/layout.tsx*/

import type { ReactNode } from"react";

export const metadata = {
  title:"DCBL Portal - Admin Desk",
  description:"Administrative console for candidate & exam management",
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="admin-panel min-vh-100 bg-slate-950">
      {children}
    </div>
  );
}