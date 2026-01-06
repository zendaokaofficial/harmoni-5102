"use client";

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/utils/supabase/client";
import { Usaha } from "./columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface WilayahData {
  kdprov: string;
  kdkab: string;
  kdkec: string;
  kddesa: string;
  kdsls: string;
}

interface SurveiData {
  slug: string;
  nama_survei?: string;
}

interface SurveiItem {
  survei_slug: string;
  nama_mitra: string;
}

interface EditUsahaDialogProps {
  usaha: Usaha | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

// Tipe untuk komponen Row
interface RowProps {
  label: string;
  children: React.ReactNode;
}

// Tipe untuk komponen SelectRow
interface SelectRowProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  disabled?: boolean;
}

// Opsi untuk dropdown
const OMZET_OPTIONS = [
  "< 5 juta",
  "5 juta - 100 juta", 
  "100 juta - 300 juta",
  "300 juta - 2.5 miliar",
  "2.5 miliar - 50 miliar",
  "> 50 miliar"
];

const BADAN_HUKUM_OPTIONS = [
  "PT Tbk.",
  "PT/NV",
  "PT Persero/PT Perseroan Daerah", 
  "Perseroan Perorangan",
  "Perum/Perumda",
  "Badan Usaha Luar Negeri",
  "BUM Desa",
  "Koperasi",
  "Yayasan",
  "Persekutuan Komanditer",
  "Persekutuan Firma (FA)",
  "Persekutuan Perdata (Maatschap)",
  "Kantor Perwakilan Luar Negeri", 
  "Dana Pensiun",
  "Badan Usaha Lainnya",
  "Bukan Badan Usaha"
];

const JARINGAN_USAHA_OPTIONS = ["tunggal", "cabang"];
const RESPON_OPTIONS = ["Mudah", "Sedang", "Sulit", "Tidak Respon"];

