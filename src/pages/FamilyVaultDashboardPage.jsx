import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Crown,
  Edit3,
  KeyRound,
  Lock,
  Plus,
  Image as ImageIcon,
  Check,
  X,
  Users,
  ChevronRight
} from 'lucide-react';

export default function FamilyVaultDashboardPage({
  familyName,
  familyAvatarUrl,
  onUpdateFamilyName,
  onUpdateFamilyProfile,
  isFamilyCreator,
  loggedInMemberId,
  members,
  memories,
  onSelectMember,
  onOpenAddGrandparent,
  onOpenEditOwnProfile,
  showAddMemory,
  setShowAddMemory,
  memoryForm,
  setMemoryForm,
  setMediaFile,
  handleUploadMemory,
  uploading,
  onOpenKeyModal,
  onBackToGate
}) {
  const [isEditingFamily, setIsEditingFamily] = useState(false);
  const [draftFamilyName, setDraftFamilyName] = useState(familyName || '');
  const [draftAvatarFile, setDraftAvatarFile] = useState(null);
  const [draftAvatarPreview, setDraftAvatarPreview] = useState(familyAvatarUrl || '');
  const [savingFamily, setSavingFamily] = useState(false);
  const familyPhotoInputRef = useRef(null);

  useEffect(() => {
    setDraftFamilyName(familyName || '');
    setDraftAvatarPreview(familyAvatarUrl || '');
  }, [familyName, familyAvatarUrl]);

  const handleOpenFamilyEditor = () => {
    if (!isFamilyCreator) return;
    setDraftFamilyName(familyName || '');
    setDraftAvatarFile(null);
    setDraftAvatarPreview(familyAvatarUrl || '');
    setIsEditingFamily(true);
  };

  const handleFamilyPhotoPick = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDraftAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveFamilyHeader = async (e) => {
    e.preventDefault();
    if (!isFamilyCreator) return;
    const cleanedName = draftFamilyName.trim();
    if (!cleanedName) return;

    setSavingFamily(true);
    try {
      if (typeof onUpdateFamilyProfile === 'function') {
        await onUpdateFamilyProfile({
          name: cleanedName,
          avatarFile: draftAvatarFile,
          previewUrl: draftAvatarPreview
        });
      } else if (typeof onUpdateFamilyName === 'function') {
        await onUpdateFamilyName(cleanedName);
      }
      setIsEditingFamily(false);
      setDraftAvatarFile(null);
    } finally {
      setSavingFamily(false);
    }
  };

  const grandparents = (members || []).filter((m) =>
    ['grandfather', 'grandmother'].includes((m.relation || '').toLowerCase())
  );
  const regularMembers = (members || []).filter(
    (m) => !['grandfather', 'grandmother'].includes((m.relation || '').toLowerCase())
  );

  const activeCircleSrc = draftAvatarPreview || familyAvatarUrl || '';

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '20px 24px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
            {activeCircleSrc ? (
              <img
                src={activeCircleSrc}
                alt={familyName || 'Family'}
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid #fbbf24',
                  backgroundColor: '#0f172a',
                  flexShrink: 0
                }}
              />
            ) : (
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  backgroundColor: '#0f172a',
                  border: '2px solid #38bdf8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}
              >
                <Users size={22} color="#38bdf8" />
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0, fontSize: '24px', color: '#f8fafc', fontWeight: '800' }}>
                Welcome {familyName || 'Family'}
              </h2>

              {isFamilyCreator && (
                <button
                  type="button"
                  title="Edit Family Name & Picture"
                  onClick={handleOpenFamilyEditor}
                  style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #38bdf8',
                    color: '#38bdf8',
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <Edit3 size={15} />
                </button>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {isFamilyCreator && typeof onOpenKeyModal === 'function' && (
              <button
                type="button"
                onClick={onOpenKeyModal}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #fbbf24',
                  color: '#fbbf24',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <KeyRound size={14} /> Change Secret Key
              </button>
            )}

            {typeof onBackToGate === 'function' && (
              <button
                type="button"
                onClick={onBackToGate}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #475569',
                  color: '#e2e8f0',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: '700',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Lock size={14} /> Lock Vault
              </button>
            )}
          </div>
        </div>

        {isEditingFamily && isFamilyCreator && (
          <form
            onSubmit={handleSaveFamilyHeader}
            style={{
              marginTop: '18px',
              paddingTop: '18px',
              borderTop: '1px solid #334155',
              backgroundColor: '#0f172a',
              borderRadius: '12px',
              padding: '16px',
              display: 'grid',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              {draftAvatarPreview ? (
                <img
                  src={draftAvatarPreview}
                  alt="Family Preview"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #38bdf8'
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    backgroundColor: '#1e293b',
                    border: '1px dashed #475569',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <Camera size={22} color="#94a3b8" />
                </div>
              )}

              <div>
                <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#e2e8f0', marginBottom: '6px' }}>
                  Family Profile Picture:
                </div>
                <input
                  ref={familyPhotoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFamilyPhotoPick}
                  style={{ display: 'none' }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => familyPhotoInputRef.current?.click()}
                    style={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #38bdf8',
                      color: '#38bdf8',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Choose Family Picture
                  </button>
                  <span style={{ fontSize: '12px', color: draftAvatarFile ? '#34d399' : '#94a3b8' }}>
                    {draftAvatarFile ? draftAvatarFile.name : 'Current family picture active'}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '6px' }}>
                Family Name:
              </label>
              <input
                type="text"
                required
                value={draftFamilyName}
                onChange={(e) => setDraftFamilyName(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #38bdf8',
                  color: '#ffffff',
                  fontSize: '14px'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => {
                  setIsEditingFamily(false);
                  setDraftAvatarFile(null);
                  setDraftAvatarPreview(familyAvatarUrl || '');
                }}
                style={{
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  color: '#cbd5e1',
                  padding: '8px 14px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <X size={15} /> Cancel
              </button>

              <button
                type="submit"
                disabled={savingFamily}
                style={{
                  backgroundColor: '#10b981',
                  border: 'none',
                  color: '#064e3b',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Check size={15} /> {savingFamily ? 'Saving...' : 'Save Family'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* GRANDPARENT PROFILES */}
      <div
        style={{
          background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)',
          border: '1px solid #d97706',
          borderRadius: '16px',
          padding: '22px'
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            marginBottom: '16px'
          }}
        >
          <h3 style={{ margin: 0, fontSize: '16px', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Crown size={18} /> GRANDPARENT PROFILES
          </h3>

          {isFamilyCreator && typeof onOpenAddGrandparent === 'function' && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => onOpenAddGrandparent('Grandfather')}
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#291d06',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                + Add Grandfather
              </button>
              <button
                type="button"
                onClick={() => onOpenAddGrandparent('Grandmother')}
                style={{
                  backgroundColor: '#f59e0b',
                  color: '#291d06',
                  border: 'none',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                + Add Grandmother
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {grandparents.map((gp) => (
            <div
              key={gp.id}
              style={{
                backgroundColor: '#0f172a',
                border: '1px solid #fbbf24',
                borderRadius: '12px',
                padding: '16px',
                display: 'grid',
                gap: '10px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px' }}>
                  {gp.avatar_url ? (
                    <img
                      src={gp.avatar_url}
                      alt={gp.full_name}
                      style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        backgroundColor: '#451a03',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fbbf24',
                        fontWeight: '700'
                      }}
                    >
                      {(gp.full_name || 'G')[0]}
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: '700', color: '#f8fafc', fontSize: '15px' }}>{gp.full_name}</div>
                    <div style={{ fontSize: '12px', color: '#fbbf24', fontWeight: '600' }}>{gp.relation}</div>
                  </div>
                </div>

                {isFamilyCreator && typeof onOpenEditOwnProfile === 'function' && (
                  <button
                    type="button"
                    onClick={() => onOpenEditOwnProfile(gp)}
                    style={{
                      backgroundColor: '#291d06',
                      border: '1px solid #fbbf24',
                      color: '#fbbf24',
                      padding: '5px 10px',
                      borderRadius: '7px',
                      fontSize: '11.5px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    Edit
                  </button>
                )}
              </div>

              <div style={{ fontSize: '12.5px', color: '#cbd5e1', display: 'grid', gap: '4px' }}>
                <div><strong>Date of Birth:</strong> {gp.birth_date || 'Not added'}</div>
                <div><strong>Father&apos;s Name:</strong> {gp.father_name || 'Not added'}</div>
                <div><strong>Mother&apos;s Name:</strong> {gp.mother_name || 'Not added'}</div>
              </div>

              <button
                type="button"
                onClick={() => onSelectMember?.(gp)}
                style={{
                  marginTop: '2px',
                  width: '100%',
                  backgroundColor: '#1e293b',
                  border: '1px solid #475569',
                  color: '#f8fafc',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <span>Click here to know more</span>
                <ChevronRight size={15} color="#fbbf24" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* FAMILY MEMBERS */}
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '22px'
        }}
      >
        <h3 style={{ margin: '0 0 14px 0', fontSize: '16px', color: '#38bdf8' }}>
          Family Members ({regularMembers.length})
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
          {regularMembers.map((m) => {
            const isOwn = m.id === loggedInMemberId;
            return (
              <div
                key={m.id}
                style={{
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '12px',
                  padding: '16px',
                  display: 'grid',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '8px', flex: 1 }}>
                    {m.avatar_url ? (
                      <img
                        src={m.avatar_url}
                        alt={m.full_name}
                        style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #10b981' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '52px',
                          height: '52px',
                          borderRadius: '50%',
                          backgroundColor: '#1e293b',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#38bdf8',
                          fontWeight: '700'
                        }}
                      >
                        {(m.full_name || 'M')[0]}
                      </div>
                    )}
                    <div>
                      <div style={{ fontWeight: '700', color: '#f8fafc', fontSize: '14.5px' }}>{m.full_name}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{m.relation}</div>
                    </div>
                  </div>

                  {isOwn && typeof onOpenEditOwnProfile === 'function' && (
                    <button
                      type="button"
                      onClick={() => onOpenEditOwnProfile(m)}
                      style={{
                        backgroundColor: '#1e293b',
                        border: '1px solid #10b981',
                        color: '#34d399',
                        padding: '5px 10px',
                        borderRadius: '7px',
                        fontSize: '11.5px',
                        fontWeight: '700',
                        cursor: 'pointer'
                      }}
                    >
                      Edit
                    </button>
                  )}
                </div>

                <div style={{ fontSize: '12.5px', color: '#cbd5e1', display: 'grid', gap: '4px' }}>
                  <div><strong>Date of Birth:</strong> {m.birth_date || 'Not added'}</div>
                  <div><strong>Father&apos;s Name:</strong> {m.father_name || 'Not added'}</div>
                  <div><strong>Mother&apos;s Name:</strong> {m.mother_name || 'Not added'}</div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectMember?.(m)}
                  style={{
                    marginTop: '2px',
                    width: '100%',
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    color: '#e2e8f0',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <span>Click here to know more</span>
                  <ChevronRight size={15} color="#38bdf8" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* FAMILY MEMORIES */}
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '22px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={17} color="#38bdf8" /> Family Memories ({(memories || []).length})
          </h3>
          {typeof setShowAddMemory === 'function' && (
            <button
              type="button"
              onClick={() => setShowAddMemory(!showAddMemory)}
              style={{
                backgroundColor: '#10b981',
                color: '#064e3b',
                border: 'none',
                padding: '7px 13px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Plus size={15} /> Add Memory
            </button>
          )}
        </div>

        {showAddMemory && typeof handleUploadMemory === 'function' && (
          <form
            onSubmit={(e) => handleUploadMemory(e, null)}
            style={{
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '16px',
              display: 'grid',
              gap: '10px'
            }}
          >
            <input
              required
              placeholder="Memory Title"
              value={memoryForm?.title || ''}
              onChange={(e) => setMemoryForm((prev) => ({ ...prev, title: e.target.value }))}
              style={{ padding: '9px 12px', borderRadius: '8px', backgroundColor: '#1e293b', border: '1px solid #475569', color: '#fff' }}
            />
            <input
              type="file"
              accept="image/*,video/*"
              required
              onChange={(e) => setMediaFile?.(e.target.files?.[0] || null)}
              style={{ fontSize: '12px', color: '#cbd5e1' }}
            />
            <button
              type="submit"
              disabled={uploading}
              style={{
                backgroundColor: '#0284c7',
                color: '#fff',
                border: 'none',
                padding: '9px 14px',
                borderRadius: '8px',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {uploading ? 'Uploading...' : 'Upload Memory'}
            </button>
          </form>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '12px' }}>
          {(memories || []).map((item) => (
            <div key={item.id} style={{ backgroundColor: '#0f172a', borderRadius: '10px', overflow: 'hidden', border: '1px solid #334155' }}>
              {item.media_url && (
                <img src={item.media_url} alt={item.title} style={{ width: '100%', height: '125px', objectFit: 'cover' }} />
              )}
              <div style={{ padding: '8px 10px', fontSize: '12.5px', fontWeight: '600' }}>{item.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}