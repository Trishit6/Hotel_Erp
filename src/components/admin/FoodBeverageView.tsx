import React, { useMemo, useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { DESIGN_IMAGES } from '../../data/seedData';
import { FoodCategory, FoodItem } from '../../types/hotel';
import { SafeImage } from '../SafeImage';

export const FoodBeverageView: React.FC = () => {
  const { foodItems, stockMovements, addFoodItem, updateFoodItem, adjustFoodStock } = useHotel();

  const [catFilter, setCatFilter] = useState<'all' | FoodCategory>('all');
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);

  // Stock adjustment modal
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [selectedStockId, setSelectedStockId] = useState(foodItems[0]?.id ?? '');
  const [stockDelta, setStockDelta] = useState('10');
  const [stockReason, setStockReason] = useState('Morning Kitchen Restock');

  // Food item form
  const [fName, setFName] = useState('');
  const [fDesc, setFDesc] = useState('');
  const [fCat, setFCat] = useState<FoodCategory>('Dinner');
  const [fPrice, setFPrice] = useState('28.00');
  const [fStock, setFStock] = useState('15');
  const [fMinStock, setFMinStock] = useState('8');
  const [fUnit, setFUnit] = useState('portions');
  const [fFeatured, setFFeatured] = useState(false);

  const summary = useMemo(() => {
    const total = foodItems.length;
    const active = foodItems.filter((f) => f.stock > 0).length;
    const lowStock = foodItems.filter((f) => f.stock > 0 && f.stock <= f.minStock).length;
    const unavailable = foodItems.filter((f) => f.stock === 0).length;
    return { total, active, lowStock, unavailable };
  }, [foodItems]);

  const filteredItems = useMemo(() => {
    return foodItems.filter((f) => catFilter === 'all' || f.category === catFilter);
  }, [foodItems, catFilter]);

  const openAddFood = () => {
    setEditingItem(null);
    setFName('');
    setFDesc('');
    setFCat('Dinner');
    setFPrice('28.00');
    setFStock('15');
    setFMinStock('8');
    setFUnit('portions');
    setFFeatured(false);
    setItemModalOpen(true);
  };

  const openEditFood = (item: FoodItem) => {
    setEditingItem(item);
    setFName(item.name);
    setFDesc(item.description);
    setFCat(item.category);
    setFPrice(item.price.toFixed(2));
    setFStock(String(item.stock));
    setFMinStock(String(item.minStock));
    setFUnit(item.unit);
    setFFeatured(item.featuredOnWebsite);
    setItemModalOpen(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fName.trim()) return;
    if (editingItem) {
      updateFoodItem(editingItem.id, {
        name: fName.trim(),
        description: fDesc.trim(),
        category: fCat,
        price: Math.max(0, Number(fPrice) || 0),
        stock: Math.max(0, Math.round(Number(fStock) || 0)),
        minStock: Math.max(0, Math.round(Number(fMinStock) || 0)),
        unit: fUnit.trim() || 'portions',
        featuredOnWebsite: fFeatured,
      });
    } else {
      addFoodItem({
        name: fName.trim(),
        description: fDesc.trim(),
        category: fCat,
        price: Math.max(0, Number(fPrice) || 0),
        stock: Math.max(0, Math.round(Number(fStock) || 0)),
        minStock: Math.max(0, Math.round(Number(fMinStock) || 0)),
        unit: fUnit.trim() || 'portions',
        featuredOnWebsite: fFeatured,
        imageUrl: DESIGN_IMAGES.foodSignature,
      });
    }
    setItemModalOpen(false);
  };

  const handleAdjustStockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const delta = Math.round(Number(stockDelta) || 0);
    if (!selectedStockId || delta === 0) return;
    adjustFoodStock(selectedStockId, delta, stockReason.trim() || 'Manual adjustment');
    setStockModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Food &amp; Beverage Management
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Menu catalog, stock tracking, low-stock alerts, and inventory movement ledger.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              setSelectedStockId(foodItems[0]?.id ?? '');
              setStockDelta('10');
              setStockReason('Kitchen Restock · E. Rostova');
              setStockModalOpen(true);
            }}
            className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container whitespace-nowrap"
          >
            Adjust Stock
          </button>
          <button
            type="button"
            onClick={openAddFood}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Add Food Item</span>
          </button>
        </div>
      </div>

      {/* Stock Summary Cards */}
      <section aria-label="Food inventory summary" className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-md">
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Total Menu Items
          </span>
          <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-gutter-xs">
            {summary.total}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-success">Active &amp; Available</span>
          <p className="font-headline text-headline-md text-success tabular-nums mt-gutter-xs">
            {summary.active}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-warning">Low Stock Alerts</span>
          <p className="font-headline text-headline-md text-warning tabular-nums mt-gutter-xs">
            {summary.lowStock}
          </p>
        </div>
        <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md">
          <span className="font-label text-label-sm text-error">Unavailable</span>
          <p className="font-headline text-headline-md text-error tabular-nums mt-gutter-xs">
            {summary.unavailable}
          </p>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center gap-gutter-sm" role="tablist" aria-label="Food categories">
        {(['all', 'Breakfast', 'Lunch', 'Dinner', 'Beverages', 'Desserts'] as const).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`px-gutter-md py-gutter-xs rounded font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                catFilter === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container'
              }`}
            >
              {cat === 'all' ? 'All Categories' : cat}
            </button>
          )
        )}
      </div>

      {/* Food Catalog & Inventory Movements Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <div className="lg:col-span-8">
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                <tr>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Item
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md">
                    Category
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                    Price
                  </th>
                  <th className="px-gutter-md py-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-md text-right">
                    Avail / Sold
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
                {filteredItems.map((item) => {
                  const isOut = item.stock === 0;
                  const isLow = item.stock > 0 && item.stock <= item.minStock;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low/60"
                    >
                      <td className="px-gutter-md py-gutter-sm">
                        <div className="flex items-center gap-gutter-sm">
                          <SafeImage
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-10 h-10 rounded object-cover border border-light-outline-variant dark:border-dark-outline-variant shrink-0"
                            fallbackIcon="restaurant"
                          />
                          <div>
                            <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                              {item.name}
                            </p>
                            <p
                              className={`font-body text-body-sm ${
                                isLow
                                  ? 'text-warning'
                                  : isOut
                                    ? 'text-error'
                                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                              }`}
                            >
                              Min stock: {item.minStock} {item.unit}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.category}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        ${item.price.toFixed(2)}
                      </td>
                      <td
                        className={`px-gutter-md py-gutter-sm text-right font-mono text-mono-md tabular-nums ${
                          isLow
                            ? 'text-warning'
                            : isOut
                              ? 'text-error'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {item.stock} / {item.sold}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span
                          className={`inline-flex px-gutter-sm py-gutter-xs rounded font-label text-label-sm whitespace-nowrap ${
                            isOut
                              ? 'bg-error-container text-on-error-container'
                              : isLow
                                ? 'bg-warning-container text-on-warning-container'
                                : 'bg-success-container text-on-success-container'
                          }`}
                        >
                          {isOut ? 'Unavailable' : isLow ? 'Low Stock' : 'Available'}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right font-label text-label-md whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => adjustFoodStock(item.id, 5, 'Quick kitchen restock (+5)')}
                          className="text-light-primary dark:text-dark-primary hover:underline mr-gutter-xs"
                        >
                          + Stock
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditFood(item)}
                          className="text-light-secondary dark:text-dark-secondary hover:underline"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inventory Movement History */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Stock Movement History
          </h2>
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant shadow-sm max-h-[540px] overflow-y-auto">
            {stockMovements.slice(0, 12).map((mv) => (
              <div
                key={mv.id}
                className="p-gutter-md flex items-start justify-between gap-gutter-sm"
              >
                <div>
                  <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {mv.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {mv.subtitle}
                  </p>
                </div>
                <span
                  className={`font-mono text-mono-md tabular-nums shrink-0 ${
                    mv.delta < 0 ? 'text-error' : 'text-success'
                  }`}
                >
                  {mv.delta > 0 ? `+${mv.delta}` : mv.delta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add / Edit Food Modal */}
      {itemModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setItemModalOpen(false)}
        >
          <div
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md max-w-lg w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md">
                {editingItem ? `Edit ${editingItem.name}` : 'Add Food & Beverage Item'}
              </h2>
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                className="text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveItem} className="grid grid-cols-2 gap-gutter-md">
              <div className="col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Item Name
                </label>
                <input
                  type="text"
                  required
                  value={fName}
                  onChange={(e) => setFName(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Category
                </label>
                <select
                  value={fCat}
                  onChange={(e) => setFCat(e.target.value as FoodCategory)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Beverages">Beverages</option>
                  <option value="Desserts">Desserts</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Price ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={fPrice}
                  onChange={(e) => setFPrice(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Current Stock
                </label>
                <input
                  type="number"
                  min="0"
                  value={fStock}
                  onChange={(e) => setFStock(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Min Stock Alert
                </label>
                <input
                  type="number"
                  min="0"
                  value={fMinStock}
                  onChange={(e) => setFMinStock(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Description (Shown on Public Dining Menu)
                </label>
                <input
                  type="text"
                  value={fDesc}
                  onChange={(e) => setFDesc(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="col-span-2 flex items-center gap-gutter-sm">
                <input
                  id="featured-web"
                  type="checkbox"
                  checked={fFeatured}
                  onChange={(e) => setFFeatured(e.target.checked)}
                />
                <label htmlFor="featured-web" className="font-body text-body-md">
                  Feature on Public Hotel Website (The Veranda section)
                </label>
              </div>
              <div className="col-span-2 flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {stockModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-deep-navy/50 flex items-center justify-center p-gutter-md"
          onClick={() => setStockModalOpen(false)}
        >
          <div
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md max-w-md w-full p-gutter-lg shadow-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-gutter-sm">
              <h2 className="font-headline text-headline-md">Adjust Kitchen Stock</h2>
              <button type="button" onClick={() => setStockModalOpen(false)}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleAdjustStockSubmit} className="flex flex-col gap-gutter-md">
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Menu Item
                </label>
                <select
                  value={selectedStockId}
                  onChange={(e) => setSelectedStockId(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                >
                  {foodItems.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} (Current: {f.stock} {f.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Quantity Delta (+ to add, - to deduct)
                </label>
                <input
                  type="number"
                  required
                  value={stockDelta}
                  onChange={(e) => setStockDelta(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div>
                <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                  Reason / Ledger Note
                </label>
                <input
                  type="text"
                  required
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                  className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
                />
              </div>
              <div className="flex justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setStockModalOpen(false)}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant font-label text-label-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