export function EditUsahaDialog({
  usaha,
  open,
  onOpenChange,
  onSuccess,
}: EditUsahaDialogProps) {
  const supabase = createClient();

  const [wilayahData, setWilayahData] = useState<WilayahData[]>([]);
  const [surveiData, setSurveiData] = useState<SurveiData[]>([]);
  const [isLoadingWilayah, setIsLoadingWilayah] = useState(false);
  const [isLoadingSurvei, setIsLoadingSurvei] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  /** INIT FLAG */
  const [isInit, setIsInit] = useState(true);

  /** FORM STATE */
  const [selectedStatus, setSelectedStatus] = useState("Undefined");
  const [selectedKdkec, setSelectedKdkec] = useState("");
  const [selectedKddesa, setSelectedKddesa] = useState("");
  const [selectedKdsls, setSelectedKdsls] = useState("");

  // State untuk 6 field baru
  const [omzet, setOmzet] = useState("");
  const [badanHukum, setBadanHukum] = useState("");
  const [jaringanUsaha, setJaringanUsaha] = useState("");
  const [respon, setRespon] = useState("");
  const [namaCp, setNamaCp] = useState("");
  const [nomorCp, setNomorCp] = useState("");

  // State untuk survei
  const [selectedSurveiSlug, setSelectedSurveiSlug] = useState("");
  const [surveiItems, setSurveiItems] = useState<SurveiItem[]>([]);

  const [latLocal, setLatLocal] = useState("");
  const [lngLocal, setLngLocal] = useState("");

  /** LOAD WILAYAH ONCE */
  useEffect(() => {
    const loadWilayah = async () => {
      setIsLoadingWilayah(true);
      try {
        const res = await fetch("/wilayah.json");
        const data = await res.json();
        setWilayahData(data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoadingWilayah(false);
      }
    };

    loadWilayah();
  }, []);

  /** LOAD SURVEI DATA */
  useEffect(() => {
    const loadSurvei = async () => {
      setIsLoadingSurvei(true);
      try {
        const { data, error } = await supabase
          .from("survei")
          .select("slug, nama_survei")
          .order("slug");
        
        if (error) throw error;
        setSurveiData(data || []);
      } catch (e) {
        console.error("Error loading survei:", e);
      } finally {
        setIsLoadingSurvei(false);
      }
    };

    if (open) {
      loadSurvei();
    }
  }, [open]);

  /** INIT FORM */
  useEffect(() => {
    if (!open || !usaha) return;

    setIsInit(true);

    setSelectedStatus(usaha.status_keberadaan_usaha ?? "Undefined");
    setSelectedKdkec(usaha.kdkec ?? "");
    setSelectedKddesa(usaha.kddesa ?? "");
    setSelectedKdsls(usaha.kdsls ?? "");

    // Inisialisasi 6 field baru
    setOmzet(usaha.omzet ?? "");
    setBadanHukum(usaha.badan_hukum ?? "");
    setJaringanUsaha(usaha.jaringan_usaha ?? "");
    setRespon(usaha.respon ?? "");
    setNamaCp(usaha.nama_cp ?? "");
    setNomorCp(usaha.nomor_cp ?? "");

    // Inisialisasi survei dari data usaha
    setSurveiItems(Array.isArray(usaha.survei) ? usaha.survei : []);

    setLatLocal(usaha.latitude != null ? String(usaha.latitude) : "");
    setLngLocal(usaha.longitude != null ? String(usaha.longitude) : "");

    setTimeout(() => setIsInit(false), 0);
  }, [open, usaha]);

  /** CASCADE RESET */
  useEffect(() => {
    if (isInit) return;
    setSelectedKddesa("");
    setSelectedKdsls("");
  }, [selectedKdkec]);

  useEffect(() => {
    if (isInit) return;
    setSelectedKdsls("");
  }, [selectedKddesa]);

  /** FUNGSI SURVEI */
  const addSurvei = () => {
    if (!selectedSurveiSlug) {
      alert("Pilih survei terlebih dahulu");
      return;
    }

    // Cek apakah sudah ada
    if (surveiItems.some(item => item.survei_slug === selectedSurveiSlug)) {
      alert("Survei ini sudah ditambahkan");
      return;
    }

    // Tambahkan ke list
    const newSurvei: SurveiItem = {
      survei_slug: selectedSurveiSlug,
      nama_mitra: ""
    };

    setSurveiItems(prev => [...prev, newSurvei]);
    setSelectedSurveiSlug("");
  };

  const removeSurvei = (slug: string) => {
    setSurveiItems(prev => prev.filter(item => item.survei_slug !== slug));
  };

  const updateMitra = (slug: string, newMitra: string) => {
    setSurveiItems(prev => 
      prev.map(item => 
        item.survei_slug === slug 
          ? { ...item, nama_mitra: newMitra } 
          : item
      )
    );
  };

  // Filter survei yang belum dipilih untuk dropdown
  const availableSurvei = surveiData.filter(
    survei => !surveiItems.some(item => item.survei_slug === survei.slug)
  );

  /** OPTIONS */
  const kecamatanOptions = useMemo(() => {
    const uniqueKecamatan = [...new Set(wilayahData.map((w) => w.kdkec))];
    
    if (usaha?.kdkec && !uniqueKecamatan.includes(usaha.kdkec)) {
      uniqueKecamatan.push(usaha.kdkec);
    }
    
    return uniqueKecamatan.sort();
  }, [wilayahData, usaha?.kdkec]);

  const desaOptions = useMemo(() => {
    if (!selectedKdkec) return [];
    
    const desaFromData = wilayahData
      .filter((w) => w.kdkec === selectedKdkec)
      .map((w) => w.kddesa)
      .filter((v, i, a) => a.indexOf(v) === i);
    
    if (usaha?.kdkec === selectedKdkec && usaha?.kddesa && !desaFromData.includes(usaha.kddesa)) {
      desaFromData.push(usaha.kddesa);
    }
    
    return desaFromData.sort();
  }, [wilayahData, selectedKdkec, usaha?.kdkec, usaha?.kddesa]);

  const slsOptions = useMemo(() => {
    if (!selectedKdkec || !selectedKddesa) return [];
    
    const slsFromData = wilayahData
      .filter((w) => w.kdkec === selectedKdkec && w.kddesa === selectedKddesa)
      .map((w) => w.kdsls)
      .filter((v, i, a) => a.indexOf(v) === i);
    
    if (
      usaha?.kdkec === selectedKdkec && 
      usaha?.kddesa === selectedKddesa && 
      usaha?.kdsls && 
      !slsFromData.includes(usaha.kdsls)
    ) {
      slsFromData.push(usaha.kdsls);
    }
    
    return slsFromData.sort();
  }, [wilayahData, selectedKdkec, selectedKddesa, usaha?.kdkec, usaha?.kddesa, usaha?.kdsls]);

  const sanitize = (v: string) =>
    v.replace(/,/g, ".").replace(/[^0-9.\-]/g, "");

  if (!usaha) return null;

  /** SUBMIT */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = new FormData(e.currentTarget);

    const payload: Partial<Usaha> = {
      nama_usaha: form.get("nama_usaha") as string || null,
      alamat: form.get("alamat") as string || null,
      status_keberadaan_usaha: selectedStatus || null,
      kdkec: selectedKdkec || null,
      kddesa: selectedKddesa || null,
      kdsls: selectedKdsls || null,
      sumber_profiling: form.get("sumber_profiling") as string || null,
      
      // 6 field baru
      omzet: omzet || null,
      badan_hukum: badanHukum || null,
      jaringan_usaha: jaringanUsaha || null,
      respon: respon || null,
      nama_cp: namaCp || null,
      nomor_cp: nomorCp || null,
      
      // Survei data
      survei: surveiItems.length > 0 ? surveiItems : null,
      
      catatan: form.get("catatan") as string || null,
      latitude: latLocal ? Number(sanitize(latLocal)) : null,
      longitude: lngLocal ? Number(sanitize(lngLocal)) : null,
    };

    const { error } = await supabase
      .from("usaha")
      .update(payload)
      .eq("id", usaha.id);

    setIsSubmitting(false);

    if (error) {
      alert("Gagal menyimpan");
      console.error(error);
    } else {
      onSuccess();
      onOpenChange(false);
    }
  };

  const latNum = Number(sanitize(latLocal));
  const lngNum = Number(sanitize(lngLocal));
  const validCoord = !isNaN(latNum) && !isNaN(lngNum);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit Usaha</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">

            {/* NAMA */}
            <Row label="Nama Usaha">
              <Input 
                name="nama_usaha" 
                defaultValue={usaha.nama_usaha ?? ""} 
                required 
              />
            </Row>

            {/* ALAMAT */}
            <Row label="Alamat">
              <textarea
                name="alamat"
                rows={3}
                defaultValue={usaha.alamat ?? ""}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </Row>

            {/* STATUS */}
            <Row label="Status">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["Aktif", "Tutup", "Pindah", "Tidak Ditemukan", "Undefined"].map(
                    (s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </Row>

            <SelectRow 
              label="Kecamatan" 
              value={selectedKdkec} 
              onChange={setSelectedKdkec} 
              options={kecamatanOptions} 
            />
            
            <SelectRow 
              label="Desa" 
              value={selectedKddesa} 
              onChange={setSelectedKddesa} 
              options={desaOptions} 
              disabled={!selectedKdkec} 
            />
            
            <SelectRow 
              label="SLS" 
              value={selectedKdsls} 
              onChange={setSelectedKdsls} 
              options={slsOptions} 
              disabled={!selectedKddesa} 
            />

            {/* LAT LONG */}
            <Row label="Latitude">
              <Input 
                value={latLocal} 
                onChange={(e) => setLatLocal(e.target.value)} 
                placeholder="Contoh: -8.4479496"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Gunakan titik (.) sebagai desimal
              </p>
            </Row>

            <Row label="Longitude">
              <Input 
                value={lngLocal} 
                onChange={(e) => setLngLocal(e.target.value)} 
                placeholder="Contoh: 115.0239435"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Gunakan titik (.) sebagai desimal
              </p>
            </Row>

            {/* MAP */}
            <Row label="Peta">
              {validCoord ? (
                <iframe
                  className="w-full h-48 rounded-md border"
                  src={`https://maps.google.com/maps?q=${latNum},${lngNum}&z=18&output=embed`}
                  title="Peta Lokasi"
                />
              ) : (
                <div className="h-48 flex items-center justify-center text-sm text-muted-foreground border rounded-md">
                  Masukkan latitude & longitude valid untuk melihat peta
                </div>
              )}
            </Row>

            {/* SUMBER */}
            <Row label="Sumber Profiling">
              <Input 
                name="sumber_profiling" 
                defaultValue={usaha.sumber_profiling ?? ""} 
              />
            </Row>

            {/* 6 KOLOM BARU */}
            
            {/* 1. Omzet */}
            <SelectRow 
              label="Omzet" 
              value={omzet} 
              onChange={setOmzet} 
              options={OMZET_OPTIONS} 
            />

            {/* 2. Badan Hukum */}
            <SelectRow 
              label="Badan Hukum" 
              value={badanHukum} 
              onChange={setBadanHukum} 
              options={BADAN_HUKUM_OPTIONS} 
            />

            {/* 3. Jaringan Usaha */}
            <SelectRow 
              label="Jaringan Usaha" 
              value={jaringanUsaha} 
              onChange={setJaringanUsaha} 
              options={JARINGAN_USAHA_OPTIONS} 
            />

            {/* 4. Respon */}
            <SelectRow 
              label="Respon" 
              value={respon} 
              onChange={setRespon} 
              options={RESPON_OPTIONS} 
            />

            {/* 5. Nama Kontak Person */}
            <Row label="Nama Kontak Person">
              <Input 
                value={namaCp} 
                onChange={(e) => setNamaCp(e.target.value)} 
                placeholder="Masukkan nama kontak"
              />
            </Row>

            {/* 6. Nomor Kontak Person */}
            <Row label="Nomor Kontak Person">
              <Input 
                value={nomorCp} 
                onChange={(e) => setNomorCp(e.target.value)} 
                placeholder="Masukkan nomor telepon/HP"
              />
            </Row>

            {/* SURVEI SECTION */}
            <Row label="Survei">
              <div className="space-y-4">
                {/* Dropdown untuk menambah survei */}
                <div className="flex gap-2">
                  <Select 
                    value={selectedSurveiSlug} 
                    onValueChange={setSelectedSurveiSlug}
                    disabled={isLoadingSurvei || availableSurvei.length === 0}
                  >
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder={
                        isLoadingSurvei 
                          ? "Memuat data survei..." 
                          : availableSurvei.length === 0 
                            ? "Semua survei sudah dipilih" 
                            : "Pilih survei untuk ditambahkan"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSurvei.map((survei) => (
                        <SelectItem key={survei.slug} value={survei.slug}>
                          {survei.nama_survei ? `${survei.nama_survei} (${survei.slug})` : survei.slug}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button 
                    type="button" 
                    onClick={addSurvei}
                    disabled={!selectedSurveiSlug}
                  >
                    Tambah
                  </Button>
                </div>

                {/* Daftar survei yang sudah dipilih */}
                <div className="space-y-3">
                  <p className="text-sm font-medium">Survei Terpilih ({surveiItems.length})</p>
                  
                  {surveiItems.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground text-sm border rounded-md">
                      Belum ada survei yang dipilih
                    </div>
                  ) : (
                    surveiItems.map((item) => {
                      const surveiInfo = surveiData.find(s => s.slug === item.survei_slug);
                      return (
                        <div 
                          key={item.survei_slug} 
                          className="p-3 border rounded-md space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">
                                {surveiInfo?.nama_survei || item.survei_slug}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {item.survei_slug}
                              </span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeSurvei(item.survei_slug)}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                          
                          <div>
                            <Input
                              placeholder="Nama Mitra"
                              value={item.nama_mitra}
                              onChange={(e) => updateMitra(item.survei_slug, e.target.value)}
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              Isi nama mitra untuk survei ini
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </Row>

            {/* CATATAN */}
            <Row label="Catatan">
              <textarea
                name="catatan"
                rows={3}
                defaultValue={usaha.catatan ?? ""}
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              />
            </Row>
          </div>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/* ================= HELPERS ================= */

function Row({ label, children }: RowProps) {
  return (
    <div className="grid grid-cols-4 gap-4 items-start">
      <Label className="text-right pt-2">{label}</Label>
      <div className="col-span-3">{children}</div>
    </div>
  );
}

function SelectRow({ label, value, onChange, options, disabled = false }: SelectRowProps) {
  return (
    <Row label={label}>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder={`Pilih ${label}`} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option: string) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Row>
  );
}