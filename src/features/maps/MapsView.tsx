import React, { useState } from 'react';
import { Compass, MapPin, Navigation, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ActionButton,
  EmptyState,
  PrototypeNotice,
  SectionHeader,
  SurfaceCard,
} from '../../components/ui/Primitives';
import { SavedLocation } from '../../types/transformation';

const compactCls =
  'px-3.5 py-2.5 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs text-[#263229] dark:text-[#F5F7F2] focus:outline-none focus:border-[#398B18] dark:focus:border-[#70B92C]';

export function MapsView() {
  const { state, setState, notify } = useApp();
  const [search, setSearch] = useState('');
  const [origin, setOrigin] = useState('Current Starting Point (Manual Entry)');
  const [destination, setDestination] = useState(state.savedLocations[0]?.name || 'Central University Library');
  const [directionsPreview, setDirectionsPreview] = useState<string[] | null>(null);

  const [newName, setNewName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCategory, setNewCategory] = useState<SavedLocation['category']>('Study');
  const [locError, setLocError] = useState('');

  const filteredLocations = state.savedLocations.filter(
    (loc) =>
      !search.trim() ||
      loc.name.toLowerCase().includes(search.toLowerCase()) ||
      loc.address.toLowerCase().includes(search.toLowerCase())
  );

  const generateDirectionsPreview = (e: React.FormEvent) => {
    e.preventDefault();
    setDirectionsPreview([
      `Origin: ${origin}`,
      `Proceed along main pedestrian corridor toward ${destination}.`,
      `Route planning preview ready. Live turn-by-turn GPS navigation will connect once a Maps API key and device location permission are configured.`,
    ]);
    notify('Directions preview generated');
  };

  const addLocation = (e: React.FormEvent) => {
    e.preventDefault();
    setLocError('');
    if (!newName.trim() || !newAddress.trim()) {
      setLocError('Please provide both a place name and an address or campus building.');
      return;
    }
    setState((prev) => ({
      ...prev,
      savedLocations: [
        ...prev.savedLocations,
        {
          id: `loc-${Date.now()}`,
          name: newName.trim(),
          address: newAddress.trim(),
          category: newCategory,
          reminderEnabled: false,
        },
      ],
    }));
    setNewName('');
    setNewAddress('');
    notify('Saved location added');
  };

  const toggleLocationReminder = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedLocations: prev.savedLocations.map((l) =>
        l.id === id ? { ...l, reminderEnabled: !l.reminderEnabled } : l
      ),
    }));
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Maps & Location Services"
        subtitle="Search places, preview directions, manage saved locations, and configure location-based reminder preferences."
      />

      <PrototypeNotice>
        Map Integration Placeholder: Google Maps API credentials are not configured in this prototype, and device GPS permissions have not been requested. No fabricated live GPS coordinates are displayed.
      </PrototypeNotice>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <SurfaceCard padding="p-0" className="overflow-hidden">
            <div className="bg-[#EEF5E7] dark:bg-[#19251C] border-b border-[#263229]/10 dark:border-[#354439] p-6 min-h-[220px] flex flex-col items-center justify-center text-center">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-[#223027] text-[#398B18] dark:text-[#8BCB56] flex items-center justify-center border border-[#398B18]/20 dark:border-[#354439] mb-3">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2]">
                Interactive Map Viewport Placeholder
              </h3>
              <p className="text-xs text-[#263229]/70 dark:text-[#B5C1B5] max-w-md mt-1">
                Ready for Google Maps Platform integration. Select any saved place below or preview route directions.
              </p>
            </div>

            <form onSubmit={generateDirectionsPreview} className="p-5 space-y-3 bg-white dark:bg-[#223027]">
              <h4 className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2]">Directions Interface</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Starting point"
                  aria-label="Route starting point"
                  className={compactCls}
                />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Destination"
                  aria-label="Route destination"
                  className={compactCls}
                />
              </div>
              <ActionButton type="submit" size="sm">
                <Navigation className="w-3.5 h-3.5" />
                Preview Route
              </ActionButton>

              {directionsPreview && (
                <div className="mt-3 rounded-xl bg-[#FFFBEA] dark:bg-[#19251C] border border-[#263229]/10 dark:border-[#354439] p-3.5 space-y-1.5 text-xs text-[#263229]/80 dark:text-[#B5C1B5]">
                  {directionsPreview.map((step, idx) => (
                    <div key={idx}>{idx + 1}. {step}</div>
                  ))}
                </div>
              )}
            </form>
          </SurfaceCard>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <SurfaceCard>
            <h3 className="text-base font-semibold text-[#174B24] dark:text-[#F5F7F2] mb-3">Saved Locations & Reminders</h3>
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-[#263229]/45 dark:text-[#89988B] absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved places..."
                aria-label="Search saved places"
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#263229]/15 dark:border-[#354439] bg-white dark:bg-[#19251C] text-xs"
              />
            </div>

            {filteredLocations.length === 0 ? (
              <div className="mb-4">
                <EmptyState
                  icon={<MapPin className="w-5 h-5" />}
                  title="No matching saved places"
                  description="Clear the search filter or save a new location below."
                />
              </div>
            ) : (
              <div className="space-y-2.5 mb-4">
                {filteredLocations.map((loc) => (
                  <div key={loc.id} className="rounded-xl border border-[#263229]/10 dark:border-[#354439] p-3 bg-[#FFFBEA]/40 dark:bg-[#19251C]">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <MapPin className="w-4 h-4 text-[#398B18] dark:text-[#8BCB56] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setDestination(loc.name)}
                            className="text-sm font-semibold text-[#174B24] dark:text-[#F5F7F2] hover:underline text-left cursor-pointer"
                          >
                            {loc.name}
                          </button>
                          <div className="text-xs text-[#263229]/65 dark:text-[#89988B]">{loc.address} · {loc.category}</div>
                          {loc.reminderRule && (
                            <div className="text-[11px] text-[#398B18] dark:text-[#A5D977] mt-1">{loc.reminderRule}</div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            savedLocations: prev.savedLocations.filter((l) => l.id !== loc.id),
                          }))
                        }
                        className="p-1.5 text-[#263229]/45 dark:text-[#89988B] hover:text-red-700 dark:hover:text-red-300 cursor-pointer"
                        aria-label="Remove location"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-[#263229]/8 dark:border-[#354439] flex items-center justify-between text-xs">
                      <span className="text-[#263229]/70 dark:text-[#B5C1B5]">Location-based reminder</span>
                      <button
                        type="button"
                        onClick={() => toggleLocationReminder(loc.id)}
                        className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                          loc.reminderEnabled
                            ? 'bg-[#398B18] dark:bg-[#70B92C] text-white dark:text-[#111A14]'
                            : 'bg-[#EEF5E7] dark:bg-[#2B3A30] text-[#174B24] dark:text-[#B5C1B5]'
                        }`}
                      >
                        {loc.reminderEnabled ? 'Active' : 'Off'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={addLocation} className="space-y-2 pt-3 border-t border-[#263229]/10 dark:border-[#354439]">
              <div className="text-xs font-semibold text-[#174B24] dark:text-[#F5F7F2]">Save New Place</div>
              {locError && (
                <p role="alert" className="text-[11px] text-red-700 dark:text-red-300">
                  {locError}
                </p>
              )}
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Place name"
                aria-label="New place name"
                className={`w-full ${compactCls}`}
              />
              <input
                type="text"
                value={newAddress}
                onChange={(e) => setNewAddress(e.target.value)}
                placeholder="Address or campus building"
                aria-label="New place address"
                className={`w-full ${compactCls}`}
              />
              <div className="flex gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as SavedLocation['category'])}
                  aria-label="New place category"
                  className={compactCls}
                >
                  {['Study', 'Work', 'Wellness', 'Community'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <ActionButton type="submit" size="sm" className="flex-1">
                  <Plus className="w-3.5 h-3.5" />
                  Save Place
                </ActionButton>
              </div>
            </form>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}
