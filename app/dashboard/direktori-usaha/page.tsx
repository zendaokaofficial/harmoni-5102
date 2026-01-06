"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getColumns, Usaha } from "./columns";
import { DataTable } from "./data-table";
import { EditUsahaDialog } from "./edit-usaha-dialog";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { SortingState, ColumnFiltersState } from "@tanstack/react-table";

async function getUsaha(kdkecList?: string[]): Promise<Usaha[]> {
  const supabase = createClient();

  let query = supabase
    .from("usaha")
    .select("*")
    .order("id", { ascending: false });

  if (kdkecList && kdkecList.length > 0) {
    // apply IN filter on kdkec using values from profile
    query = query.in("kdkec", kdkecList);
  }

  const { data } = await query;
  return (data ?? []) as Usaha[];
}

export default function DirektoriUsahaPage() {
  const [data, setData] = useState<Usaha[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUsaha, setSelectedUsaha] = useState<Usaha | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  // SIMPAN KDKEC LIST DI STATE
  const [userKdkecList, setUserKdkecList] = useState<string[]>([]);

  const fetchData = async (kdkecList?: string[]) => {
    setIsLoading(true);
    const rows = await getUsaha(kdkecList);
    rows.sort((a, b) => (a.nama_usaha ?? "").localeCompare(b.nama_usaha ?? ""));
    setData([...rows]);
    setIsLoading(false);
  };

  const handleEdit = (u: Usaha) => {
    setSelectedUsaha(u);
    setEditOpen(true);
  };

  // FUNCTION UNTUK REFETCH DATA DENGAN FILTER USER
  const refetchWithUserFilter = () => {
    if (userKdkecList.length > 0) {
      fetchData(userKdkecList);
    } else {
      fetchData();
    }
  };

  useEffect(() => {
    Promise.resolve().then(async () => {
      const supabase = createClient();

      // fetch authenticated user and profile
      const { data } = await supabase.auth.getUser();
      const user = data?.user;

      if (!user) {
        // unauthenticated: fetch all
        fetchData();
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("wilayah_tugas")
        .eq("id", user.id)
        .single();

      const wilayah: string[] = (profile?.wilayah_tugas as string[]) ?? [];

      // Use raw array entries directly (trimmed) and also include numeric codes if present
      const rawItems = Array.from(
        new Set(wilayah.map((w) => String(w).trim()).filter(Boolean))
      );
      const numericItems = rawItems
        .map((w) => {
          const m = w.match(/(\d{2,})/);
          return m ? m[1] : null;
        })
        .filter(Boolean) as string[];

      const kdkecList = Array.from(new Set([...rawItems, ...numericItems]));
      // SIMPAN KE STATE
      setUserKdkecList(kdkecList);

      if (kdkecList.length > 0) {
        fetchData(kdkecList);
      } else {
        fetchData();
      }
    });
  }, []);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator
            orientation="vertical"
            className="mr-2 data-[orientation=vertical]:h-4"
          />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/dashboard">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Direktori Usaha</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="bg-background p-6 rounded-xl border">
          <h1 className="text-2xl font-bold mb-4">Direktori Usaha</h1>
          <DataTable
            key="direktori-usaha-table"
            columns={getColumns(handleEdit)}
            data={data}
            isLoading={isLoading}
            pagination={pagination}
            onPaginationChange={setPagination}
            sorting={sorting}
            onSortingChange={setSorting}
            columnFilters={columnFilters}
            onColumnFiltersChange={setColumnFilters}
            globalFilter={globalFilter}
            onGlobalFilterChange={setGlobalFilter}
          />
        </div>
      </div>

      {/* Edit dialog */}
      <EditUsahaDialog
        usaha={selectedUsaha}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSuccess={refetchWithUserFilter}
      />
    </>
  );
}
