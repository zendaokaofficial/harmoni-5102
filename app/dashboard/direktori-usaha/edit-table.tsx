// edit-user-dialog.tsx
"use client";

import { useState, } from "react";
import { createClient } from "@/utils/supabase/client";
type UserProfile = any; // kept as any so edit dialog remains compile-safe (not used by Direktori Usaha page)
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
import { Checkbox } from "@/components/ui/checkbox";

const ROLE_OPTIONS = ["admin", "profiler"];
const WILAYAH_OPTIONS = [
  "[010] SELEMADEG",
  "[011] SELEMADEG TIMUR",
  "[012] SELEMADEG BARAT",
  "[020] KERAMBITAN",
  "[030] TABANAN",
  "[040] KEDIRI",
  "[050] MARGA",
  "[060] BATURITI",
  "[070] PENEBEL",
  "[080] PUPUAN",
];

interface EditUserDialogProps {
  user: UserProfile;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditUserDialog({
  user,
  open,
  onOpenChange,
  onSuccess,
}: EditUserDialogProps) {
  const supabase = createClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRoles, setSelectedRoles] = useState<string[]>(user.role || []);
  const [selectedWilayah, setSelectedWilayah] = useState<string[]>(user.wilayah_tugas || []);
  const [selectedStatus, setSelectedStatus] = useState<string>(user.status || "organik");

  const handleRoleChange = (role: string, checked: boolean) => {
    setSelectedRoles(prev => checked ? [...prev, role] : prev.filter(r => r !== role));
  };

  const handleWilayahChange = (wilayah: string, checked: boolean) => {
    setSelectedWilayah(prev => checked ? [...prev, wilayah] : prev.filter(w => w !== wilayah));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (selectedRoles.length === 0) {
      alert("Harap pilih minimal satu role.");
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const full_name = formData.get("full_name") as string;
    const email = formData.get("email") as string;
    const nip = formData.get("nip") as string;

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name,
        email,
        nip,
        status: selectedStatus,
        role: selectedRoles,
        wilayah_tugas: selectedWilayah,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    setIsSubmitting(false);

    if (error) {
      console.error("Update error:", error);
      alert("Gagal menyimpan perubahan");
    } else {
      onSuccess();         // ✅ 1. Beri tahu parent: "berhasil!"
      onOpenChange(false); // ✅ 2. Tutup modal
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            {/* Nama */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="full_name" className="text-right">Nama</Label>
              <Input id="full_name" name="full_name" defaultValue={user.full_name} className="col-span-3" required />
            </div>

            {/* Email */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="email" className="text-right">Email</Label>
              <div className="col-span-3">
                <Input id="email" name="email" type="email" defaultValue={user.email} disabled className="cursor-not-allowed" />
                <input type="hidden" name="email" value={user.email} />
              </div>
            </div>

            {/* NIP */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="nip" className="text-right">NIP</Label>
              <Input id="nip" name="nip" defaultValue={user.nip} className="col-span-3" />
            </div>

            {/* Status */}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status-select" className="text-right">Status</Label>
              <div className="col-span-3">
                <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                  <SelectTrigger id="status-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="organik">Organik</SelectItem>
                    <SelectItem value="mitra">Mitra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Role */}
            <div className="grid grid-cols-4 gap-4">
              <Label className="text-right pt-2">Role</Label>
              <div className="col-span-3 space-y-2">
                {ROLE_OPTIONS.map(role => (
                  <div key={role} className="flex items-center space-x-2">
                    <Checkbox
                      id={`role-${role}`}
                      checked={selectedRoles.includes(role)}
                      onCheckedChange={checked => handleRoleChange(role, !!checked)}
                    />
                    <label htmlFor={`role-${role}`} className="text-sm">
                      {role.charAt(0).toUpperCase() + role.slice(1)}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Wilayah Tugas */}
            <div className="grid grid-cols-4 gap-4">
              <Label className="text-right pt-2">Wilayah Tugas</Label>
              <div className="col-span-3 space-y-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                {WILAYAH_OPTIONS.map(wilayah => (
                  <div key={wilayah} className="flex items-center space-x-2">
                    <Checkbox
                      id={`wilayah-${wilayah}`}
                      checked={selectedWilayah.includes(wilayah)}
                      onCheckedChange={checked => handleWilayahChange(wilayah, !!checked)}
                    />
                    <label htmlFor={`wilayah-${wilayah}`} className="text-sm">{wilayah}</label>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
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