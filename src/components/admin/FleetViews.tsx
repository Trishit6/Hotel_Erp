import React, { useMemo, useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { DESIGN_IMAGES } from '../../data/seedData';
import { Vehicle, VehicleBooking, VehicleStatus } from '../../types/hotel';
import { SafeImage } from '../SafeImage';
import { Modal, Pagination } from './AdminUi';

const DISPATCH_PAGE_SIZE = 12;

export const VehiclesView: React.FC<{ onScheduleTransfer: () => void }> = ({
  onScheduleTransfer,
}) => {
  const { vehicles, addVehicle, updateVehicleStatus } = useHotel();
  const [modalOpen, setModalOpen] = useState(false);
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<Vehicle['category']>('Sedan');
  const [plateNumber, setPlateNumber] = useState('');
  const [ratePerDay, setRatePerDay] = useState('120');
  const [capacityLabel, setCapacityLabel] = useState('Up to 3 passengers');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!model.trim()) return;
    addVehicle({
      model: model.trim(),
      category,
      plateNumber: plateNumber.trim() || 'AUR-NEW',
      ratePerDay: Number(ratePerDay) || 120,
      capacityLabel: capacityLabel.trim(),
      description: description.trim() || 'Executive chauffeur service included.',
      status: 'Available',
      imageUrl: DESIGN_IMAGES.vehicleSedan,
    });
    setModalOpen(false);
    setModel('');
    setPlateNumber('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Private Fleet &amp; Vehicles
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Manage executive sedans, luxury SUVs, and group travellers synced to the public site.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onScheduleTransfer}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface dark:bg-dark-surface font-label text-label-md"
          >
            Schedule Dispatch
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-title-md">add</span>
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden flex flex-col justify-between"
          >
            <div>
              <SafeImage
                src={v.imageUrl}
                alt={v.model}
                className="w-full h-40 object-cover"
                fallbackIcon="directions_car"
              />
              <div className="p-gutter-md flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-light-secondary dark:text-dark-secondary">
                    {v.category} · {v.plateNumber}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums">${v.ratePerDay}/day</span>
                </div>
                <h2 className="font-title text-title-md">{v.model}</h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {v.description}
                </p>
              </div>
            </div>
            <div className="px-gutter-md py-gutter-sm border-t border-light-outline-variant flex items-center justify-between">
              <span
                className={`px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${
                  v.status === 'Available'
                    ? 'bg-success-container text-on-success-container'
                    : v.status === 'Booked'
                      ? 'bg-accent-container text-on-accent-container'
                      : 'bg-error-container text-on-error-container'
                }`}
              >
                {v.status}
              </span>
              <select
                aria-label={`Change status for ${v.model}`}
                value={v.status}
                onChange={(e) => updateVehicleStatus(v.id, e.target.value as VehicleStatus)}
                className="rounded border border-light-outline-variant px-gutter-sm py-0.5 text-body-sm bg-light-surface dark:bg-dark-surface-container-low"
              >
                <option value="Available">Available</option>
                <option value="Booked">Booked</option>
                <option value="Service">Service</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="max-w-md">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md">Add Fleet Vehicle</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAdd} className="flex flex-col gap-gutter-md">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Model Name
                </label>
                <input
                  type="text"
                  required
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="e.g. Porsche Taycan Cross Turismo"
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Vehicle['category'])}
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                  >
                    <option value="Sedan">Sedan</option>
                    <option value="Luxury SUV">Luxury SUV</option>
                    <option value="Traveller">Traveller</option>
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Daily Rate ($)
                  </label>
                  <input
                    type="number"
                    required
                    value={ratePerDay}
                    onChange={(e) => setRatePerDay(e.target.value)}
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Plate #
                  </label>
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    placeholder="AUR-401"
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                  />
                </div>
                <div>
                  <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                    Passenger Capacity
                  </label>
                  <input
                    type="text"
                    value={capacityLabel}
                    onChange={(e) => setCapacityLabel(e.target.value)}
                    className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Description
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Vehicle
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
};

