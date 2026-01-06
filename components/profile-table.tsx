"use client";

import { useEffect, useState } from "react";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";

interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  nip: string | null;
  status: string;
  role: string[];
  wilayah_tugas: string[];
  
}

export default function ProfileTable() {
  const [profiles, setProfiles] = useState<Profile[]>([]);

  useEffect(() => {
    fetch("/api/profiles")
      .then(res => res.json())
      .then(data => setProfiles(data));
  }, []);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableCell>Full Name</TableCell>
          <TableCell>Email</TableCell>
          <TableCell>NIP</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Role</TableCell>
          <TableCell>Wilayah</TableCell>
          
        </TableRow>
      </TableHeader>
      <TableBody>
        {profiles.map(profile => (
          <TableRow key={profile.id}>
            <TableCell>{profile.full_name ?? "-"}</TableCell>
            <TableCell>{profile.email}</TableCell>
            <TableCell>{profile.nip ?? "-"}</TableCell>
            <TableCell>{profile.status}</TableCell>
            <TableCell>{profile.role.join(", ")}</TableCell>
            <TableCell>{profile.wilayah_tugas.join(", ")}</TableCell>
            
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
