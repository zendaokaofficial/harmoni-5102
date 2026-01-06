"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getColumns, UserProfile } from "./columns";
import { DataTable } from "./data-table";
import { EditUserDialog } from "./edit-table";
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

async function getUserProfiles(): Promise<UserProfile[]> {
  const supabase = createClient();
  const { data } = await supabase.from("profiles").select("*");
  return (data ?? []) as UserProfile[];
}

export default function UserManagementPage() {
  const [open, setOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [data, setData] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const handleEdit = (user: UserProfile) => {
    setSelectedUser(user);
    setOpen(true);
  };

  const fetchData = async () => {
    setIsLoading(true);
    const profiles = await getUserProfiles();
    profiles.sort((a, b) => a.id.localeCompare(b.id));
    setData([...profiles]); // ✅ array baru
    setIsLoading(false);
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchData();
    });
  }, []);

  return (
    <>
      <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="/dashboard">Building Your Application</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>User Management</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="bg-background p-6 rounded-xl border">
          <h1 className="text-2xl font-bold mb-4">User Management</h1>
          {/* ✅ Tambahkan key stabil */}
          <DataTable
            key="user-management-table"
            columns={getColumns(handleEdit)}
            data={data}
            meta={{ onEdit: handleEdit }}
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

      {selectedUser && (
        <EditUserDialog
          user={selectedUser}
          open={open}
          onOpenChange={setOpen}
          onSuccess={fetchData}
        />
      )}
    </>
  );
}