export const VehicleBookingsView: React.FC = () => {
  const { vehicles, vehicleBookings, createVehicleBooking, updateVehicleBookingStatus } =
    useHotel();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | VehicleBooking['status']>('all');
  const [page, setPage] = useState(1);
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? '');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [pickupLocation, setPickupLocation] = useState('Aurelia Grand -> SFO International');
  const [startDate, setStartDate] = useState('2026-12-16');
  const [endDate, setEndDate] = useState('2026-12-16');
  const [driverName, setDriverName] = useState('Arthur Pendelton');
  const [err, setErr] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createVehicleBooking({
      vehicleId,
      guestName,
      guestPhone,
      pickupLocation,
      startDate,
      endDate,
      driverName,
    });
    if (!res.ok) {
      setErr(res.error ?? 'Could not schedule vehicle.');
      return;
    }
    setErr(null);
    setModalOpen(false);
    setGuestName('');
    setGuestPhone('');
  };

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicleBookings.filter((vb) => {
      if (statusFilter !== 'all' && vb.status !== statusFilter) return false;
      if (!q) return true;
      return `${vb.id} ${vb.vehicleModel} ${vb.guestName} ${vb.pickupLocation} ${vb.driverName}`
        .toLowerCase()
        .includes(q);
    });
  }, [vehicleBookings, search, statusFilter]);

  const dispatchTotalPages = Math.max(1, Math.ceil(filteredBookings.length / DISPATCH_PAGE_SIZE));
  const dispatchPage = Math.min(page, dispatchTotalPages);
  const pagedBookings = filteredBookings.slice(
    (dispatchPage - 1) * DISPATCH_PAGE_SIZE,
    dispatchPage * DISPATCH_PAGE_SIZE
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Vehicle Bookings &amp; Chauffeur Dispatch
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Airport transfers, private charters, and executive chauffeur assignments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErr(null);
            setVehicleId(vehicles.find((v) => v.status === 'Available')?.id ?? vehicles[0]?.id ?? '');
            setModalOpen(true);
          }}
          className="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-md inline-flex items-center gap-1 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-title-md">add</span>
          <span>Schedule Chauffeur</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-gutter-sm">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search dispatch, guest, vehicle..."
          aria-label="Search vehicle bookings"
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-sm px-gutter-sm py-gutter-xs w-64"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'all' | VehicleBooking['status']);
            setPage(1);
          }}
          aria-label="Filter vehicle bookings by status"
          className="rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-body-sm px-gutter-sm py-gutter-xs"
        >
          <option value="all">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          {filteredBookings.length} of {vehicleBookings.length} dispatches
        </span>
      </div>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Dispatch ID
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Vehicle &amp; Chauffeur
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Guest &amp; Route
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Dates
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Rate Total
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Status
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {pagedBookings.map((vb) => (
              <tr key={vb.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {vb.id}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{vb.vehicleModel}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Driver: {vb.driverName}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{vb.guestName}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {vb.pickupLocation}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm tabular-nums">
                  {vb.startDate} – {vb.endDate}
                </td>
                <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums">
                  ${vb.totalAmount.toFixed(2)}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <span
                    className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm ${
                      vb.status === 'Active'
                        ? 'bg-success-container text-on-success-container'
                        : vb.status === 'Confirmed'
                          ? 'bg-accent-container text-on-accent-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {vb.status}
                  </span>
                </td>
                <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap font-label text-label-md">
                  {(vb.status === 'Confirmed' || vb.status === 'Active') && (
                    <button
                      type="button"
                      onClick={() => updateVehicleBookingStatus(vb.id, 'Completed')}
                      className="text-success hover:underline mr-gutter-sm"
                    >
                      Complete
                    </button>
                  )}
                  {vb.status !== 'Completed' && vb.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => updateVehicleBookingStatus(vb.id, 'Cancelled')}
                      className="text-error hover:underline"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <Pagination
          page={dispatchPage}
          pageSize={DISPATCH_PAGE_SIZE}
          total={filteredBookings.length}
          onPageChange={setPage}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} maxWidth="max-w-lg">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md">Schedule Chauffeur Dispatch</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            {err && (
              <p className="p-gutter-sm rounded bg-error-container text-on-error-container text-body-sm">
                {err}
              </p>
            )}
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-gutter-md">
              <div className="col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Vehicle
                </label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.model} (${v.ratePerDay}/day · {v.status})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Guest Name
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Guest Phone
                </label>
                <input
                  type="tel"
                  required
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Route / Pickup Location
                </label>
                <input
                  type="text"
                  required
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Assigned Chauffeur
                </label>
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="col-span-2 flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Confirm Dispatch
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
};
