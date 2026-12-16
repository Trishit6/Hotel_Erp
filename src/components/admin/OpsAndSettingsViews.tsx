import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { HousekeepingStatus, MaintenanceStatus, MaintenanceTicket } from '../../types/hotel';

export const HousekeepingView: React.FC = () => {
  const { housekeeping, rooms, updateHousekeepingStatus, addHousekeepingTask } = useHotel();
  const [roomNumber, setRoomNumber] = useState(rooms[0]?.number ?? '101');
  const [assignee, setAssignee] = useState('Maria Lopez');
  const [notes, setNotes] = useState('');

  const handleAssign = (e: React.FormEvent) => {
    e.preventDefault();
    const room = rooms.find((r) => r.number === roomNumber);
    addHousekeepingTask({
      roomNumber,
      roomType: room?.type ?? 'Standard',
      assignee,
      priority: 'Standard',
      status: 'Cleaning',
      notes: notes.trim() || 'Standard housekeeping refresh',
    });
    setNotes('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg">Housekeeping &amp; Room Turnaround</h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Marking a room Ready automatically returns Cleaning rooms to Available status.
        </p>
      </div>

      <form
        onSubmit={handleAssign}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-end"
      >
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Room
          </label>
          <select
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            {rooms
              .filter((r) => !r.archived)
              .map((r) => (
                <option key={r.id} value={r.number}>
                  Room {r.number} ({r.status})
                </option>
              ))}
          </select>
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Attendant
          </label>
          <input
            type="text"
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Task Note
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Deep clean, fresh linens..."
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md h-[38px]"
        >
          Assign Task
        </button>
      </form>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Room
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Assignee
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Notes
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Status
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Update
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {housekeeping.map((hk) => (
              <tr key={hk.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  Room {hk.roomNumber}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{hk.assignee}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {hk.priority} · {hk.updatedAt}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm">{hk.notes}</td>
                <td className="px-gutter-md py-gutter-sm">
                  <span
                    className={`inline-flex px-gutter-sm py-0.5 rounded font-label text-label-sm ${
                      hk.status === 'Ready'
                        ? 'bg-success-container text-on-success-container'
                        : hk.status === 'Dirty'
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {hk.status}
                  </span>
                </td>
                <td className="px-gutter-md py-gutter-sm text-right">
                  <select
                    aria-label={`Housekeeping status for room ${hk.roomNumber}`}
                    value={hk.status}
                    onChange={(e) =>
                      updateHousekeepingStatus(hk.id, e.target.value as HousekeepingStatus)
                    }
                    className="rounded border border-light-outline-variant px-gutter-sm py-0.5 text-body-sm bg-light-surface dark:bg-dark-surface-container-low"
                  >
                    <option value="Dirty">Dirty</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Inspected">Inspected</option>
                    <option value="Ready">Ready</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const MaintenanceView: React.FC = () => {
  const { maintenance, rooms, addMaintenanceTicket, updateMaintenanceStatus } = useHotel();
  const [roomNumber, setRoomNumber] = useState('302');
  const [issue, setIssue] = useState('');
  const [priority, setPriority] = useState<MaintenanceTicket['priority']>('Medium');
  const [blocksBooking, setBlocksBooking] = useState(true);
  const [assignedTo, setAssignedTo] = useState('Victor Vance');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issue.trim()) return;
    addMaintenanceTicket({
      roomNumber,
      issue: issue.trim(),
      priority,
      blocksBooking,
      assignedTo: assignedTo.trim() || 'Engineering Team',
      status: 'Open',
    });
    setIssue('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg">Maintenance &amp; Room Locks</h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Blocking tickets immediately lock rooms from manual booking; resolving restores
          availability.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-5 gap-gutter-md items-end"
      >
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Room
          </label>
          <select
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            {rooms
              .filter((r) => !r.archived)
              .map((r) => (
                <option key={r.id} value={r.number}>
                  Room {r.number}
                </option>
              ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Issue Description
          </label>
          <input
            type="text"
            required
            value={issue}
            onChange={(e) => setIssue(e.target.value)}
            placeholder="Describe maintenance issue..."
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as MaintenanceTicket['priority'])}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="Critical">Critical</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="flex items-center gap-1 text-body-sm">
            <input
              type="checkbox"
              checked={blocksBooking}
              onChange={(e) => setBlocksBooking(e.target.checked)}
            />
            <span>Lock room bookings</span>
          </label>
          <button
            type="submit"
            className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Create Ticket
          </button>
        </div>
      </form>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Ticket
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Room
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Issue
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Assigned
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant">
                Status
              </th>
              <th className="px-gutter-md py-gutter-sm font-label text-label-md text-light-on-surface-variant text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant">
            {maintenance.map((mt) => (
              <tr key={mt.id}>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  {mt.id}
                </td>
                <td className="px-gutter-md py-gutter-sm font-mono text-mono-md tabular-nums">
                  Room {mt.roomNumber}
                </td>
                <td className="px-gutter-md py-gutter-sm">
                  <p className="font-label text-label-md">{mt.issue}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {mt.priority} Priority {mt.blocksBooking ? '· Booking Lock Active' : ''}
                  </p>
                </td>
                <td className="px-gutter-md py-gutter-sm font-body text-body-sm">{mt.assignedTo}</td>
                <td className="px-gutter-md py-gutter-sm">
                  <span
                    className={`inline-flex px-gutter-sm py-0.5 rounded font-label text-label-sm ${
                      mt.status === 'Resolved'
                        ? 'bg-success-container text-on-success-container'
                        : mt.blocksBooking
                          ? 'bg-error-container text-on-error-container'
                          : 'bg-warning-container text-on-warning-container'
                    }`}
                  >
                    {mt.status}
                  </span>
                </td>
                <td className="px-gutter-md py-gutter-sm text-right">
                  <select
                    aria-label={`Maintenance status for ${mt.id}`}
                    value={mt.status}
                    onChange={(e) =>
                      updateMaintenanceStatus(mt.id, e.target.value as MaintenanceStatus)
                    }
                    className="rounded border border-light-outline-variant px-gutter-sm py-0.5 text-body-sm bg-light-surface dark:bg-dark-surface-container-low"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SettingsView: React.FC = () => {
  const { website, updateWebsiteSettings, resetDemoData } = useHotel();
  const [taxRate, setTaxRate] = useState(String(website.taxRatePercent));
  const [checkInTime, setCheckInTime] = useState(website.checkInTime);
  const [checkOutTime, setCheckOutTime] = useState(website.checkOutTime);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteSettings({
      taxRatePercent: Math.max(0, Number(taxRate) || 0),
      checkInTime,
      checkOutTime,
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg max-w-3xl">
      <div>
        <h1 className="font-headline text-headline-lg">Property Settings</h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Configure check-in/out times, hospitality tax rate, and local storage data state.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-3 gap-gutter-md"
      >
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Occupancy Tax (%)
          </label>
          <input
            type="number"
            step="0.5"
            value={taxRate}
            onChange={(e) => setTaxRate(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Standard Check-In
          </label>
          <input
            type="time"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Standard Check-Out
          </label>
          <input
            type="time"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div className="sm:col-span-3 flex justify-end pt-gutter-sm border-t border-light-outline-variant">
          <button
            type="submit"
            className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Save Property Defaults
          </button>
        </div>
      </form>

      <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-headline text-headline-sm">Reset Hotel Data</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Restore all rooms, bookings, F&amp;B stock, and ledgers to the initial Aurelia Grand
            baseline.
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setConfirmReset(false);
              }}
              className="px-gutter-md py-gutter-xs rounded bg-error text-on-error font-label text-label-md whitespace-nowrap"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-gutter-md py-gutter-xs rounded border border-error text-error font-label text-label-md whitespace-nowrap"
          >
            Reset to Defaults
          </button>
        )}
      </div>
    </div>
  );
};
