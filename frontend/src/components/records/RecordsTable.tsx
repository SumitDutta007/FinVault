// src/components/records/RecordsTable.tsx
'use client';

import { useState } from 'react';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  ColumnDef,
} from '@tanstack/react-table';
import { Pencil, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import {
  Table, TableBody, TableCell,
  TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { FinancialRecord } from '@/types';
import { formatCurrency, formatDate, capitalize, cn } from '@/lib/utils';
import RoleGuard from '@/components/shared/RoleGuard';
import EditRecordDialog from './EditRecordDialog';
import DeleteRecordDialog from './DeleteRecordDialog';
import { RecordFormData } from '@/lib/schemas/record.schema';

interface RecordsTableProps {
  records:   FinancialRecord[];
  loading:   boolean;
  onUpdate:  (id: string, data: Partial<RecordFormData>) => Promise<void>;
  onDelete:  (id: string) => Promise<void>;
}

export default function RecordsTable({
  records, loading, onUpdate, onDelete,
}: RecordsTableProps) {
  const [editRecord,   setEditRecord]   = useState<FinancialRecord | null>(null);
  const [deleteId,     setDeleteId]     = useState<string | null>(null);

  const columns: ColumnDef<FinancialRecord>[] = [
    {
      accessorKey: 'type',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.original.type;
        return (
          <div className={cn(
            'flex items-center gap-1.5 text-sm font-medium',
            type === 'income' ? 'text-emerald-400' : 'text-red-400'
          )}>
            {type === 'income'
              ? <ArrowUpRight className="h-4 w-4" />
              : <ArrowDownRight className="h-4 w-4" />
            }
            {capitalize(type)}
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => (
        <Badge variant="outline" className="text-xs capitalize">
          {row.original.category}
        </Badge>
      ),
    },
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => {
        const type = row.original.type;
        return (
          <span className={cn(
            'font-semibold text-sm',
            type === 'income' ? 'text-emerald-400' : 'text-red-400'
          )}>
            {type === 'income' ? '+' : '-'}
            {formatCurrency(row.original.amount)}
          </span>
        );
      },
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(row.original.date)}
        </span>
      ),
    },
    {
      accessorKey: 'notes',
      header: 'Notes',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground truncate max-w-[200px] block">
          {row.original.notes ?? '—'}
        </span>
      ),
    },
    {
      accessorKey: 'created_by',
      header: 'Created By',
      cell: ({ row }) => (
        <span className="text-sm text-muted-foreground">
          {row.original.created_by?.name ?? '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <RoleGuard minRole="admin">
          <div className="flex items-center gap-1 justify-end">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => setEditRecord(row.original)}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => setDeleteId(row.original.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </RoleGuard>
      ),
    },
  ];

  const table = useReactTable({
    data:    records,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(8)].map((_, i) => (
          <Skeleton key={i} className="h-12 rounded-lg" />
        ))}
      </div>
    );
  }

  if (!records.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16
                      text-muted-foreground border border-dashed border-border
                      rounded-xl">
        <p className="text-sm font-medium">No records found</p>
        <p className="text-xs mt-1">Try adjusting your filters or add a new record</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-border/50 overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="border-border/50 hover:bg-transparent">
                {hg.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="text-xs text-muted-foreground font-medium"
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                className="border-border/50 hover:bg-accent/30 transition-colors"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Dialogs */}
      {editRecord && (
        <EditRecordDialog
          record={editRecord}
          open={!!editRecord}
          onClose={() => setEditRecord(null)}
          onSaved={onUpdate}
        />
      )}

      {deleteId && (
        <DeleteRecordDialog
          recordId={deleteId}
          open={!!deleteId}
          onClose={() => setDeleteId(null)}
          onDeleted={onDelete}
        />
      )}
    </>
  );
}