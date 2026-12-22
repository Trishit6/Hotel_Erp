import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';
import type { Room, RoomCategory, RoomOperationalStatus } from '../../types/erp';
import { formatCurrency } from '../../utils/format';
import { StatusBadge } from '../StatusBadge';

interface RoomsModuleProps {
  rooms: Room[];
  initialStatusFilter: RoomOperationalStatus | 'All';
  onBack: () => void;
  onSelectRoom: (id: string) => void;
  onUpdateRoomStatus: (id: string, status: RoomOperationalStatus) => void;
}

const STATUS_FILTERS: ('All' | RoomOperationalStatus)[] = [
  'All',
  'Available',
  'Occupied',
  'Reserved',
  'Cleaning / Insp.',
  'Maintenance',
];

const CATEGORY_FILTERS: ('All' | RoomCategory)[] = [
  'All',
  'Deluxe King',
  'Garden Double',
  'Executive Suite',
  'Penthouse',
];

export function RoomsModule({
  rooms,
  initialStatusFilter,
  onBack,
  onSelectRoom,
  onUpdateRoomStatus,
}: RoomsModuleProps) {
  const [view, setView] = useState<'board' | 'table'>('board');
  const [statusFilter, setStatusFilter] = useState<'All' | RoomOperationalStatus>(initialStatusFilter);
  const [categoryFilter, setCategoryFilter] = useState<'All' | RoomCategory>('All');

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  const filtered = useMemo(
    () =>
      rooms.filter((r) => {
        if (statusFilter !== 'All' && r.status !== statusFilter) return false;
        if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
        return true;
      }),
    [rooms, statusFilter, categoryFilter],
  );

  return (
    <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md sm:p-gutter-lg shadow-sm flex flex-col gap-gutter-md animate-surface-in">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">Room Management</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Operational room status board &amp; availability tracking
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <div className="inline-flex rounded-sm border border-light-outline-variant bg-light-surface p-0.5">
            <button
              type="button"
              onClick={() => setView('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                view === 'board'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              Status Board
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                view === 'table'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-2xs'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              Table
            </button>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-sm border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap"
          >
            Back to Overview
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {STATUS_FILTERS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              aria-pressed={statusFilter === st}
              className={`min-h-[36px] sm:min-h-0 px-3 py-1 rounded-sm border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                statusFilter === st
                  ? 'border-light-primary bg-light-primary-tint text-light-primary-container'
                  : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter by room category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'All' | RoomCategory)}
          className="w-full sm:w-auto min-h-[40px] sm:min-h-0 rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 text-body-sm text-light-on-surface"
        >
          {CATEGORY_FILTERS.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-light-outline-variant rounded-lg bg-light-surface/60">
          <p className="font-body text-body-md text-light-on-surface-variant mb-3">
            No rooms match the selected status and category filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setCategoryFilter('All');
            }}
            className="px-3 py-1.5 rounded-sm border border-light-outline-variant bg-light-surface-container-lowest font-label text-label-sm text-light-primary hover:bg-light-primary-tint"
          >
            Reset filters
          </button>
        </div>
      ) : view === 'board' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md">
          {filtered.map((room) => (
            <article
              key={room.id}
              onClick={() => onSelectRoom(room.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRoom(room.id);
                }
              }}
              tabIndex={0}
              className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md hover:border-light-primary/60 transition-colors cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-title-md text-light-on-surface tabular-nums">Room {room.number}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {room.category} · {room.floor} floor
                  </p>
                </div>
                <StatusBadge label={room.status} />
              </div>

              <div className="border-t border-light-outline-variant pt-2.5 flex items-center justify-between text-body-sm">
                <span className="text-light-on-surface-variant truncate pr-2">
                  {room.currentGuest ? room.currentGuest : `HK: ${room.housekeeping}`}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums shrink-0">
                  {formatCurrency(room.nightlyRate, false)}/n
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <>
          <div className="md:hidden flex flex-col gap-gutter-sm">
            {filtered.map((room) => (
              <div
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectRoom(room.id);
                  }
                }}
                className="rounded-lg border border-light-outline-variant bg-light-surface p-gutter-md flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-title-sm text-light-primary">Room {room.number}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {room.category} · {room.floor} floor · {formatCurrency(room.nightlyRate, false)}/n
                    </p>
                  </div>
                  <StatusBadge label={room.status} />
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant" onClick={(e) => e.stopPropagation()}>
                  <span className="font-body text-body-sm text-light-on-surface-variant">HK: {room.housekeeping}</span>
                  <select
                    aria-label={`Change status for room ${room.number}`}
                    value={room.status}
                    onChange={(e) => onUpdateRoomStatus(room.id, e.target.value as RoomOperationalStatus)}
                    className="rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 text-body-sm"
                  >
                    {STATUS_FILTERS.filter((s) => s !== 'All').map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto rounded-lg border border-light-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low border-b border-light-outline-variant">
                <tr>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Room</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Category</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Floor</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Rate</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Status</th>
                  <th className="px-gutter-md py-3 font-label text-label-md text-light-on-surface-variant">Housekeeping</th>
                  <th className="px-gutter-md py-3 text-right font-label text-label-md text-light-on-surface-variant">
                    Update
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {filtered.map((room) => (
                  <tr
                    key={room.id}
                    onClick={() => onSelectRoom(room.id)}
                    className="hover:bg-light-surface cursor-pointer transition-colors"
                  >
                    <td className="px-gutter-md py-3 font-mono text-mono-md text-light-primary">{room.number}</td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface">{room.category}</td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant">{room.floor}</td>
                    <td className="px-gutter-md py-3 font-mono text-mono-md tabular-nums">
                      {formatCurrency(room.nightlyRate, false)}
                    </td>
                    <td className="px-gutter-md py-3">
                      <StatusBadge label={room.status} />
                    </td>
                    <td className="px-gutter-md py-3 font-body text-body-md text-light-on-surface-variant">
                      {room.housekeeping}
                    </td>
                    <td className="px-gutter-md py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <select
                        aria-label={`Change status for room ${room.number}`}
                        value={room.status}
                        onChange={(e) => onUpdateRoomStatus(room.id, e.target.value as RoomOperationalStatus)}
                        className="rounded-sm border border-light-outline-variant bg-light-surface px-2.5 py-1 text-body-sm"
                      >
                        {STATUS_FILTERS.filter((s) => s !== 'All').map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
