"use client"

import { useState, useMemo, useCallback, useEffect } from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { supabase } from "@/lib/supabaseClient"
import { Skeleton } from "@/components/ui/skeleton"

/* ================= TYPES ================= */
interface SLS {
  kdprov: string
  kdkab: string
  kdkec: string
  kddesa: string
  kdsls: string
  usaha_wilkerstat: number
  usaha_aktif_profiling: number
  usaha_undefined: number
}

interface Desa {
  kdprov: string
  kdkab: string
  kdkec: string
  kddesa: string
  usaha_wilkerstat: number
  usaha_aktif_profiling: number
  usaha_undefined: number
}

interface Kecamatan {
  kdprov: string
  kdkab: string
  kdkec: string
  usaha_wilkerstat: number
  usaha_aktif_profiling: number
  usaha_undefined: number
}

interface CardData {
  usaha_wilkerstat: number
  usaha_aktif_profiling: number
  usaha_undefined: number
}

interface ChartDataItem {
  name: string
  "Usaha Aktif (Wilkerstat)": number
  "Usaha Aktif (Profiling)": number
}

/* ================= CONSTANTS ================= */
const KD_PROV = "[51] BALI"
const KD_KAB = "[02] TABANAN"
const ALL_VALUE = "all"

/* ================= COMPONENT ================= */
export default function DashboardPage() {
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>(ALL_VALUE)
  const [selectedDesa, setSelectedDesa] = useState<string>(ALL_VALUE)
  const [kecamatanData, setKecamatanData] = useState<Kecamatan[]>([])
  const [desaData, setDesaData] = useState<Desa[]>([])
  const [slsData, setSlsData] = useState<SLS[]>([])
  const [loading, setLoading] = useState({
    kecamatan: true,
    desa: false,
    sls: false
  })

  /* ================= FETCH DATA ================= */
  useEffect(() => {
    const fetchKecamatanData = async () => {
      setLoading(prev => ({ ...prev, kecamatan: true }))
      try {
        const { data, error } = await supabase
          .from('v_usaha_kecamatan')
          .select('*')
          .eq('kdprov', KD_PROV)
          .eq('kdkab', KD_KAB)
          .order('kdkec')
        
        if (error) throw error
        setKecamatanData(data || [])
      } catch (error) {
        console.error('Error fetching kecamatan data:', error)
      } finally {
        setLoading(prev => ({ ...prev, kecamatan: false }))
      }
    }

    fetchKecamatanData()
  }, [])

  useEffect(() => {
    const fetchDesaData = async () => {
      if (selectedKecamatan === ALL_VALUE) {
        setDesaData([])
        return
      }

      setLoading(prev => ({ ...prev, desa: true }))
      try {
        const { data, error } = await supabase
          .from('v_usaha_desa')
          .select('*')
          .eq('kdprov', KD_PROV)
          .eq('kdkab', KD_KAB)
          .eq('kdkec', selectedKecamatan)
          .order('kddesa')
        
        if (error) throw error
        setDesaData(data || [])
      } catch (error) {
        console.error('Error fetching desa data:', error)
      } finally {
        setLoading(prev => ({ ...prev, desa: false }))
      }
    }

    fetchDesaData()
  }, [selectedKecamatan])

  useEffect(() => {
    const fetchSlsData = async () => {
      if (selectedDesa === ALL_VALUE || selectedKecamatan === ALL_VALUE) {
        setSlsData([])
        return
      }

      setLoading(prev => ({ ...prev, sls: true }))
      try {
        const { data, error } = await supabase
          .from('v_usaha_sls')
          .select('*')
          .eq('kdprov', KD_PROV)
          .eq('kdkab', KD_KAB)
          .eq('kdkec', selectedKecamatan)
          .eq('kddesa', selectedDesa)
          .order('kdsls')
        
        if (error) throw error
        setSlsData(data || [])
      } catch (error) {
        console.error('Error fetching SLS data:', error)
      } finally {
        setLoading(prev => ({ ...prev, sls: false }))
      }
    }

    fetchSlsData()
  }, [selectedKecamatan, selectedDesa])

  /* ================= HANDLERS ================= */
  const handleKecamatanChange = useCallback((value: string) => {
    setSelectedKecamatan(value)
    setSelectedDesa(ALL_VALUE)
    setDesaData([])
    setSlsData([])
  }, [])

  const resetFilters = useCallback(() => {
    setSelectedKecamatan(ALL_VALUE)
    setSelectedDesa(ALL_VALUE)
    setDesaData([])
    setSlsData([])
  }, [])

  /* ================= FORMATTERS ================= */
  const formatNumber = useCallback(
    (num: number) => num.toLocaleString("id-ID"),
    []
  )

  /* ================= COMPUTED DATA ================= */
  const kabupatenData = useMemo<CardData>(() => {
    if (kecamatanData.length === 0) {
      return { usaha_wilkerstat: 0, usaha_aktif_profiling: 0, usaha_undefined: 0 }
    }

    return kecamatanData.reduce((acc, kec) => ({
      usaha_wilkerstat: acc.usaha_wilkerstat + (kec.usaha_wilkerstat || 0),
      usaha_aktif_profiling: acc.usaha_aktif_profiling + (kec.usaha_aktif_profiling || 0),
      usaha_undefined: acc.usaha_undefined + (kec.usaha_undefined || 0)
    }), { usaha_wilkerstat: 0, usaha_aktif_profiling: 0, usaha_undefined: 0 })
  }, [kecamatanData])

  const cardData = useMemo<CardData>(() => {
    if (selectedKecamatan === ALL_VALUE) {
      return kabupatenData
    }

    if (selectedDesa === ALL_VALUE) {
      const kecamatan = kecamatanData.find(k => k.kdkec === selectedKecamatan)
      return kecamatan || { usaha_wilkerstat: 0, usaha_aktif_profiling: 0, usaha_undefined: 0 }
    }

    const desa = desaData.find(d => d.kddesa === selectedDesa)
    return desa || { usaha_wilkerstat: 0, usaha_aktif_profiling: 0, usaha_undefined: 0 }
  }, [selectedKecamatan, selectedDesa, kabupatenData, kecamatanData, desaData])

  const chartData = useMemo<ChartDataItem[]>(() => {
    if (selectedKecamatan === ALL_VALUE) {
      return kecamatanData.map(k => ({
        name: k.kdkec, // Hanya kode kecamatan
        "Usaha Aktif (Wilkerstat)": k.usaha_wilkerstat || 0,
        "Usaha Aktif (Profiling)": k.usaha_aktif_profiling || 0,
      }))
    }

    if (selectedDesa === ALL_VALUE) {
      return desaData.map(d => ({
        name: d.kddesa, // Hanya kode desa
        "Usaha Aktif (Wilkerstat)": d.usaha_wilkerstat || 0,
        "Usaha Aktif (Profiling)": d.usaha_aktif_profiling || 0,
      }))
    }

    return slsData.map(s => ({
      name: s.kdsls, // Hanya kode SLS
      "Usaha Aktif (Wilkerstat)": s.usaha_wilkerstat || 0,
      "Usaha Aktif (Profiling)": s.usaha_aktif_profiling || 0,
    }))
  }, [selectedKecamatan, selectedDesa, kecamatanData, desaData, slsData])

  const chartTitle =
    selectedKecamatan === ALL_VALUE
      ? "Data per Kecamatan"
      : selectedDesa === ALL_VALUE
      ? "Data per Desa"
      : "Data per SLS"

  // Hitung tinggi chart berdasarkan jumlah data
  const chartHeight = useMemo(() => {
    const dataLength = chartData.length
    const baseHeight = 400 // Minimum height
    const perItemHeight = 25 // Height per data item
    const calculatedHeight = baseHeight + (dataLength * perItemHeight)
    
    // Maksimal 800px, minimal 400px
    return Math.min(800, Math.max(baseHeight, calculatedHeight))
  }, [chartData.length])

  /* ================= RENDER LOADING ================= */
  if (loading.kecamatan) {
    return (
      <SidebarInset>
        <header className="flex h-16 items-center gap-2 px-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <Skeleton className="h-6 w-48" />
        </header>
        
        <div className="p-4 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Skeleton className="h-10 w-full md:w-64" />
            <Skeleton className="h-10 w-full md:w-64" />
            <Skeleton className="h-10 w-32" />
          </div>
          
          <div className="grid gap-4 md:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-32" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
          
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[400px] w-full" />
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    )
  }

  return (
    <SidebarInset>
      {/* HEADER */}
      <header className="flex h-16 items-center gap-2 px-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="#">Beranda</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      {/* FILTER */}
      <div className="p-4 pb-0">
        <div className="flex flex-col md:flex-row gap-4 p-4 border rounded-lg bg-card">
          <Select 
            value={selectedKecamatan} 
            onValueChange={handleKecamatanChange}
            disabled={loading.kecamatan}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih Kecamatan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Semua Kecamatan</SelectItem>
              {kecamatanData.map((k) => (
                <SelectItem key={k.kdkec} value={k.kdkec}>
                  {k.kdkec} {/* Hanya kode */}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedDesa}
            onValueChange={setSelectedDesa}
            disabled={selectedKecamatan === ALL_VALUE || loading.desa}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih Desa" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Semua Desa</SelectItem>
              {desaData.map((d) => (
                <SelectItem key={d.kddesa} value={d.kddesa}>
                  {d.kddesa} {/* Hanya kode */}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={resetFilters}>
            Reset Filter
          </Button>
        </div>
      </div>

      {/* STATS CARDS */}
      <div className="p-4 pt-0 mt-4">
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Usaha Aktif (Wilkerstat)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(cardData.usaha_wilkerstat || 0)}
              </div>
              {selectedKecamatan === ALL_VALUE && (
                <p className="text-xs text-muted-foreground mt-1">
                  Total dari {kecamatanData.length} kecamatan
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Usaha Aktif (Profiling)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(cardData.usaha_aktif_profiling || 0)}
              </div>
              {selectedKecamatan === ALL_VALUE && kecamatanData.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {((cardData.usaha_aktif_profiling / cardData.usaha_wilkerstat) * 100).toFixed(1)}% dari Wilkerstat
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">
                Undefined
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(cardData.usaha_undefined || 0)}
              </div>
              {selectedKecamatan === ALL_VALUE && kecamatanData.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {((cardData.usaha_undefined / cardData.usaha_wilkerstat) * 100).toFixed(1)}% dari Wilkerstat
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* CHART */}
      <div className="p-4 pt-0">
        <Card className="mt-4">
          <CardHeader>
            <CardTitle>{chartTitle}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Menampilkan {chartData.length} data
            </p>
          </CardHeader>
          <CardContent>
            <div style={{ height: `${chartHeight}px` }} className="w-full">
              {loading.desa || loading.sls ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-2 text-sm text-muted-foreground">Memuat data...</p>
                  </div>
                </div>
              ) : chartData.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <p className="text-muted-foreground">Tidak ada data untuk ditampilkan</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={chartData}
                    margin={{ top: 20, right: 30, left: 60, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis 
                      type="number" 
                      tickFormatter={formatNumber}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={50}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value, name) => [
                        formatNumber(Number(value)),
                        name,
                      ]}
                      labelFormatter={(label) => `Kode: ${label}`}
                    />
                    <Legend />
                    <Bar
                      dataKey="Usaha Aktif (Wilkerstat)"
                      fill="#8884d8"
                      name="Usaha Aktif (Wilkerstat)"
                    />
                    <Bar
                      dataKey="Usaha Aktif (Profiling)"
                      fill="#82ca9d"
                      name="Usaha Aktif (Profiling)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </SidebarInset>
  )
}