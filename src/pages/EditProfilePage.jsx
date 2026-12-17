import React, { useRef, useState } from 'react';
import { Camera, Check, Plus, Sparkles, Palette, Utensils, Shirt, Image as ImageIcon, Save, ShieldCheck, Trash2, Globe, Lock } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function EditProfilePage({
  selectedMember,
  selectedIsGolden,
  editSavedNotice,
  onSaveOwnProfile,
  memberForm,
  setMemberForm,
  avatarFile,
  setAvatarFile,
  specialDatesList,
  setSpecialDatesList,
  toggleChoiceValue,
  colourChoices,
  foodChoices,
  dressChoices,
  savingMember,
  memberPhotos,
  showAddMemory,
  setShowAddMemory,
  onUploadMemory,
  memoryForm,
  setMemoryForm,
  setMediaFile,
  uploading
}) {
  const { currentHue, currentAlpha } = useTheme();
  const avatarInputRef = useRef(null);
  const memoryInputRef = useRef(null);

  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarFileName, setAvatarFileName] = useState('');
  const [memoryFileName, setMemoryFileName] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!selectedMember) return null;

  const lampOutlineColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampGlowColor = `hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 60% / calc(0.28 + ${currentAlpha} * 0.42))`;

  const activePhotoSrc =
    avatarPreview ||
    memberForm?.avatar_url ||
    selectedMember?.avatar_url ||
    '';

  const handleAvatarSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSuccessMsg('');
    setErrorMsg('');
    setAvatarFileName(file.name);
    setAvatarFile?.(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleMemoryFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMemoryFileName(file.name);
    setMediaFile?.(file);
  };

  const handleSaveSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    try {
      if (typeof onSaveOwnProfile === 'function') {
        await onSaveOwnProfile(e);
      }
      setAvatarFile?.(null);
      setAvatarPreview('');
      setAvatarFileName('');
      if (avatarInputRef.current) {
        avatarInputRef.current.value = '';
      }
      setSuccessMsg('Successfully updated!');
    } catch (err) {
      console.error(err);
      setSuccessMsg('');
      setErrorMsg(err?.message || 'Save failed');
    }
  };

  const finalStatus = successMsg || editSavedNotice;

  const renderChoiceBox = (label, icon, choices, fieldKey, placeholder) => {
    const currentVal = memberForm?.[fieldKey] || '';
    const selectedList = currentVal.split(',').map((s) => s.trim()).filter(Boolean);

    return (
      <div
        className="ep-lamp-box"
        style={{
          backgroundColor: '#0f172a',
          borderRadius: '12px',
          padding: '14px'
        }}
      >
        <label
          style={{
            fontSize: '12.5px',
            color: '#ffffff',
            fontWeight: '700',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '8px'
          }}
        >
          {icon} {label} (Multiple Choice + Box)
        </label>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
          {(choices || []).map((choice) => {
            const active = selectedList.includes(choice);
            return (
              <button
                key={choice}
                type="button"
                className="ep-lamp-chip"
                onClick={() =>
                  setMemberForm((prev) => ({
                    ...prev,
                    [fieldKey]: toggleChoiceValue(prev?.[fieldKey] || '', choice)
                  }))
                }
                style={{
                  padding: '5px 10px',
                  borderRadius: '999px',
                  fontSize: '11.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  backgroundColor: active ? '#1e293b' : '#111827',
                  color: '#ffffff'
                }}
              >
                {active ? '✓ ' : '+ '}{choice}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          className="ep-lamp-input"
          placeholder={placeholder}
          value={currentVal}
          onChange={(e) => setMemberForm((prev) => ({ ...prev, [fieldKey]: e.target.value }))}
          style={{
            width: '100%',
            boxSizing: 'border-box',
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#1e293b',
            color: '#ffffff',
            fontSize: '13.5px'
          }}
        />
      </div>
    );
  };

  return (
    <div
      style={{
        maxWidth: '760px',
        margin: '0 auto',
        '--ep-lamp': lampOutlineColor,
        '--ep-glow': lampGlowColor
      }}
    >
      <style>{`
        .ep-lamp-card {
          border: 1.5px solid var(--ep-lamp) !important;
          box-shadow: 0 0 22px var(--ep-glow) !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .ep-lamp-box {
          border: 1.5px solid var(--ep-lamp) !important;
          box-shadow: 0 0 12px var(--ep-glow) !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .ep-lamp-input,
        .ep-lamp-input:hover,
        .ep-lamp-input:focus {
          border: 1.5px solid var(--ep-lamp) !important;
          box-shadow: 0 0 10px var(--ep-glow) !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .ep-lamp-chip,
        .ep-lamp-chip:hover,
        .ep-lamp-chip:focus {
          border: 1.5px solid var(--ep-lamp) !important;
          box-shadow: 0 0 10px var(--ep-glow) !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .ep-lamp-btn,
        .ep-lamp-btn:hover,
        .ep-lamp-btn:focus {
          border: 1.5px solid var(--ep-lamp) !important;
          box-shadow: 0 0 14px var(--ep-glow) !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease, transform 0.15s ease;
        }
      `}</style>

      <div style={{ display: 'grid', gap: '24px' }}>
        <div
          className="ep-lamp-card"
          style={{
            backgroundColor: '#16181d',
            borderRadius: '16px',
            padding: '26px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '18px' }}>
            <div>
              <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '4px' }}>
                <ShieldCheck size={15} color={lampOutlineColor} /> Verified Access
              </div>
              <h2 style={{ margin: 0, fontSize: '22px', color: '#ffffff' }}>
                Edit Profile — {memberForm?.full_name || selectedMember?.full_name}
              </h2>
            </div>

            {finalStatus && (
              <div
                className="ep-lamp-box"
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  fontSize: '13.5px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Check size={17} color={lampOutlineColor} /> {finalStatus}
              </div>
            )}
          </div>

          <form onSubmit={handleSaveSubmit} style={{ display: 'grid', gap: '16px' }}>
            {!selectedIsGolden && (
              <div
                className="ep-lamp-box"
                style={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  padding: '14px'
                }}
              >
                <div style={{ fontSize: '13px', color: '#ffffff', fontWeight: '700', marginBottom: '8px' }}>
                  Profile Visibility (Public / Private)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button
                    type="button"
                    className="ep-lamp-btn"
                    onClick={() => setMemberForm((prev) => ({ ...prev, is_public: false }))}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      backgroundColor: !memberForm?.is_public ? '#232730' : '#111827',
                      color: '#ffffff',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Lock size={15} color={lampOutlineColor} /> Private (Family Only)
                  </button>

                  <button
                    type="button"
                    className="ep-lamp-btn"
                    onClick={() => setMemberForm((prev) => ({ ...prev, is_public: true }))}
                    style={{
                      padding: '10px',
                      borderRadius: '8px',
                      backgroundColor: memberForm?.is_public ? '#232730' : '#111827',
                      color: '#ffffff',
                      fontWeight: '700',
                      fontSize: '13px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px'
                    }}
                  >
                    <Globe size={15} color={lampOutlineColor} /> Public (Everyone)
                  </button>
                </div>
              </div>
            )}

            <div
              className="ep-lamp-box"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                backgroundColor: '#0f172a',
                padding: '14px',
                borderRadius: '10px'
              }}
            >
              {activePhotoSrc ? (
                <img
                  src={activePhotoSrc}
                  alt="Profile"
                  className="ep-lamp-box"
                  style={{ width: '68px', height: '68px', borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <div
                  className="ep-lamp-box"
                  style={{ width: '68px', height: '68px', borderRadius: '50%', backgroundColor: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Camera size={26} color={lampOutlineColor} />
                </div>
              )}
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#ffffff', marginBottom: '6px' }}>Update Profile Picture:</div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarSelect}
                  style={{ display: 'none' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="ep-lamp-btn"
                    onClick={() => avatarInputRef.current?.click()}
                    style={{
                      backgroundColor: '#1e293b',
                      color: '#ffffff',
                      padding: '7px 14px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Choose Picture
                  </button>
                  <span style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>
                    {avatarFileName || avatarFile?.name || 'No picture chosen yet'}
                  </span>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>Full Name:</label>
                <input
                  required
                  className="ep-lamp-input"
                  value={memberForm?.full_name || ''}
                  onChange={(e) => setMemberForm((prev) => ({ ...prev, full_name: e.target.value }))}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>Date of Birth:</label>
                <input
                  type="date"
                  className="ep-lamp-input"
                  value={memberForm?.birth_date || ''}
                  onChange={(e) => setMemberForm((prev) => ({ ...prev, birth_date: e.target.value }))}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', marginTop: '4px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>Father&apos;s Name:</label>
                <input
                  className="ep-lamp-input"
                  value={memberForm?.father_name || ''}
                  onChange={(e) => setMemberForm((prev) => ({ ...prev, father_name: e.target.value }))}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', marginTop: '4px' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>Mother&apos;s Name:</label>
                <input
                  className="ep-lamp-input"
                  value={memberForm?.mother_name || ''}
                  onChange={(e) => setMemberForm((prev) => ({ ...prev, mother_name: e.target.value }))}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', marginTop: '4px' }}
                />
              </div>
            </div>

            {Array.isArray(specialDatesList) && (
              <div
                className="ep-lamp-box"
                style={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'grid',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <label style={{ fontSize: '13.5px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={16} color={lampOutlineColor} /> Special Dates &amp; Descriptions
                  </label>
                  <button
                    type="button"
                    className="ep-lamp-btn"
                    onClick={() => setSpecialDatesList([...specialDatesList, { date: '', description: '' }])}
                    style={{
                      backgroundColor: '#1e293b',
                      color: '#fff',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Plus size={14} color={lampOutlineColor} /> Add Another Special Date
                  </button>
                </div>

                {specialDatesList.map((entry, index) => (
                  <div
                    key={index}
                    className="ep-lamp-box"
                    style={{
                      backgroundColor: '#1e293b',
                      borderRadius: '10px',
                      padding: '12px',
                      display: 'grid',
                      gap: '8px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700' }}>Special Date #{index + 1}</span>
                      {specialDatesList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setSpecialDatesList(specialDatesList.filter((_, i) => i !== index))}
                          style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11.5px' }}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      className="ep-lamp-input"
                      placeholder="Enter special date (e.g., 29 September 2023)"
                      value={entry.date || ''}
                      onChange={(e) => {
                        const updated = [...specialDatesList];
                        updated[index] = { ...updated[index], date: e.target.value };
                        setSpecialDatesList(updated);
                      }}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', fontSize: '13px' }}
                    />
                    <textarea
                      rows={2}
                      className="ep-lamp-input"
                      placeholder="Write description about this special date..."
                      value={entry.description || ''}
                      onChange={(e) => {
                        const updated = [...specialDatesList];
                        updated[index] = { ...updated[index], description: e.target.value };
                        setSpecialDatesList(updated);
                      }}
                      style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', borderRadius: '8px', backgroundColor: '#0f172a', color: '#fff', fontSize: '13px' }}
                    />
                  </div>
                ))}
              </div>
            )}

            {renderChoiceBox('Favourite Colour', <Palette size={14} color={lampOutlineColor} />, colourChoices, 'favourite_colour', 'Selected or type favourite colour(s)...')}
            {renderChoiceBox('Favourite Food', <Utensils size={14} color={lampOutlineColor} />, foodChoices, 'favourite_food', 'Selected or type favourite food(s)...')}
            {renderChoiceBox('Favourite Dress', <Shirt size={14} color={lampOutlineColor} />, dressChoices, 'favourite_dress', 'Selected or type favourite dress(es)...')}

            <button
              disabled={Boolean(savingMember)}
              type="submit"
              className="ep-lamp-btn"
              style={{
                backgroundColor: '#1e293b',
                color: '#ffffff',
                padding: '13px',
                borderRadius: '10px',
                fontSize: '15px',
                fontWeight: '800',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
            >
              <Save size={18} color={lampOutlineColor} /> {savingMember ? 'Saving...' : 'Save'}
            </button>

            {errorMsg && (
              <div style={{ backgroundColor: '#450a0a', border: '1px solid #f87171', color: '#fecaca', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: '700', textAlign: 'center' }}>
                {errorMsg}
              </div>
            )}

            {finalStatus && (
              <div
                className="ep-lamp-box"
                style={{
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  fontSize: '14px',
                  fontWeight: '700',
                  textAlign: 'center',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Check size={18} color={lampOutlineColor} /> {finalStatus}
              </div>
            )}
          </form>
        </div>

        <div
          className="ep-lamp-card"
          style={{
            backgroundColor: '#16181d',
            borderRadius: '16px',
            padding: '24px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ margin: 0, fontSize: '17px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ImageIcon size={18} color={lampOutlineColor} /> Pictures ({memberPhotos?.length || 0})
            </h3>
            <button
              type="button"
              className="ep-lamp-btn"
              onClick={() => setShowAddMemory(!showAddMemory)}
              style={{
                backgroundColor: '#1e293b',
                color: '#ffffff',
                padding: '8px 14px',
                borderRadius: '8px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Plus size={16} color={lampOutlineColor} /> Add Picture
            </button>
          </div>

          {showAddMemory && (
            <form
              onSubmit={(e) => onUploadMemory(e, selectedMember.id)}
              className="ep-lamp-box"
              style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '12px', marginBottom: '16px', display: 'grid', gap: '10px' }}
            >
              <input
                required
                className="ep-lamp-input"
                placeholder="Picture Caption / Title"
                value={memoryForm?.title || ''}
                onChange={(e) => setMemoryForm((prev) => ({ ...prev, title: e.target.value }))}
                style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#1e293b', color: '#fff' }}
              />
              <input
                ref={memoryInputRef}
                type="file"
                accept="image/*,video/*"
                required
                onChange={handleMemoryFileSelect}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="ep-lamp-btn"
                  onClick={() => memoryInputRef.current?.click()}
                  style={{
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Choose File
                </button>
                <span style={{ fontSize: '12px', color: '#e4e4e7', fontWeight: '600' }}>
                  {memoryFileName || 'No file chosen yet'}
                </span>
              </div>
              <button
                disabled={uploading}
                type="submit"
                className="ep-lamp-btn"
                style={{ backgroundColor: '#1e293b', color: '#fff', padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
              >
                {uploading ? 'Uploading...' : 'Upload Picture'}
              </button>
            </form>
          )}

          {Array.isArray(memberPhotos) && memberPhotos.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
              {memberPhotos.map((p) => (
                <div key={p.id} className="ep-lamp-box" style={{ backgroundColor: '#0f172a', borderRadius: '10px', overflow: 'hidden' }}>
                  <img src={p.media_url} alt={p.title} style={{ width: '100%', height: '130px', objectFit: 'cover' }} />
                  <div style={{ padding: '8px', fontSize: '12.5px', fontWeight: '600', color: '#ffffff' }}>{p.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}