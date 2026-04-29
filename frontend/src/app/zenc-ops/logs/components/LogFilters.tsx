'use client';

import { Filter } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface LogFiltersProps {
  filter: string;
  setFilter: (value: string) => void;
}

export function LogFilters({ filter, setFilter }: LogFiltersProps) {
  return (
    <div className="flex items-center gap-3">
      <Select value={filter} onValueChange={(val) => setFilter(val || 'all')}>
        <SelectTrigger className="w-40 rounded-xl bg-white border-slate-200">
          <Filter className="w-4 h-4 mr-2 text-slate-400" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="rounded-xl">
          <SelectItem value="all" className="rounded-lg">Tất cả</SelectItem>
          <SelectItem value="info" className="rounded-lg">Thông tin</SelectItem>
          <SelectItem value="warning" className="rounded-lg">Cảnh báo</SelectItem>
          <SelectItem value="error" className="rounded-lg">Lỗi</SelectItem>
          <SelectItem value="success" className="rounded-lg">Thành công</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
