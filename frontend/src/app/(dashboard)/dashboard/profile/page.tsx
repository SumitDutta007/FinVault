// src/app/(dashboard)/dashboard/profile/page.tsx
'use client';

import PageHeader from '@/components/shared/PageHeader';
import ProfileAvatarCard from '@/components/profile/ProfileAvatarCard';
import AccountInfoCard from '@/components/profile/AccountInfoCard';
import UpdateNameCard from '@/components/profile/UpdateNameCard';
import UpdatePasswordCard from '@/components/profile/UpdatePasswordCard';
import DangerZoneCard from '@/components/profile/DangerZoneCard';
import { useAuthStore } from '@/store/auth.store';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Profile"
        description="Manage your account settings and preferences."
      />

      {/* Top row — avatar + account info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <ProfileAvatarCard user={user} />
        <div className="md:col-span-2">
          <AccountInfoCard user={user} />
        </div>
      </div>

      {/* Edit row — name + password */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <UpdateNameCard />
        <UpdatePasswordCard />
      </div>

      {/* Danger zone */}
      <DangerZoneCard />
    </div>
  );
}