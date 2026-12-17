import React, { useMemo, useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { DESIGN_IMAGES } from '../../data/seedData';
import { Room, RoomStatus, RoomType } from '../../types/hotel';
import { SafeImage } from '../SafeImage';
import { Modal, Pagination } from './AdminUi';

const ROOMS_PAGE_SIZE = 12;

interface RoomsViewProps {
  onBookRoom: (roomId: string) => void;
}

export const RoomsView: React.FC<RoomsViewProps> = ({ onBookRoom }) => {
  const { rooms, addRoom, updateRoom, archiveRoom, isRoomBookableForRange } = useHotel();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | RoomType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RoomStatus>('all');
  const [page, setPage] = useState(1);
  const [availFrom, setAvailFrom] = useState('2026-12-16');
  const [availTo, setAvailTo] = useState('2026-12-18');
  const [checkDateRangeActive, setCheckDateRangeActive] = useState(false);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [formNumber, setFormNumber] = useState('');
  const [formName, setFormName] = useState('');
  const [formFloor, setFormFloor] = useState('4th Floor');
  const [formBedConfig, setFormBedConfig] = useState('King Bed');
  const [formType, setFormType] = useState<RoomType>('Deluxe');
  const [formCapacity, setFormCapacity] = useState('2 Adults, 1 Child');
  const [formPrice, setFormPrice] = useState('230.00');
  const [formStatus, setFormStatus] = useState<RoomStatus>('Available');
  const [formFacilities, setFormFacilities] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const activeRooms = useMemo(() => rooms.filter((r) => !r.archived), [rooms]);

  const summary = useMemo(() => {
    return {
      total: activeRooms.length,
      available: activeRooms.filter((r) => r.status === 'Available').length,
      occupied: activeRooms.filter((r) => r.status === 'Occupied').length,
      reserved: activeRooms.filter((r) => r.status === 'Reserved').length,
      maintOrClean: activeRooms.filter(
        (r) => r.status === 'Maintenance' || r.status === 'Cleaning'
      ).length,
    };
  }, [activeRooms]);

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeRooms.filter((r) => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (
        q &&
        !r.number.toLowerCase().includes(q) &&
        !r.name.toLowerCase().includes(q) &&
        !r.facilities.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (checkDateRangeActive) {
        const res = isRoomBookableForRange(r.id, availFrom, availTo);
        if (!res.bookable) return false;
      }
      return true;
    });
  }, [
    activeRooms,
    search,
    typeFilter,
    statusFilter,
    checkDateRangeActive,
    availFrom,
    availTo,
    isRoomBookableForRange,
  ]);

  const roomsTotalPages = Math.max(1, Math.ceil(filteredRooms.length / ROOMS_PAGE_SIZE));
  const roomsPage = Math.min(page, roomsTotalPages);
  const pagedRooms = filteredRooms.slice(
    (roomsPage - 1) * ROOMS_PAGE_SIZE,
    roomsPage * ROOMS_PAGE_SIZE
  );

  const openAddModal = () => {
    setEditingRoom(null);
    setFormNumber('');
    setFormName('Deluxe King');
    setFormFloor('2nd Floor');
    setFormBedConfig('King Bed');
    setFormType('Deluxe');
    setFormCapacity('2 Adults, 1 Child');
    setFormPrice('230.00');
    setFormStatus('Available');
    setFormFacilities('King bed, private balcony, artisan minibar');
    setFormNote('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setFormNumber(room.number);
    setFormName(room.name);
    setFormFloor(room.floor);
    setFormBedConfig(room.bedConfig);
    setFormType(room.type);
    setFormCapacity(room.capacityLabel);
    setFormPrice(room.pricePerNight.toFixed(2));
    setFormStatus(room.status);
    setFormFacilities(room.facilities);
    setFormNote(room.maintenanceNote ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNumber.trim()) {
      setFormError('Room number is required.');
      return;
    }
    const price = Number(formPrice);
    if (isNaN(price) || price <= 0) {
      setFormError('Enter a valid nightly rate.');
      return;
    }

    if (editingRoom) {
      const res = updateRoom(editingRoom.id, {
        number: formNumber.trim(),
        name: formName.trim() || `${formType} Room`,
        floor: formFloor.trim(),
        bedConfig: formBedConfig.trim(),
        type: formType,
        capacityLabel: formCapacity.trim(),
        facilities: formFacilities.trim(),
        pricePerNight: price,
        status: formStatus,
        maintenanceNote: formStatus === 'Maintenance' ? formNote.trim() : undefined,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update room.');
        return;
      }
      setModalOpen(false);
    } else {
      const res = addRoom({
        number: formNumber.trim(),
        name: formName.trim() || `${formType} Room`,
        floor: formFloor.trim(),
        bedConfig: formBedConfig.trim(),
        type: formType,
        capacityLabel: formCapacity.trim(),
        maxAdults: 2,
        maxChildren: 1,
        areaSqm: 36,
        facilities: formFacilities.trim() || 'Wi-Fi, Workspace',
        pricePerNight: price,
        status: formStatus,
        maintenanceNote: formStatus === 'Maintenance' ? formNote.trim() : undefined,
        imageUrl:
          formType === 'Suite' || formType === 'Premium'
            ? DESIGN_IMAGES.roomSuite
            : DESIGN_IMAGES.roomDeluxe,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to add room.');
        return;
      }
      setModalOpen(false);
    }
  };

  const statusBadge = (status: RoomStatus) => {
    switch (status) {
      case 'Available':
        return 'bg-success-container text-on-success-container';
      case 'Occupied':
        return 'bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container';
      case 'Reserved':
        return 'bg-accent-container text-on-accent-container';
      case 'Maintenance':
        return 'bg-error-container text-on-error-container';
      case 'Cleaning':
        return 'bg-warning-container text-on-warning-container';
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Room Management &amp; Inventory
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Physical room inventory ({summary.total} rooms) with date-based availability and
            maintenance locks.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add Room</span>
        </button>
      </div>

      {/* Physical Inventory Summary Strip */}
      <section aria-label="Room inventory summary" className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-md">
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Physical Rooms
          </span>
          <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-gutter-xs">
            {summary.total}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-success">Available</span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-gutter-xs">
            {summary.available}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-primary dark:text-dark-primary">
            Occupied
          </span>
          <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-gutter-xs">
            {summary.occupied}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-warning">Reserved</span>
          <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-gutter-xs">
            {summary.reserved}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-error">Maintenance / Clean</span>
          <p className="font-headline text-headline-md text-error tabular-nums mt-gutter-xs">
            {summary.maintOrClean}
          </p>
        </div>
      </section>

      {/* Date Availability & Filters Toolbar */}
      <section
        aria-label="Room filters"
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md flex flex-wrap items-end justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-end gap-gutter-md">
          <div>
            <label
              htmlFor="room-search"
              className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
            >
              Search Room
            </label>
            <input
              id="room-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Room # or facility..."
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs w-48"
            />
          </div>
          <div>
            <label
              htmlFor="room-type-filter"
              className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
            >
              Room Type
            </label>
            <select
              id="room-type-filter"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | RoomType)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs"
            >
              <option value="all">All Types</option>
              <option value="Standard">Standard</option>
              <option value="Deluxe">Deluxe</option>
              <option value="Premium">Premium</option>
              <option value="Suite">Suite</option>
              <option value="Family Room">Family Room</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="room-status-filter"
              className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
            >
              Status
            </label>
            <select
              id="room-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | RoomStatus)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs"
            >
              <option value="all">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Cleaning">Cleaning</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-gutter-sm">
          <div>
            <label
              htmlFor="avail-from"
              className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
            >
              Check-in Date
            </label>
            <input
              id="avail-from"
              type="date"
              value={availFrom}
              onChange={(e) => setAvailFrom(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="avail-to"
              className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs"
            >
              Check-out Date
            </label>
            <input
              id="avail-to"
              type="date"
              value={availTo}
              onChange={(e) => setAvailTo(e.target.value)}
              className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface text-body-sm px-gutter-sm py-gutter-xs tabular-nums"
            />
          </div>
          <button
            type="button"
            onClick={() => setCheckDateRangeActive((v) => !v)}
            className={`px-gutter-md py-gutter-xs rounded border font-label text-label-md whitespace-nowrap transition-colors ${
              checkDateRangeActive
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-high'
            }`}
          >
            {checkDateRangeActive ? 'Showing Available Only' : 'Check Availability'}
          </button>
        </div>
      </section>

      {/* Room Inventory Table */}
      <section aria-label="Room inventory table">
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
              <tr>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Room #
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Category &amp; Photo
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Capacity
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Facilities
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                  Rate / Night
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                  Status
                </th>
                <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {filteredRooms.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="p-gutter-xl text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    No rooms match your current filters.
                  </td>
                </tr>
              ) : (
                pagedRooms.map((room) => (
                  <tr
                    key={room.id}
                    className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60"
                  >
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                      {room.number}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <SafeImage
                          src={room.imageUrl}
                          alt={`Room ${room.number}`}
                          className="w-12 h-9 rounded object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                          fallbackIcon="bed"
                        />
                        <div>
                          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                            {room.name}
                          </p>
                          <p
                            className={`font-body text-body-sm ${
                              room.status === 'Maintenance'
                                ? 'text-error'
                                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                            }`}
                          >
                            {room.status === 'Maintenance' && room.maintenanceNote
                              ? room.maintenanceNote
                              : `${room.floor} · ${room.bedConfig}`}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      {room.capacityLabel}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {room.facilities}
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                      ${room.pricePerNight.toFixed(2)}
                    </td>
                    <td className="px-gutter-md py-gutter-sm">
                      <span
                        className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap ${statusBadge(
                          room.status
                        )}`}
                      >
                        {room.status}
                      </span>
                    </td>
                    <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                      {room.status !== 'Maintenance' && (
                        <button
                          type="button"
                          onClick={() => onBookRoom(room.id)}
                          className="text-warm-champagne font-label text-label-md hover:underline mr-gutter-sm"
                        >
                          Book
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditModal(room)}
                        className="text-light-primary dark:text-dark-primary font-label text-label-md hover:underline mr-gutter-sm"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={room.status === 'Occupied'}
                        onClick={() => archiveRoom(room.id)}
                        className={`font-label text-label-md ${
                          room.status === 'Occupied'
                            ? 'text-light-on-surface-variant/50 cursor-not-allowed'
                            : 'text-error hover:underline'
                        }`}
                      >
                        Archive
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          <Pagination
            page={roomsPage}
            pageSize={ROOMS_PAGE_SIZE}
            total={filteredRooms.length}
            onPageChange={setPage}
          />
        </div>
      </section>

      {/* Add / Edit Room Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="max-w-xl">
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                {editingRoom ? `Edit Room ${editingRoom.number}` : 'Add New Room'}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setModalOpen(false)}
                className="text-light-on-surface-variant hover:text-light-on-surface"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {formError && (
              <p className="p-gutter-sm rounded bg-error-container text-on-error-container text-body-sm">
                {formError}
              </p>
            )}

            <form onSubmit={handleSaveRoom} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Room Number (Unique)
                </label>
                <input
                  type="text"
                  required
                  value={formNumber}
                  onChange={(e) => setFormNumber(e.target.value)}
                  placeholder="e.g. 405"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Room Type
                </label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as RoomType)}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                >
                  <option value="Standard">Standard</option>
                  <option value="Deluxe">Deluxe</option>
                  <option value="Premium">Premium</option>
                  <option value="Suite">Suite</option>
                  <option value="Family Room">Family Room</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Display Title
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Deluxe King"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Price per Night ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="230.00"
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md tabular-nums"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Operational Status
                </label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as RoomStatus)}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                >
                  <option value="Available">Available</option>
                  <option value="Reserved">Reserved</option>
                  <option value="Occupied">Occupied</option>
                  <option value="Cleaning">Cleaning</option>
                  <option value="Maintenance">Maintenance</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Capacity
                </label>
                <input
                  type="text"
                  value={formCapacity}
                  onChange={(e) => setFormCapacity(e.target.value)}
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />
              </div>
              {formStatus === 'Maintenance' && (
                <div className="sm:col-span-2">
                  <label className="block font-label text-label-sm text-error mb-gutter-xs">
                    Maintenance Lock Note
                  </label>
                  <input
                    type="text"
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="e.g. HVAC Valve Replacement — Not Bookable"
                    className="w-full rounded border border-error/50 bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                  />
                </div>
              )}
              <div className="sm:col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-gutter-xs">
                  Facilities &amp; Description
                </label>
                <textarea
                  rows={2}
                  value={formFacilities}
                  onChange={(e) => setFormFacilities(e.target.value)}
                  placeholder="King bed, private balcony, artisan minibar..."
                  className="w-full rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md"
                >
                  Save Room
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
};
