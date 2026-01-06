"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { getColumns, Survei } from "./columns";
import { DataTable } from "./data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
import { Plus } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";


function generateSlug(nama_tim: string, nama_survei: string, periode: string) {
  const raw = `${nama_tim}-${nama_survei}-${periode}`;
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

async function getSurvei(): Promise<Survei[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("survei")
    .select("id, nama_tim, nama_survei, periode");

  const items = (data ?? []) as Array<{ id: number | string; nama_tim?: string | null; nama_survei?: string | null; periode?: string | null }>;

  return items.map((r) => ({
    id: String(r.id),
    nama_tim: r.nama_tim ?? "",
    nama_survei: r.nama_survei ?? "",
    periode: r.periode ?? "",
    slug: generateSlug(r.nama_tim ?? "", r.nama_survei ?? "", r.periode ?? ""),
  }));
}

export default function SurveiPage() {
  const [data, setData] = useState<Survei[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  // New-survey creation state
  const [newNamaTim, setNewNamaTim] = useState("");
  const [newNamaSurvei, setNewNamaSurvei] = useState("");
  const [newPeriode, setNewPeriode] = useState("");
  const [isAddingSurvei, setIsAddingSurvei] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    const rows = await getSurvei();
    rows.sort((a, b) => a.id.localeCompare(b.id));
    setData([...rows]);
    setIsLoading(false);
  };

  // Insert a new survei into Supabase, then refresh list
  const addSurvei = async () => {
    // Validasi input
    if (!newNamaTim.trim()) {
      setAddError("Nama tim wajib diisi");
      return;
    }
    if (!newNamaSurvei.trim()) {
      setAddError("Nama survei wajib diisi");
      return;
    }
    if (!newPeriode.trim()) {
      setAddError("Periode wajib diisi");
      return;
    }

    setIsAddingSurvei(true);
    setAddError(null);
    setAddSuccess(null);

    try {
      const sup = createClient();
      const slug = generateSlug(newNamaTim.trim(), newNamaSurvei.trim(), newPeriode.trim());
      
      // Cek apakah survei dengan slug yang sama sudah ada
      const { data: existingData } = await sup
        .from("survei")
        .select("id")
        .eq("slug", slug)
        .single();

      if (existingData) {
        throw new Error("Survei dengan nama tim, nama survei, dan periode yang sama sudah ada");
      }

      const { error } = await sup
        .from("survei")
        .insert({ 
          nama_tim: newNamaTim.trim(), 
          nama_survei: newNamaSurvei.trim(), 
          periode: newPeriode.trim(), 
          slug 
        })
        .select()
        .single();

      if (error) throw error;

      // Reset form
      setNewNamaTim("");
      setNewNamaSurvei("");
      setNewPeriode("");
      
      // Tampilkan pesan sukses
      setAddSuccess("Survei berhasil ditambahkan!");
      
      // Tunggu 2 detik sebelum tutup modal dan refresh data
      setTimeout(async () => {
        setAddDialogOpen(false);
        setAddSuccess(null);
        await fetchData();
      }, 1500);

    } catch (err) {
      console.error("Gagal menambah survei:", err);
      const message = err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan data";
      setAddError(message);
    } finally {
      setIsAddingSurvei(false);
    }
  };

  const handleDialogOpen = (open: boolean) => {
    setAddDialogOpen(open);
    if (!open) {
      // Reset form saat modal ditutup
      setNewNamaTim("");
      setNewNamaSurvei("");
      setNewPeriode("");
      setAddError(null);
      setAddSuccess(null);
    }
  };

  useEffect(() => {
    fetchData();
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
                <BreadcrumbPage>Survei</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <div className="bg-background p-6 rounded-xl border">
          {/* Header dengan tombol Tambah Survei */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold">Daftar Survei</h1>
              <p className="text-gray-500 text-sm mt-1">
                Kelola semua survei dalam satu tempat
              </p>
            </div>
            <Button
              onClick={() => setAddDialogOpen(true)}
              className="flex items-center gap-2 w-full sm:w-auto"
            >
              <Plus size={18} />
              Tambah Survei
            </Button>
          </div>

          {/* Modal untuk Tambah Survei */}
          <Dialog open={addDialogOpen} onOpenChange={handleDialogOpen}>
            <DialogContent className="sm:max-w-[500px]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  addSurvei();
                }}
              >
                <DialogHeader>
                  <DialogTitle>Tambah Survei Baru</DialogTitle>
                </DialogHeader>

                <div className="grid gap-5 py-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="nama_tim" className="text-sm font-medium">
                        Nama Tim
                      </Label>
                      <span className="text-xs text-red-500">*wajib</span>
                    </div>
                    <Select
                      value={newNamaTim}
                      onValueChange={setNewNamaTim}
                      disabled={isAddingSurvei}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Pilih Nama Tim" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Produksi">Produksi</SelectItem>
                        <SelectItem value="Distribusi">Distribusi</SelectItem>
                        <SelectItem value="Harga">Harga</SelectItem>
                        <SelectItem value="Sosial">Sosial</SelectItem>
                        <SelectItem value="Neraca">Neraca</SelectItem>
                        <SelectItem value="IPDS">IPDS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor="nama_survei"
                        className="text-sm font-medium"
                      >
                        Nama Survei
                      </Label>
                      <span className="text-xs text-red-500">*wajib</span>
                    </div>
                    <Input
                      id="nama_survei"
                      placeholder="Contoh: Survei Kepuasan Pelanggan"
                      value={newNamaSurvei}
                      onChange={(e) => setNewNamaSurvei(e.target.value)}
                      disabled={isAddingSurvei}
                      className="h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="periode" className="text-sm font-medium">
                        Periode
                      </Label>
                      <span className="text-xs text-red-500">*wajib</span>
                    </div>
                    <Input
                      id="periode"
                      placeholder="Contoh: Q1-2024, Semester 1 2024"
                      value={newPeriode}
                      onChange={(e) => setNewPeriode(e.target.value)}
                      disabled={isAddingSurvei}
                      className="h-10"
                    />
                    <p className="text-xs text-gray-500">
                      Gunakan format yang konsisten seperti: Q1-2024, Semester 1
                      2024, atau Tahun 2024
                    </p>
                  </div>

                  {/* Preview Slug */}
                  {newNamaTim && newNamaSurvei && newPeriode && (
                    <div className="p-3 bg-gray-50 rounded-md border space-y-2">
                      <Label className="text-sm font-medium">
                        Preview URL Slug:
                      </Label>
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-white p-2 rounded border flex-1 overflow-x-auto">
                          {generateSlug(newNamaTim, newNamaSurvei, newPeriode)}
                        </code>
                      </div>
                      <p className="text-xs text-gray-500">
                        Slug ini akan digunakan untuk URL survei Anda
                      </p>
                    </div>
                  )}

                  {/* Status Messages */}
                  {addError && (
                    <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md border border-red-200 flex items-start gap-2">
                      <div className="flex-1">
                        <strong className="font-medium">Error:</strong>{" "}
                        {addError}
                      </div>
                    </div>
                  )}

                  {addSuccess && (
                    <div className="p-3 text-sm text-green-600 bg-green-50 rounded-md border border-green-200 flex items-center gap-2">
                      <div className="flex-1">
                        <strong className="font-medium">Sukses!</strong>{" "}
                        {addSuccess}
                      </div>
                    </div>
                  )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setAddDialogOpen(false)}
                    disabled={isAddingSurvei}
                  >
                    Batal
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      isAddingSurvei ||
                      !newNamaTim.trim() ||
                      !newNamaSurvei.trim() ||
                      !newPeriode.trim()
                    }
                    className="min-w-[100px]"
                  >
                    {isAddingSurvei ? (
                      <>
                        <span className="animate-spin mr-2 inline-block">
                          ⟳
                        </span>
                        Menyimpan...
                      </>
                    ) : (
                      "Simpan Survei"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Tabel Data Survei */}
          <DataTable
            key="survei-table"
            columns={getColumns()}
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

          {/* Info Footer */}
          {data.length > 0 && (
            <div className="mt-4 pt-4 border-t text-sm text-gray-500">
              <p>
                Total <strong>{data.length}</strong> survei ditemukan. Klik pada
                setiap baris untuk melihat detail survei.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}