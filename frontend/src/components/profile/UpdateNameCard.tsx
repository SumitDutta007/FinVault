// src/components/profile/UpdateNameCard.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, User } from 'lucide-react';
import {
  Card, CardContent, CardDescription,
  CardHeader, CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import FormField from '@/components/shared/FormField';
import { updateNameSchema, UpdateNameFormData } from '@/lib/schemas/profile.schema';
import { profileService } from '@/services/profile.service';
import { useAuthStore } from '@/store/auth.store';
import { toast } from 'sonner';

export default function UpdateNameCard() {
  const { user, setAuth, accessToken } = useAuthStore();
  const [isLoading, setIsLoading]      = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<UpdateNameFormData>({
    resolver:      zodResolver(updateNameSchema),
    defaultValues: { name: user?.name ?? '' },
  });

  const onSubmit = async (data: UpdateNameFormData) => {
    setIsLoading(true);
    try {
      const updated = await profileService.updateName(data.name);
      // Update Zustand store so navbar/sidebar reflect new name immediately
      if (user && accessToken) {
        setAuth({ ...user, name: updated.name }, accessToken);
      }
      toast.success('Name updated successfully');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update name');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-border/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="bg-primary/10 p-2 rounded-lg">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Display Name</CardTitle>
            <CardDescription>Update your display name</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            label="Full Name"
            type="text"
            placeholder="Your full name"
            error={errors.name?.message}
            {...register('name')}
          />
          <Button
            type="submit"
            size="sm"
            disabled={isLoading || !isDirty}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Saving...' : 'Save Name'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}