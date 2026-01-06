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

export type Usaha = {
  id: string;
  idsbr?: string | null;
  sumber?: string | null;
  nama_usaha?: string | null;
  alamat?: string | null;
  kdprov?: string | null;
  kdkab?: string | null;
  kdkec?: string | null;
  kddesa?: string | null;
  kdsls?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status_keberadaan_usaha?: string | null;
  kegiatan_usaha?: string | null;
  sumber_profiling?: string | null;
  catatan?: string | null;
  omzet?: string | null;
  badan_hukum?: string | null;
  jaringan_usaha?: string | null;
  respon?: string | null;
  nama_cp?: string | null;
  nomor_cp?: string | null;
  created_at?: string | null;
  updated_at?: string | null;

  survei: Array<{
    survei_slug: string;
    nama_mitra: string;
  }> | null;
};

export const getColumns = (onEdit?: (u: Usaha) => void): ColumnDef<Usaha>[] => [
  { accessorKey: "idsbr", header: "IDSBR"},
  {
    accessorKey: "nama_usaha",
    header: "Nama Usaha",
    enableSorting: true,
    cell: ({ row }) => {
      const name = row.original.nama_usaha;
      const sumber = row.original.sumber;
      if (!name) return "-";

      const wrapClass = "max-w-[48ch] wrap-break-word whitespace-normal";

      if (sumber === "scraping-v2") {
        const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}`;
        return (
          <a href={url} target="_blank" rel="noopener noreferrer" className={`text-blue-600 hover:underline inline-block ${wrapClass}`} title="Search on Google Maps">
            {name}
          </a>
        );
      }

      return <div className={wrapClass}>{name}</div>;
    },
  },
  {
    accessorKey: "status_keberadaan_usaha",
    header: "Status",
    cell: ({ row }) => {
      const s = (row.original.status_keberadaan_usaha || "").toString().toLowerCase();

      const badgeBase = "inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border";

      if (s.includes("aktif")) {
        return <span className={`${badgeBase} bg-green-100 text-green-800 border-green-200`}>Aktif</span>;
      }

      if (s.includes("tutup")) {
        return <span className={`${badgeBase} bg-red-100 text-red-800 border-red-200`}>Tutup</span>;
      }

      if (s.includes("pindah")) {
        return <span className={`${badgeBase} bg-amber-100 text-amber-800 border-amber-200`}>Pindah</span>;
      }

      if (s.includes("tidak") || s.includes("ditemukan")) {
        return <span className={`${badgeBase} bg-yellow-100 text-yellow-800 border-yellow-200`}>Tidak Ditemukan</span>;
      }

      // Undefined / fallback
      return <span className={`${badgeBase} bg-white text-gray-700 border-gray-200`}>Undefined</span>;
    },
  },
  { accessorKey: "sumber", header: "Sumber Data" },
  {
    accessorKey: "alamat",
    header: "Alamat",
    cell: ({ row }) => (
      <div className="max-w-[48ch] wrap-break-word whitespace-normal">
        {row.original.alamat ?? "-"}
      </div>
    ),
  },
  { accessorKey: "kdkec", header: "Kecamatan" },
  { accessorKey: "kddesa", header: "Desa" },
  { accessorKey: "kdsls", header: "SLS" },
  {
    id: "latlong",
    header: "Lat, Long",
    cell: ({ row }) => {
      const lat = row.original.latitude;
      const lng = row.original.longitude;
      if (lat == null && lng == null) return "-";

      // If both coords exist, render a clickable Google Maps link
      if (lat != null && lng != null) {
        const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
        return (
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
            {`${lat}, ${lng}`}
          </a>
        );
      }

      // Fallback: show available values without linking
      return `${lat ?? "-"}, ${lng ?? "-"}`;
    },
  },
  {
    accessorKey: "updated_at",
    header: "Terakhir Diupdate",
    enableSorting: true,
    cell: ({ row }) => {
      const v = row.original.updated_at;
      if (!v) return "-";
      const d = new Date(v);
      return d.toLocaleString();
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const usaha = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => {
              if (onEdit) onEdit(usaha); else alert('Edit action not available');
            }}>
              Edit
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];