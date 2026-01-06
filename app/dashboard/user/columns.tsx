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

// Define your actual user type from Supabase
export type UserProfile = {
  id: string;
  full_name: string;
  nip: string;
  status: string;
  role: string[]; // array of roles
  wilayah_tugas: string[]; // array of regions
  updated_at: string;
  email: string;
};

// Helper function to sort roles with admin first, then profiler
const sortRoles = (roles: string[]): string[] => {
  const roleOrder = ['admin', 'profiler'];
  return [...roles].sort((a, b) => {
    const aIndex = roleOrder.indexOf(a);
    const bIndex = roleOrder.indexOf(b);
    
    // If both are in the predefined order
    if (aIndex !== -1 && bIndex !== -1) {
      return aIndex - bIndex;
    }
    
    // If only one is in the predefined order, it comes first
    if (aIndex !== -1) return -1;
    if (bIndex !== -1) return 1;
    
    // If neither are in the predefined order, sort alphabetically
    return a.localeCompare(b);
  });
};

// Helper function to sort wilayah tugas in ascending order
const sortWilayahTugas = (wilayah: string[]): string[] => {
  return [...wilayah].sort((a, b) => {
    // Convert to numbers if possible for numeric sorting
    const aNum = parseInt(a.replace(/[^\d]/g, ''), 10);
    const bNum = parseInt(b.replace(/[^\d]/g, ''), 10);
    
    // If both can be parsed as numbers, compare numerically
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return aNum - bNum;
    }
    
    // Otherwise sort alphabetically
    return a.localeCompare(b);
  });
};

export const getColumns = (onEdit: (user: UserProfile) => void): ColumnDef<UserProfile>[] => [
  {
    accessorKey: "full_name",
    header: "Full Name",
    enableSorting: true,
  },
  {
    accessorKey: "email",
    header: "Email",
    enableSorting: true,
  },
  {
    accessorKey: "nip",
    header: "NIP",
    enableSorting: true,
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: true,
  },
  {
    accessorKey: "role",
    header: "Role(s)",
    cell: ({ row }) => {
      const roles = row.original.role || [];
      const sortedRoles = sortRoles(roles);
      
      if (sortedRoles.length === 0) return <span className="text-muted-foreground">-</span>;
      
      return (
        <div className="flex flex-wrap gap-1">
          {sortedRoles.map((role, i) => {
            // Determine color based on role
            let bgColor = "bg-secondary";
            let textColor = "text-secondary-foreground";
            let borderColor = "border-border";
            
            if (role.toLowerCase() === 'admin') {
              bgColor = "bg-red-100 dark:bg-red-900/30";
              textColor = "text-red-800 dark:text-red-300";
              borderColor = "border-red-200 dark:border-red-800";
            } else if (role.toLowerCase().includes('profiler')) {
              bgColor = "bg-blue-100 dark:bg-blue-900/30";
              textColor = "text-blue-800 dark:text-blue-300";
              borderColor = "border-blue-200 dark:border-blue-800";
            } else if (role.toLowerCase() === 'superadmin' || role.toLowerCase() === 'super admin') {
              bgColor = "bg-purple-100 dark:bg-purple-900/30";
              textColor = "text-purple-800 dark:text-purple-300";
              borderColor = "border-purple-200 dark:border-purple-800";
            } else if (role.toLowerCase() === 'editor' || role.toLowerCase() === 'pemeriksa') {
              bgColor = "bg-green-100 dark:bg-green-900/30";
              textColor = "text-green-800 dark:text-green-300";
              borderColor = "border-green-200 dark:border-green-800";
            } else if (role.toLowerCase() === 'viewer' || role.toLowerCase() === 'pengamat') {
              bgColor = "bg-yellow-100 dark:bg-yellow-900/30";
              textColor = "text-yellow-800 dark:text-yellow-300";
              borderColor = "border-yellow-200 dark:border-yellow-800";
            }
            
            return (
              <span
                key={i}
                className={`px-2 py-1 text-xs rounded-md border ${bgColor} ${textColor} ${borderColor}`}
              >
                {role}
              </span>
            );
          })}
        </div>
      );
    },
  },
  {
    accessorKey: "wilayah_tugas",
    header: "Wilayah Tugas",
    cell: ({ row }) => {
      const wilayah = row.original.wilayah_tugas || [];
      const sortedWilayah = sortWilayahTugas(wilayah);
      
      if (sortedWilayah.length === 0) return <span className="text-muted-foreground">-</span>;

      return (
        <div className="flex flex-wrap gap-1">
          {sortedWilayah.map((w, i) => (
            <span
              key={i}
              className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded-md border font-mono"
            >
              {w}
            </span>
          ))}
        </div>
      );
    },
  },
  {
    accessorKey: "updated_at",
    header: "Last Updated",
    enableSorting: true,
    cell: ({ row }) => {
      const d = new Date(row.original.updated_at);
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();
      const hours = d.getHours().toString().padStart(2, '0');
      const minutes = d.getMinutes().toString().padStart(2, '0');
      const seconds = d.getSeconds().toString().padStart(2, '0');
      
      return `${day}/${month}/${year}, ${hours}.${minutes}.${seconds}`;
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const user = row.original;
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit?.(user)}>
              Edit User
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];