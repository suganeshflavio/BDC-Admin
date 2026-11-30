'use client';

import React, { useState, useEffect } from 'react';
import { AboutUs, AboutUsInput, ChurchBranch } from '@/lib/types';
import { api } from '@/lib/api';
import { useToast } from '@/context/toast-context';
import {
  Building2,
  Phone,
  Church,
  Save,
  RotateCcw,
  Smartphone,
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  Navigation,
  Globe,
} from 'lucide-react';

interface BranchFormItem extends ChurchBranch {
  tempKey: string;
}

export default function AboutUsManager() {
  const { successToast, errorToast } = useToast();

  const [initialData, setInitialData] = useState<AboutUs | null>(null);
  const [churchName, setChurchName] = useState('');
  const [ministryName, setMinistryName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [description, setDescription] = useState('');
  const [branches, setBranches] = useState<BranchFormItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const data = await api.aboutUs.get();
        setInitialData(data);
        setChurchName(data.church_name || '');
        setMinistryName(data.ministry_name || '');
        setContactNumber(data.contact_number || '');
        setDescription(data.description || '');
        setBranches(
          (data.branches || []).map((b, idx) => ({
            ...b,
            tempKey: b.id ? `branch-${b.id}` : `temp-${Date.now()}-${idx}`,
          }))
        );
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to load About Us details';
        errorToast(msg);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [errorToast]);

  const handleReset = () => {
    if (initialData) {
      setChurchName(initialData.church_name || '');
      setMinistryName(initialData.ministry_name || '');
      setContactNumber(initialData.contact_number || '');
      setDescription(initialData.description || '');
      setBranches(
        (initialData.branches || []).map((b, idx) => ({
          ...b,
          tempKey: b.id ? `branch-${b.id}` : `temp-${Date.now()}-${idx}`,
        }))
      );
      successToast('Form reset to saved church information.');
    }
  };

  const handleAddBranch = () => {
    const newBranch: BranchFormItem = {
      tempKey: `temp-${Date.now()}-${Math.random()}`,
      name: '',
      city: '',
      address: '',
      contact_number: '',
      map_url: '',
      is_main: branches.filter((b) => !b._destroy).length === 0,
      position: branches.length,
    };
    setBranches([...branches, newBranch]);
  };

  const handleUpdateBranch = (key: string, updates: Partial<ChurchBranch>) => {
    setBranches((prev) =>
      prev.map((b) => {
        if (b.tempKey === key) {
          return { ...b, ...updates };
        }
        // If this branch is marked as main, uncheck others
        if (updates.is_main) {
          return { ...b, is_main: false };
        }
        return b;
      })
    );
  };

  const handleRemoveBranch = (key: string) => {
    setBranches((prev) =>
      prev
        .map((b) => {
          if (b.tempKey === key) {
            if (b.id) {
              return { ...b, _destroy: true };
            }
            return null;
          }
          return b;
        })
        .filter(Boolean) as BranchFormItem[]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!churchName.trim()) {
      errorToast('Church Name is required.');
      return;
    }

    // Validate active branches
    const activeBranches = branches.filter((b) => !b._destroy);
    for (let i = 0; i < activeBranches.length; i++) {
      const b = activeBranches[i];
      if (!b.city.trim()) {
        errorToast(`Branch #${i + 1}: City is required.`);
        return;
      }
      if (!b.address.trim()) {
        errorToast(`Branch #${i + 1} (${b.city}): Church Address is required.`);
        return;
      }
    }

    setIsSaving(true);
    try {
      const branchesAttributes = branches.map((b, idx) => ({
        ...(b.id ? { id: b.id } : {}),
        name: b.name?.trim() || '',
        city: b.city.trim(),
        address: b.address.trim(),
        contact_number: b.contact_number?.trim() || '',
        map_url: b.map_url?.trim() || '',
        is_main: Boolean(b.is_main),
        position: idx,
        ...(b._destroy ? { _destroy: true } : {}),
      }));

      const payload: AboutUsInput = {
        church_name: churchName.trim(),
        ministry_name: ministryName.trim(),
        contact_number: contactNumber.trim(),
        description: description.trim(),
        branches_attributes: branchesAttributes,
      };

      const updated = await api.aboutUs.update(payload);
      setInitialData(updated);
      setBranches(
        (updated.branches || []).map((b, idx) => ({
          ...b,
          tempKey: b.id ? `branch-${b.id}` : `temp-${Date.now()}-${idx}`,
        }))
      );
      successToast('Church details & branch addresses updated successfully!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save changes';
      errorToast(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const visibleBranches = branches.filter((b) => !b._destroy);

  return (
    <div className="space-y-6 pb-20 md:pb-8 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-sky-600 via-sky-700 to-blue-800 border border-sky-400/20 shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-lime-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2 relative z-10">
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase bg-white/20 text-white border border-white/30 backdrop-blur-md">
            Admin / About Us
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-lime-400 text-slate-950">
            Live Settings
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white mt-2 relative z-10">
          Church, Ministry & Branch Locations
        </h1>
        <p className="text-xs sm:text-sm text-sky-100 mt-1 relative z-10">
          Configure church name, ministry overview, and multiple branch addresses across different cities displayed to the congregation.
        </p>
      </div>

      {isLoading ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-sky-100 shadow-sm flex flex-col items-center justify-center">
          <div className="w-8 h-8 border-2 border-sky-500/30 border-t-sky-600 rounded-full animate-spin mb-3" />
          <p className="text-xs text-slate-500">Loading church & branch details...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Edit Form */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSave} className="space-y-6">
              {/* Church Information Card */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-sky-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
                  <Church className="w-4 h-4 text-sky-600" />
                  <h2 className="text-sm font-bold text-slate-900">General Church & Ministry Profile</h2>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Church Name *
                  </label>
                  <div className="relative">
                    <Church className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={churchName}
                      onChange={(e) => setChurchName(e.target.value)}
                      placeholder="Bethesda Deliverance Church"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ministry Name
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={ministryName}
                      onChange={(e) => setMinistryName(e.target.value)}
                      placeholder="The Feet of Heavenly Father Ministries"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Central Helpline / Prayer Line
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="tel"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="94436-94891"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Ministry Mission & Overview (Tamil / English)
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="இந்த ஊழியத்தின் மூலமாக தேவனுடைய வார்த்தையை அறிவித்து..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 leading-relaxed"
                  />
                </div>
              </div>

              {/* Church Branches Section */}
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-sky-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <div>
                      <h2 className="text-sm font-bold text-slate-900">Church Branch Locations</h2>
                      <p className="text-[11px] text-slate-500">
                        Branches share church & ministry name, but have differing city and address details.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddBranch}
                    className="px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Branch</span>
                  </button>
                </div>

                {visibleBranches.length === 0 ? (
                  <div className="p-6 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
                    <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-medium text-slate-600">No branch addresses added yet</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Click &quot;Add Branch&quot; to specify your church&apos;s city and branch address details.
                    </p>
                    <button
                      type="button"
                      onClick={handleAddBranch}
                      className="mt-3 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700 transition-colors inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add First Branch
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleBranches.map((branch, index) => (
                      <div
                        key={branch.tempKey}
                        className={`p-4 rounded-xl border transition-all ${
                          branch.is_main
                            ? 'border-emerald-300 bg-emerald-50/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-slate-800 text-white text-[11px] font-bold flex items-center justify-center">
                              {index + 1}
                            </span>
                            <span className="text-xs font-bold text-slate-800">
                              {branch.city ? `${branch.city} Branch` : `Branch #${index + 1}`}
                            </span>
                            {branch.is_main && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Main Church
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={Boolean(branch.is_main)}
                                onChange={(e) =>
                                  handleUpdateBranch(branch.tempKey, { is_main: e.target.checked })
                                }
                                className="w-3.5 h-3.5 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500"
                              />
                              <span>Main Branch</span>
                            </label>

                            <button
                              type="button"
                              onClick={() => handleRemoveBranch(branch.tempKey)}
                              className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete branch"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Branch / Place Name
                            </label>
                            <input
                              type="text"
                              value={branch.name || ''}
                              onChange={(e) =>
                                handleUpdateBranch(branch.tempKey, { name: e.target.value })
                              }
                              placeholder="e.g. Main Church or Anna Nagar"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              City *
                            </label>
                            <input
                              type="text"
                              required
                              value={branch.city || ''}
                              onChange={(e) =>
                                handleUpdateBranch(branch.tempKey, { city: e.target.value })
                              }
                              placeholder="Chennai, Madurai, Coimbatore..."
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs font-semibold focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Ministry Mission & Overview (Tamil / English) *
                            </label>
                            <textarea
                              rows={2}
                              required
                              value={branch.address || ''}
                              onChange={(e) =>
                                handleUpdateBranch(branch.tempKey, { address: e.target.value })
                              }
                              placeholder="Door No, Street Name, Area, Landmark, Pincode"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200 leading-relaxed"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Branch Phone (Optional)
                            </label>
                            <input
                              type="tel"
                              value={branch.contact_number || ''}
                              onChange={(e) =>
                                handleUpdateBranch(branch.tempKey, {
                                  contact_number: e.target.value,
                                })
                              }
                              placeholder="94436-94891"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs font-mono focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                              Google Maps Link (Optional)
                            </label>
                            <input
                              type="url"
                              value={branch.map_url || ''}
                              onChange={(e) =>
                                handleUpdateBranch(branch.tempKey, { map_url: e.target.value })
                              }
                              placeholder="https://maps.google.com/?q=..."
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-xs font-mono focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-200"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-sky-500/25 flex items-center gap-2 transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save All Details & Branches</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Live Mobile App Preview */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 px-1">
              <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                <Smartphone className="w-4 h-4 text-sky-600" />
                Live Congregation App Preview
              </span>
              <span className="text-[10px] text-lime-700 font-semibold flex items-center gap-1 bg-lime-50 px-2 py-0.5 rounded-full border border-lime-200">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                Live Sync
              </span>
            </div>

            <div className="bg-gradient-to-b from-sky-50/80 via-white to-slate-50 rounded-3xl p-5 border border-sky-200/80 shadow-xl space-y-4">
              {/* App Header Preview */}
              <div className="text-center pb-3 border-b border-sky-100">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-500 via-sky-600 to-blue-600 mx-auto flex items-center justify-center text-white font-bold text-lg shadow-md shadow-sky-500/30 mb-2">
                  <Church className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {churchName || 'Bethesda Deliverance Church'}
                </h3>
                <p className="text-xs text-sky-700 font-semibold mt-0.5">
                  {ministryName || 'The Feet of Heavenly Father Ministries'}
                </p>
              </div>

              {/* Contact Card */}
              {contactNumber && (
                <div className="p-3 rounded-xl bg-white border border-sky-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-lime-50 text-lime-700 border border-lime-200">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase font-semibold">Prayer Helpline</div>
                      <div className="text-xs font-mono font-bold text-slate-900">{contactNumber}</div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-lime-100 text-lime-800 border border-lime-200 font-semibold">
                    Call Church
                  </span>
                </div>
              )}

              {/* Ministry Description */}
              {description && (
                <div className="p-3.5 rounded-xl bg-white border border-sky-100 shadow-sm space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">About Our Ministry</div>
                  <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                    {description}
                  </p>
                </div>
              )}

              {/* Branches Preview */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                    Church Branches & Locations
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {visibleBranches.length} {visibleBranches.length === 1 ? 'branch' : 'branches'}
                  </span>
                </div>

                {visibleBranches.length === 0 ? (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 text-center text-xs text-slate-400">
                    No branches configured
                  </div>
                ) : (
                  <div className="space-y-2">
                    {visibleBranches.map((b, i) => (
                      <div
                        key={b.tempKey || i}
                        className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900">
                            {b.name || (b.city ? `${b.city} Branch` : `Branch #${i + 1}`)}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-sky-100 text-sky-800">
                            {b.city || 'City'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 leading-snug">
                          {b.address || 'Address pending...'}
                        </p>
                        <div className="flex items-center justify-between pt-1 text-[10px] text-slate-500">
                          {b.contact_number ? (
                            <span className="flex items-center gap-1 font-mono">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {b.contact_number}
                            </span>
                          ) : (
                            <span />
                          )}
                          {b.map_url && (
                            <span className="text-sky-600 font-semibold flex items-center gap-0.5">
                              <Navigation className="w-3 h-3" />
                              Maps
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 text-center text-[10px] text-slate-400">
                Preview reflects live screen in mobile app
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
