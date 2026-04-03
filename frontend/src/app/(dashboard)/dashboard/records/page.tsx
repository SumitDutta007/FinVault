// src/app/(dashboard)/dashboard/records/page.tsx
'use client';

import { useEffect } from 'react';
import PageHeader from '@/components/shared/PageHeader';
import RoleGuard from '@/components/shared/RoleGuard';
import Pagination from '@/components/shared/Pagination';
import RecordsFilterBar from '@/components/records/RecordsFilterBar';
import RecordsTable from '@/components/records/RecordsTable';
import CreateRecordDialog from '@/components/records/CreateRecordDialog';
import { useRecords } from '@/hooks/useRecords';

export default function RecordsPage() {
  const {
    records, meta, loading,
    fetchRecords, applyFilters, changePage,
    createRecord, updateRecord, deleteRecord,
  } = useRecords();

  useEffect(() => { fetchRecords(); }, []);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Financial Records"
        description="Manage and track all your financial transactions."
        action={
          <RoleGuard minRole="admin">
            <CreateRecordDialog onCreated={createRecord} />
          </RoleGuard>
        }
      />

      {/* Filters */}
      <RecordsFilterBar onFilter={applyFilters} isLoading={loading} />

      {/* Table */}
      <RecordsTable
        records={records}
        loading={loading}
        onUpdate={updateRecord}
        onDelete={deleteRecord}
      />

      {/* Pagination */}
      {meta && (
        <Pagination meta={meta} onPageChange={changePage} />
      )}
    </div>
  );
}