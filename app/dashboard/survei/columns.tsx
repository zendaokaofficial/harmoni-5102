"use client";

import { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type Survei = {
  id: string;
  nama_tim: string;
  nama_survei: string;
  periode: string;
  slug?: string;
};

export const getColumns = (onEdit?: (s: Survei) => void): ColumnDef<Survei>[] => [
  { accessorKey: "nama_tim", header: "Nama Tim", enableSorting: true },
  { accessorKey: "nama_survei", header: "Nama Survei", enableSorting: true },
  { accessorKey: "periode", header: "Periode", enableSorting: true },
  { accessorKey: "slug", header: "Slug", cell: ({ row }) => <code className="text-sm">{row.original.slug}</code> },
  {
    id: "actions",
    cell: ({ row }) => {
      const item = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit?.(item)}>
              Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];