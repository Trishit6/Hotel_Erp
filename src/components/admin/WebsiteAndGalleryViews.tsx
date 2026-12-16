import React, { useState } from 'react';
import { useHotel } from '../../context/HotelContext';
import { DESIGN_IMAGES } from '../../data/seedData';
import { GalleryCategory } from '../../types/hotel';
import { SafeImage } from '../SafeImage';

export const WebsiteManagementView: React.FC<{ onPreviewPublic: () => void }> = ({
  onPreviewPublic,
}) => {
  const { website, updateWebsiteSettings, inquiries, resolveInquiry } = useHotel();

  const [hotelName, setHotelName] = useState(website.hotelName);
  const [tagline, setTagline] = useState(website.tagline);
  const [heroHeadline, setHeroHeadline] = useState(website.heroHeadline);
  const [heroDescription, setHeroDescription] = useState(website.heroDescription);
  const [aboutHeadline, setAboutHeadline] = useState(website.aboutHeadline);
  const [diningHeadline, setDiningHeadline] = useState(website.diningHeadline);
  const [diningDescription, setDiningDescription] = useState(website.diningDescription);
  const [address, setAddress] = useState(website.address);
  const [phone, setPhone] = useState(website.phone);
  const [email, setEmail] = useState(website.email);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateWebsiteSettings({
      hotelName: hotelName.trim() || 'Aurelia Grand',
      tagline: tagline.trim(),
      heroHeadline: heroHeadline.trim(),
      heroDescription: heroDescription.trim(),
      aboutHeadline: aboutHeadline.trim(),
      diningHeadline: diningHeadline.trim(),
      diningDescription: diningDescription.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: email.trim(),
    });
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
            Website Management
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Publish or update public hotel website copy, contact channels, and review incoming
            concierge inquiries.
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => updateWebsiteSettings({ published: !website.published })}
            className={`px-gutter-md py-gutter-sm rounded font-label text-label-md border ${
              website.published
                ? 'bg-success-container text-on-success-container border-success/20'
                : 'bg-warning-container text-on-warning-container border-warning/20'
            }`}
          >
            {website.published ? 'Status: Published' : 'Status: Unpublished'}
          </button>
          <button
            type="button"
            onClick={onPreviewPublic}
            className="px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md inline-flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-title-md">open_in_new</span>
            <span>View Live Website</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h2 className="font-headline text-headline-sm">Public Content &amp; Contact Copy</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Property Wordmark
              </label>
              <input
                type="text"
                value={hotelName}
                onChange={(e) => setHotelName(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Hero Eyebrow Tagline
              </label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
              Hero Headline
            </label>
            <input
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
              Hero Description
            </label>
            <textarea
              rows={2}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
            />
          </div>

          <div>
            <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
              About Headline
            </label>
            <input
              type="text"
              value={aboutHeadline}
              onChange={(e) => setAboutHeadline(e.target.value)}
              className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Dining Room Title
              </label>
              <input
                type="text"
                value={diningHeadline}
                onChange={(e) => setDiningHeadline(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
            <div>
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Dining Hours Note
              </label>
              <input
                type="text"
                value={diningDescription}
                onChange={(e) => setDiningDescription(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="sm:col-span-3">
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Front Desk Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md tabular-nums bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
                Concierge Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
              />
            </div>
          </div>

          <div className="flex justify-end pt-gutter-sm border-t border-light-outline-variant">
            <button
              type="submit"
              className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Publish Website Changes
            </button>
          </div>
        </form>

        {/* Concierge Inquiries Queue */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
          <h2 className="font-headline text-headline-sm">
            Incoming Concierge Inquiries ({inquiries.filter((i) => !i.resolved).length} Open)
          </h2>
          <div className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
            {inquiries.length === 0 ? (
              <p className="p-gutter-lg text-body-md text-light-on-surface-variant">
                No inquiries received yet.
              </p>
            ) : (
              inquiries.map((inq) => (
                <div key={inq.id} className="p-gutter-md flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md">
                      {inq.name} · {inq.interest}
                    </span>
                    <span
                      className={`px-gutter-sm py-0.5 rounded font-label text-label-sm ${
                        inq.resolved
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-warning-container text-on-warning-container'
                      }`}
                    >
                      {inq.resolved ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {inq.contact} · {inq.createdAt}
                  </p>
                  <p className="font-body text-body-md">{inq.message}</p>
                  {!inq.resolved && (
                    <div className="pt-gutter-xs">
                      <button
                        type="button"
                        onClick={() => resolveInquiry(inq.id)}
                        className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                      >
                        Mark Resolved
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const GalleryManagementView: React.FC = () => {
  const { gallery, addGalleryItem, toggleGalleryVisibility, deleteGalleryItem } = useHotel();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GalleryCategory>('hotel');
  const [presetImage, setPresetImage] = useState(DESIGN_IMAGES.heroExterior);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGalleryItem({
      title: title.trim(),
      category,
      imageUrl: presetImage,
      visible: true,
    });
    setTitle('');
  };

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface">
          Gallery Management
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Curate property photography displayed in the public website gallery.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md p-gutter-md grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-end"
      >
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Caption / Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Evening Courtyard Lounge"
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          />
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as GalleryCategory)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            <option value="hotel">Hotel</option>
            <option value="rooms">Rooms</option>
            <option value="food">Food</option>
            <option value="vehicles">Vehicles</option>
          </select>
        </div>
        <div>
          <label className="block font-label text-label-sm text-light-on-surface-variant mb-gutter-xs">
            Photo Asset
          </label>
          <select
            value={presetImage}
            onChange={(e) => setPresetImage(e.target.value)}
            className="w-full rounded border border-light-outline-variant px-gutter-sm py-gutter-xs text-body-md bg-light-surface dark:bg-dark-surface-container-low"
          >
            <option value={DESIGN_IMAGES.heroExterior}>Twilight Facade</option>
            <option value={DESIGN_IMAGES.galleryLobby}>Travertine Lobby</option>
            <option value={DESIGN_IMAGES.roomDeluxe}>Deluxe King Room</option>
            <option value={DESIGN_IMAGES.roomSuite}>Executive Suite</option>
            <option value={DESIGN_IMAGES.foodSignature}>The Veranda Dish</option>
            <option value={DESIGN_IMAGES.vehicleSedan}>Executive Sedan</option>
          </select>
        </div>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-label text-label-md h-[38px]"
        >
          Add Photo
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
        {gallery.map((item) => (
          <div
            key={item.id}
            className="bg-light-surface dark:bg-dark-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden flex flex-col"
          >
            <SafeImage
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-44 object-cover"
              fallbackIcon="photo_library"
            />
            <div className="p-gutter-md flex items-center justify-between gap-gutter-sm">
              <div>
                <p className="font-label text-label-md">{item.title}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant capitalize">
                  {item.category} · {item.visible ? 'Visible' : 'Hidden'}
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => toggleGalleryVisibility(item.id)}
                  className="font-label text-label-sm text-light-secondary hover:underline"
                >
                  {item.visible ? 'Hide' : 'Show'}
                </button>
                <button
                  type="button"
                  onClick={() => deleteGalleryItem(item.id)}
                  className="font-label text-label-sm text-error hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
