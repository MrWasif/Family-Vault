import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  Crown,
  KeyRound,
  Camera,
  Edit3,
  ChevronRight,
  Plus,
  Users,
  Image as ImageIcon,
  LogOut,
  Check,
  X
} from 'lucide-react';

function stripUsernameFromName(rawName) {
  if (!rawName) return 'Member';
  return String(rawName).replace(/\s*\(@[^)]+\)\s*$/, '').trim();
}

export default function FamilyVaultDashboardPage({
  familyName,
  familyAvatarUrl,
  onUpdateFamilyName,
  onUpdateFamilyProfile,
  isFamilyCreator,
  familyCreatorUserId,
  loggedInMemberId,
  members = [],
  memories = [],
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
  const { currentHue, currentAlpha } = useTheme();
  const [editingFamily, setEditingFamily] = useState(false);
  const [draftFamilyName, setDraftFamilyName] = useState(familyName || '');
  const [draftFamilyAvatar, setDraftFamilyAvatar] = useState(null);

  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampGlowColor = `hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 60% / calc(0.32 + ${currentAlpha} * 0.45))`;

  const grandparents = members.filter((m) =>
    ['grandfather', 'grandmother'].includes((m.relation || '').toLowerCase())
  );
  const regularMembers = members.filter(
    (m) => !['grandfather', 'grandmother'].includes((m.relation || '').toLowerCase())
  );

  const isMemberAdmin = (member) => {
    if (!member) return false;
    if (member.creator_user_id && familyCreatorUserId) {
      return String(member.creator_user_id) === String(familyCreatorUserId);
    }
    if (member.is_admin === true) return true;
    if (isFamilyCreator && member.id === loggedInMemberId) return true;
    return false;
  };

  const handleSaveFamilyHeader = async (e) => {
    e.preventDefault();
    if (onUpdateFamilyProfile) {
      await onUpdateFamilyProfile({
        name: draftFamilyName,
        avatarFile: draftFamilyAvatar,
        previewUrl: familyAvatarUrl
      });
    } else if (onUpdateFamilyName) {
      await onUpdateFamilyName(draftFamilyName);
    }
    setDraftFamilyAvatar(null);
    setEditingFamily(false);
  };

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto 56px auto' }}>
      <style>{`
        .shiru-vault-banner {
          background: linear-gradient(180deg, #16181e 0%, #0e1014 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          border-radius: 18px !important;
          padding: 24px !important;
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65), 0 0 18px ${lampGlowColor} !important;
          margin-bottom: 26px !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-member-card {
          position: relative !important;
          background: linear-gradient(180deg, #14161b 0%, #0d0e12 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          border-radius: 18px !important;
          padding: 24px 22px 22px !important;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), 0 0 14px ${lampGlowColor} !important;
          color: #ffffff !important;
          transition: transform 0.18s ease, border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-member-card:hover {
          transform: translateY(-2px) !important;
        }
        .shiru-member-edit-btn {
          position: absolute !important;
          top: 16px !important;
          right: 16px !important;
          display: inline-flex !important;
          align-items: center !important;
          gap: 6px !important;
          padding: 7px 14px !important;
          border-radius: 10px !important;
          background: linear-gradient(180deg, #23262f 0%, #14161c 100%) !important;
          border: 1px solid var(--accent, ${lampAccentColor}) !important;
          color: #ffffff !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
        }
        .shiru-know-more-btn {
          width: 100% !important;
          margin-top: 16px !important;
          display: flex !important;
          align-items: center !important;
          justify-content: space-between !important;
          padding: 12px 16px !important;
          border-radius: 12px !important;
          background: linear-gradient(180deg, #1d2027 0%, #121419 100%) !important;
          border: 1px solid var(--accent, ${lampAccentColor}) !important;
          color: #ffffff !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
        }
        .shiru-vault-action-btn {
          display: inline-flex !important;
          align-items: center !important;
          gap: 7px !important;
          padding: 9px 14px !important;
          border-radius: 10px !important;
          background: linear-gradient(180deg, #22252e 0%, #13151a 100%) !important;
          border: 1px solid var(--accent, ${lampAccentColor}) !important;
          color: #ffffff !important;
          font-size: 13px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
        }
      `}</style>

      {/* Family Header Banner */}
      <div
        className="shiru-vault-banner"
        style={{
          borderColor: lampAccentColor,
          boxShadow: `0 16px 40px rgba(0, 0, 0, 0.65), 0 0 18px ${lampGlowColor}`
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {familyAvatarUrl ? (
              <img
                src={familyAvatarUrl}
                alt={familyName}
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: `2.5px solid ${lampAccentColor}`,
                  boxShadow: `0 0 14px ${lampGlowColor}`
                }}
              />
            ) : (
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  backgroundColor: '#1f222b',
                  border: `2.5px solid ${lampAccentColor}`,
                  boxShadow: `0 0 14px ${lampGlowColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Users size={28} color={lampAccentColor} />
              </div>
            )}

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: '#ffffff' }}>
                  {familyName}
                </h1>
                {isFamilyCreator && (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      border: `1px solid ${lampAccentColor}`,
                      color: lampAccentColor
                    }}
                  >
                    <Crown size={12} /> Admin
                  </span>
                )}
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#a1a1aa' }}>
                Private Family Vault · {members.length} Member(s)
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {isFamilyCreator && (
              <>
                <button
                  type="button"
                  className="shiru-vault-action-btn"
                  style={{ borderColor: lampAccentColor }}
                  onClick={() => {
                    setDraftFamilyName(familyName);
                    setEditingFamily((prev) => !prev);
                  }}
                >
                  <Edit3 size={14} color={lampAccentColor} />
                  <span>Edit Family</span>
                </button>
                <button
                  type="button"
                  className="shiru-vault-action-btn"
                  style={{ borderColor: lampAccentColor }}
                  onClick={onOpenKeyModal}
                >
                  <KeyRound size={14} color={lampAccentColor} />
                  <span>Change Key</span>
                </button>
              </>
            )}
            <button
              type="button"
              className="shiru-vault-action-btn"
              style={{ borderColor: lampAccentColor }}
              onClick={onBackToGate}
            >
              <LogOut size={14} color={lampAccentColor} />
              <span>Exit Vault</span>
            </button>
          </div>
        </div>

        {isFamilyCreator && editingFamily && (
          <form
            onSubmit={handleSaveFamilyHeader}
            style={{
              marginTop: '18px',
              paddingTop: '16px',
              borderTop: '1px solid rgba(255,255,255,0.1)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <input
              type="text"
              required
              value={draftFamilyName}
              onChange={(e) => setDraftFamilyName(e.target.value)}
              placeholder="Family Name"
              style={{
                flex: '1 1 200px',
                padding: '9px 12px',
                borderRadius: '9px',
                backgroundColor: '#0d0e12',
                border: `1.5px solid ${lampAccentColor}`,
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setDraftFamilyAvatar(e.target.files?.[0] || null)}
              style={{ fontSize: '12.5px', color: '#e4e4e7' }}
            />
            <button
              type="submit"
              className="shiru-vault-action-btn"
              style={{ borderColor: lampAccentColor }}
            >
              <Check size={14} color={lampAccentColor} />
              <span>Save</span>
            </button>
            <button
              type="button"
              className="shiru-vault-action-btn"
              onClick={() => setEditingFamily(false)}
            >
              <X size={14} />
              <span>Cancel</span>
            </button>
          </form>
        )}
      </div>

      {/* Grandparents Section */}
      {(grandparents.length > 0 || isFamilyCreator) && (
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>
              Grandparents ({grandparents.length})
            </h2>
            {isFamilyCreator && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="shiru-vault-action-btn"
                  style={{ borderColor: lampAccentColor }}
                  onClick={() => onOpenAddGrandparent('Grandfather')}
                >
                  <Plus size={14} color={lampAccentColor} />
                  <span>Add Grandfather</span>
                </button>
                <button
                  type="button"
                  className="shiru-vault-action-btn"
                  style={{ borderColor: lampAccentColor }}
                  onClick={() => onOpenAddGrandparent('Grandmother')}
                >
                  <Plus size={14} color={lampAccentColor} />
                  <span>Add Grandmother</span>
                </button>
              </div>
            )}
          </div>

          {grandparents.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '18px' }}>
              {grandparents.map((gp) => {
                const cleanName = stripUsernameFromName(gp.full_name);
                return (
                  <div
                    key={gp.id}
                    className="shiru-member-card"
                    style={{
                      borderColor: lampAccentColor,
                      boxShadow: `0 12px 32px rgba(0, 0, 0, 0.55), 0 0 14px ${lampGlowColor}`
                    }}
                  >
                    {isFamilyCreator && (
                      <button
                        type="button"
                        className="shiru-member-edit-btn"
                        style={{ borderColor: lampAccentColor }}
                        onClick={() => onOpenEditOwnProfile(gp)}
                      >
                        Edit
                      </button>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '16px' }}>
                      {gp.avatar_url ? (
                        <img
                          src={gp.avatar_url}
                          alt={cleanName}
                          style={{
                            width: '74px',
                            height: '74px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: `2.5px solid ${lampAccentColor}`,
                            boxShadow: `0 0 14px ${lampGlowColor}`,
                            marginBottom: '10px'
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '74px',
                            height: '74px',
                            borderRadius: '50%',
                            backgroundColor: '#1f222b',
                            border: `2.5px solid ${lampAccentColor}`,
                            boxShadow: `0 0 14px ${lampGlowColor}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '26px',
                            fontWeight: 800,
                            color: '#ffffff',
                            marginBottom: '10px'
                          }}
                        >
                          {cleanName.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff' }}>
                        {cleanName}
                      </div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: lampAccentColor, marginTop: '3px' }}>
                        {gp.relation}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gap: '6px', fontSize: '14px', color: '#e4e4e7' }}>
                      {gp.birth_date && (
                        <div>
                          <strong style={{ color: '#ffffff' }}>Date of Birth:</strong> {gp.birth_date}
                        </div>
                      )}
                      {gp.father_name && (
                        <div>
                          <strong style={{ color: '#ffffff' }}>Father&apos;s Name:</strong> {gp.father_name}
                        </div>
                      )}
                      {gp.mother_name && (
                        <div>
                          <strong style={{ color: '#ffffff' }}>Mother&apos;s Name:</strong> {gp.mother_name}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="shiru-know-more-btn"
                      style={{ borderColor: lampAccentColor }}
                      onClick={() => onSelectMember(gp)}
                    >
                      <span>Click here to know more</span>
                      <ChevronRight size={17} color={lampAccentColor} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Family Members Section */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ margin: '0 0 14px 0', fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>
          Family Members ({regularMembers.length})
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '18px' }}>
          {regularMembers.map((member) => {
            const cleanName = stripUsernameFromName(member.full_name);
            const roleLabel = isMemberAdmin(member) ? 'Admin' : 'Member';
            const canEdit = member.id === loggedInMemberId;

            return (
              <div
                key={member.id}
                className="shiru-member-card"
                style={{
                  borderColor: lampAccentColor,
                  boxShadow: `0 12px 32px rgba(0, 0, 0, 0.55), 0 0 14px ${lampGlowColor}`
                }}
              >
                {canEdit && (
                  <button
                    type="button"
                    className="shiru-member-edit-btn"
                    style={{ borderColor: lampAccentColor }}
                    onClick={() => onOpenEditOwnProfile(member)}
                  >
                    Edit
                  </button>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '16px' }}>
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={cleanName}
                      style={{
                        width: '74px',
                        height: '74px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: `2.5px solid ${lampAccentColor}`,
                        boxShadow: `0 0 14px ${lampGlowColor}`,
                        marginBottom: '10px'
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '74px',
                        height: '74px',
                        borderRadius: '50%',
                        backgroundColor: '#1f222b',
                        border: `2.5px solid ${lampAccentColor}`,
                        boxShadow: `0 0 14px ${lampGlowColor}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '26px',
                        fontWeight: 800,
                        color: '#ffffff',
                        marginBottom: '10px'
                      }}
                    >
                      {cleanName.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff' }}>
                    {cleanName}
                  </div>

                  <div
                    style={{
                      fontSize: '13.5px',
                      fontWeight: 700,
                      color: roleLabel === 'Admin' ? lampAccentColor : '#a1a1aa',
                      marginTop: '3px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    {roleLabel === 'Admin' && <Crown size={13} color={lampAccentColor} />}
                    <span>{roleLabel}</span>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '6px', fontSize: '14px', color: '#e4e4e7' }}>
                  <div>
                    <strong style={{ color: '#ffffff' }}>Date of Birth:</strong>{' '}
                    {member.birth_date || 'Not set'}
                  </div>
                  <div>
                    <strong style={{ color: '#ffffff' }}>Father&apos;s Name:</strong>{' '}
                    {member.father_name || 'Not set'}
                  </div>
                  <div>
                    <strong style={{ color: '#ffffff' }}>Mother&apos;s Name:</strong>{' '}
                    {member.mother_name || 'Not set'}
                  </div>
                </div>

                <button
                  type="button"
                  className="shiru-know-more-btn"
                  style={{ borderColor: lampAccentColor }}
                  onClick={() => onSelectMember(member)}
                >
                  <span>Click here to know more</span>
                  <ChevronRight size={17} color={lampAccentColor} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Shared Family Memories Section */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>
            Family Memories ({memories.length})
          </h2>
          <button
            type="button"
            className="shiru-vault-action-btn"
            style={{ borderColor: lampAccentColor }}
            onClick={() => setShowAddMemory((prev) => !prev)}
          >
            <Camera size={14} color={lampAccentColor} />
            <span>{showAddMemory ? 'Close Form' : 'Add Memory'}</span>
          </button>
        </div>

        {showAddMemory && (
          <form
            onSubmit={(e) => handleUploadMemory(e, null)}
            style={{
              backgroundColor: '#14161b',
              border: `1.5px solid ${lampAccentColor}`,
              borderRadius: '14px',
              padding: '18px',
              marginBottom: '18px',
              display: 'grid',
              gap: '12px'
            }}
          >
            <input
              type="text"
              required
              placeholder="Memory Title"
              value={memoryForm.title}
              onChange={(e) => setMemoryForm({ ...memoryForm, title: e.target.value })}
              style={{
                padding: '10px 12px',
                borderRadius: '9px',
                backgroundColor: '#0d0e12',
                border: `1px solid ${lampAccentColor}`,
                color: '#ffffff'
              }}
            />
            <input
              type="text"
              placeholder="Short description"
              value={memoryForm.description}
              onChange={(e) => setMemoryForm({ ...memoryForm, description: e.target.value })}
              style={{
                padding: '10px 12px',
                borderRadius: '9px',
                backgroundColor: '#0d0e12',
                border: `1px solid ${lampAccentColor}`,
                color: '#ffffff'
              }}
            />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
              <input
                type="date"
                value={memoryForm.event_date}
                onChange={(e) => setMemoryForm({ ...memoryForm, event_date: e.target.value })}
                style={{
                  padding: '9px 12px',
                  borderRadius: '9px',
                  backgroundColor: '#0d0e12',
                  border: `1px solid ${lampAccentColor}`,
                  color: '#ffffff'
                }}
              />
              <input
                type="file"
                accept="image/*,video/*"
                required
                onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
                style={{ fontSize: '13px', color: '#e4e4e7' }}
              />
            </div>
            <button
              type="submit"
              disabled={uploading}
              className="shiru-vault-action-btn"
              style={{ borderColor: lampAccentColor, justifyContent: 'center' }}
            >
              {uploading ? 'Uploading...' : 'Save Memory'}
            </button>
          </form>
        )}

        {memories.length === 0 ? (
          <div
            style={{
              backgroundColor: '#14161b',
              border: `1px solid ${lampAccentColor}`,
              borderRadius: '14px',
              padding: '20px',
              textAlign: 'center',
              color: '#a1a1aa',
              fontSize: '13.5px'
            }}
          >
            <ImageIcon size={22} color={lampAccentColor} style={{ marginBottom: '6px' }} />
            <div>No shared memories uploaded yet.</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
            {memories.map((mem) => (
              <div
                key={mem.id}
                style={{
                  backgroundColor: '#14161b',
                  border: `1.5px solid ${lampAccentColor}`,
                  borderRadius: '14px',
                  overflow: 'hidden'
                }}
              >
                {mem.media_type === 'video' ? (
                  <video src={mem.media_url} controls style={{ width: '100%', height: '190px', objectFit: 'cover' }} />
                ) : (
                  <img src={mem.media_url} alt={mem.title} style={{ width: '100%', height: '190px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ fontWeight: 700, fontSize: '14.5px', color: '#ffffff' }}>{mem.title}</div>
                  {mem.description && (
                    <div style={{ fontSize: '12.5px', color: '#a1a1aa', marginTop: '4px' }}>{mem.description}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}