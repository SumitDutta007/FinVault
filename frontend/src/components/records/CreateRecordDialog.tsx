// src/components/records/CreateRecordDialog.tsx
'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import RecordForm from './RecordForm';
import { RecordFormData } from '@/lib/schemas/record.schema';
import { toast } from 'sonner';

interface CreateRecordDialogProps {
  onCreated: (data: RecordFormData) => Promise<void>;
}

export default function CreateRecordDialog({ onCreated }: CreateRecordDialogProps) {
  const [open,      setOpen]      = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: RecordFormData) => {
    setIsLoading(true);
    try {
      await onCreated(data);
      setOpen(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to create record');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Add Record
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Record</DialogTitle>
        </DialogHeader>
        <RecordForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          submitLabel="Create Record"
        />
      </DialogContent>
    </Dialog>
  );
}