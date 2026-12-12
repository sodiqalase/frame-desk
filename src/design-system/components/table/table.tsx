import * as React from 'react';
import {
  Cell,
  Column,
  Row,
  Table as AriaTable,
  TableBody as AriaTableBody,
  TableHeader as AriaTableHeader,
} from 'react-aria-components';
import type {
  CellProps,
  ColumnProps,
  RowProps,
  TableBodyProps,
  TableHeaderProps,
  TableProps,
} from 'react-aria-components';

import { cn } from '@/shared/lib/cn';

export const Table = React.forwardRef<
  HTMLTableElement,
  TableProps & { className?: string }
>(({ className, ...props }, ref) => (
  <div className="relative w-full">
    <AriaTable
      ref={ref}
      className={cn('w-full caption-bottom text-sm outline-none', className)}
      {...props}
    />
  </div>
));
Table.displayName = 'Table';

export const TableHeader = <T extends object>({
  className,
  ...props
}: TableHeaderProps<T> & { className?: string }) => (
  <AriaTableHeader
    className={cn('sticky top-0 z-10', className)}
    {...props}
  />
);
TableHeader.displayName = 'TableHeader';

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  ColumnProps & { className?: string; children?: React.ReactNode }
>(({ className, ...props }, ref) => (
  <Column
    ref={ref}
    className={cn(
      'h-11 bg-surface px-4 text-left align-middle text-xs font-medium text-subtle',
      'whitespace-nowrap outline-none',
      'after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border after:content-[""]',
      '[&:has([role=checkbox])]:pr-0',
      className,
    )}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

export const TableBody = <T extends object>({
  className,
  ...props
}: TableBodyProps<T> & { className?: string }) => (
  <AriaTableBody
    className={cn('[&_tr:last-child]:border-0', className)}
    {...props}
  />
);
TableBody.displayName = 'TableBody';

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  RowProps<object> & { className?: string }
>(({ className, ...props }, ref) => (
  <Row
    ref={ref}
    className={cn(
      'border-b border-border-soft transition-colors outline-none',
      'hover:bg-surface-inset',
      'focus-visible:outline-2 focus-visible:outline-primary',
      'data-[selected=true]:bg-primary-light',
      '[&_td:first-child]:pl-4 [&_td:last-child]:pr-4',
      className,
    )}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  CellProps & { className?: string; children?: React.ReactNode }
>(({ className, ...props }, ref) => (
  <Cell
    ref={ref}
    className={cn(
      'px-4 py-3 align-middle text-sm text-secondary outline-none',
      '[&:has([role=checkbox])]:pr-0',
      className,
    )}
    {...props}
  />
));
TableCell.displayName = 'TableCell';
