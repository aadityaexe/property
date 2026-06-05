'use client';

import { useEffect, useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Shield, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

export function PermissionsTab() {
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const loadPermissions = useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/v1/admin/permissions`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setPermissions(Array.isArray(json.data) ? json.data : []);
      }
    } catch (err) {
      toast.error('Failed to load permissions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPermissions();
  }, [loadPermissions]);

  return (
    <div className="space-y-4">
      <CardHeader className="px-0 pt-0">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" /> Role Permissions
        </CardTitle>
        <p className="text-sm text-muted-foreground">Manage granular module permissions for team members.</p>
      </CardHeader>

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="icon" onClick={loadPermissions} title="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <div className="md:hidden flex flex-col divide-y">
            {loading ? (
              <div className="p-4 text-center text-muted-foreground">Loading...</div>
            ) : (!Array.isArray(permissions) || permissions.length === 0) ? (
              <div className="p-4 text-center text-muted-foreground">No permissions found</div>
            ) : permissions.map((perm: any) => (
              <div key={perm.id} className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="capitalize">{perm.role}</Badge>
                  <span className="font-semibold text-sm">{perm.module}</span>
                </div>
                <div className="flex gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">Read</span>
                    {perm.canRead ? <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">Yes</Badge> : <Badge variant="outline" className="text-[10px]">No</Badge>}
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">Write</span>
                    {perm.canWrite ? <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">Yes</Badge> : <Badge variant="outline" className="text-[10px]">No</Badge>}
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-xs text-muted-foreground">Delete</span>
                    {perm.canDelete ? <Badge className="bg-emerald-100 text-emerald-800 text-[10px]">Yes</Badge> : <Badge variant="outline" className="text-[10px]">No</Badge>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Table className="hidden md:table">
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Module</TableHead>
                <TableHead>Read</TableHead>
                <TableHead>Write</TableHead>
                <TableHead>Delete</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">Loading...</TableCell>
                </TableRow>
              ) : (!Array.isArray(permissions) || permissions.length === 0) ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">No permissions found</TableCell>
                </TableRow>
              ) : permissions.map((perm: any) => (
                  <TableRow key={perm.id}>
                  <TableCell>
                    <Badge variant="outline" className="capitalize">{perm.role}</Badge>
                  </TableCell>
                  <TableCell className="font-medium">{perm.module}</TableCell>
                  <TableCell>
                    {perm.canRead ? <Badge className="bg-emerald-100 text-emerald-800">Yes</Badge> : <Badge variant="outline">No</Badge>}
                  </TableCell>
                  <TableCell>
                    {perm.canWrite ? <Badge className="bg-emerald-100 text-emerald-800">Yes</Badge> : <Badge variant="outline">No</Badge>}
                  </TableCell>
                  <TableCell>
                    {perm.canDelete ? <Badge className="bg-emerald-100 text-emerald-800">Yes</Badge> : <Badge variant="outline">No</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
