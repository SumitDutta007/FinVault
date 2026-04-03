// src/components/records/EditRecordDialog.tsx
'use client';

import { useState } from 'react';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import RecordForm from './RecordForm';
import { RecordFormData } from '@/lib/schemas/record.schema';
import { FinancialRecord } from '@/types';
import { toast } from 'sonner';

interface EditRecordDialogProps {
  record:   FinancialRecord;
  open:     boolean;
  onClose:  () => void;
  onSaved:  (id: string, data: Partial<RecordFormData>) => Promise<void>;
}

export default function EditRecordDialog({
  record, open, onClose, onSaved,
}: EditRecordDialogProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: RecordFormData) => {
    setIsLoading(true);
    try {
      await onSaved(record.id, data);
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Failed to update record');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Record</DialogTitle>
        </DialogHeader>
        <RecordForm
          onSubmit={handleSubmit}
          defaultValues={record}
          isLoading={isLoading}
          submitLabel="Save Changes"
        />
      </DialogContent>
    </Dialog>
  );
}