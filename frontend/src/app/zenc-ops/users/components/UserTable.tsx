'use client';

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Edit, Trash2 } from 'lucide-react';

interface UserTableProps {
  loading: boolean;
  users: any[];
  roles: any[];
  onRoleChange: (userId: string, roleId: string) => void;
  onStatusChange: (userId: string, isActive: boolean) => void;
  onEdit: (user: any) => void;
  onDelete: (id: string) => void;
}

export function UserTable({
  loading,
  users,
  roles,
  onRoleChange,
  onStatusChange,
  onEdit,
  onDelete,
}: UserTableProps) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/80 border-b border-slate-100">
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-semibold text-slate-600 h-12">Người dùng</TableHead>
              <TableHead className="font-semibold text-slate-600 h-12">Email</TableHead>
              <TableHead className="font-semibold text-slate-600 h-12">Vai trò</TableHead>
              <TableHead className="font-semibold text-slate-600 text-center h-12">Trạng thái</TableHead>
              <TableHead className="font-semibold text-slate-600 text-right h-12">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-50">
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="py-20">
                  <div className="flex justify-center">
                    <LoadingSpinner className="text-purple-600" />
                  </div>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-20 text-center text-slate-400">
                  Chưa có người dùng nào.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user._id} className="hover:bg-slate-50/50 transition-colors">
                  <TableCell className="py-4 font-bold text-slate-800">
                    {user.fullName}
                  </TableCell>
                  <TableCell className="py-4 text-slate-600">
                    {user.email}
                  </TableCell>
                  <TableCell className="py-4">
                    <span className="inline-flex px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-bold uppercase tracking-wider border border-purple-100">
                      {typeof user.roleId === 'object' && user.roleId?.name 
                        ? user.roleId.name 
                        : (roles.find(r => r._id === (typeof user.roleId === 'object' ? user.roleId?._id : user.roleId))?.name || 'Học viên')}
                    </span>
                  </TableCell>
                  <TableCell className="py-4 text-center">
                    <Switch 
                      checked={user.isActive !== false} 
                      onCheckedChange={(checked) => onStatusChange(user._id, checked)}
                      className="data-[state=checked]:bg-purple-600"
                    />
                  </TableCell>
                  <TableCell className="py-4 text-right space-x-2 pr-4">
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-lg text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-300" 
                      onClick={() => onEdit(user)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon" 
                      className="h-8 w-8 rounded-lg text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300" 
                      onClick={() => onDelete(user._id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
