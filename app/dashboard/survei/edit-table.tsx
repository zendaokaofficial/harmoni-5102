"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Survei } from "./columns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

interface EditSurveiDialogProps {
  survei: Survei | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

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

export function EditSurveiDialog({ survei, open, onOpenChange, onSuccess }: EditSurveiDialogProps) {
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [namaTim, setNamaTim] = useState("");
  const [namaSurvei, setNamaSurvei] = useState("");
  const [periode, setPeriode] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNamaTim(survei?.nama_tim ?? "");
    setNamaSurvei(survei?.nama_survei ?? "");
    setPeriode(survei?.periode ?? "");
  }, [open, survei]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!namaTim.trim() || !namaSurvei.trim() || !periode.trim()) {
      setError("Isi semua field survei");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const slug = generateSlug(namaTim.trim(), namaSurvei.trim(), periode.trim());
      if (survei) {
        const { error } = await supabase
          .from("survei")
          .update({ nama_tim: namaTim.trim(), nama_survei: namaSurvei.trim(), periode: periode.trim(), slug })
          .eq("id", survei.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("survei")
          .insert({ nama_tim: namaTim.trim(), nama_survei: namaSurvei.trim(), periode: periode.trim(), slug });
        if (error) throw error;
      }

      onSuccess();
      onOpenChange(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error("Survei save error:", err);
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{survei ? "Edit Survei" : "Tambah Survei"}</DialogTitle>
          </DialogHeader>

          <div className="grid gap-2">
            <Label>Nama Tim</Label>
            <Input value={namaTim} onChange={(e) => setNamaTim(e.target.value)} />

            <Label>Nama Survei</Label>
            <Input value={namaSurvei} onChange={(e) => setNamaSurvei(e.target.value)} />

            <Label>Periode</Label>
            <Input value={periode} onChange={(e) => setPeriode(e.target.value)} />

            {error && <div className="text-sm text-red-600">{error}</div>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : survei ? "Simpan" : "Tambah"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
