import React, { useState } from 'react';
import { User, Edit3, Users, Image as ImageIcon, Upload, KeyRound, ArrowLeft, Crown, ChevronRight, ShieldCheck, Plus } from 'lucide-react';

export default function PrivateVaultView({
  familyName,
  onUpdateFamilyName,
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
  const [vaultTab, setVaultTab] = useState('members');
  const [editingFamName, setEditingFamName] = useState(false);
  const [famNameInput, setFamNameInput] = useState(familyName);

  const saveFamName = (e) => {
    e.preventDefault();
    if (famNameInput.trim()) {
      onUpdateFamilyName(famNameInput.trim());
      setEditingFamName(false);
    }
  };

  const grandfatherMember = members.find((m) => (m.relation || '').toLowerCase() === 'grandfather') || null;
  const grandmotherMember = members.find((m) => (m.relation || '').toLowerCase() === 'grandmother') || null;

  const childrenAndRest = members
    .filter((m) => m.id !== grandfatherMember?.id && m.id !== grandmotherMember?.id)
    .sort((a, b) => {
      if (a.id === loggedInMemberId) return -1;
      if (b.id === loggedInMemberId) return 1;
      return 0;
    });

  const renderGoldenGrandparentCard = (member, roleTitle) => {
    return (
      <div
        key={member.id}
        style={{
          background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)',
          border: '2px solid #fbbf24',
          borderRadius: '16px',
          padding: '22px 18px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 10px 28px rgba(251, 191, 36, 0.22)'
        }}
      >
        <div>
          {member.avatar_url ? (
            <img
              src={member.avatar_url}
              alt={member.full_name}
              style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #fbbf24', display: 'block', margin: '0 auto 12px auto' }}
            />
          ) : (
            <div style={{ width: '84px', height: '84px', borderRadius: '50%', backgroundColor: '#451a03', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', border: '2px solid #fbbf24' }}>
              <User size={36} color="#fbbf24" />
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', color: '#fde68a' }}>
              {member.full_name}
            </h3>

            {isFamilyCreator && (
              <button
                type="button"
                onClick={() => onOpenEditOwnProfile(member)}
                title={`Edit ${roleTitle}`}
                style={{
                  backgroundColor: '#fbbf24',
                  color: '#291d06',
                  border: 'none',
                  padding: '5px 7px',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Edit3 size={14} />
              </button>
            )}
          </div>

          <div style={{
            display: 'inline-block',
            backgroundColor: '#451a03',
            border: '1px solid #fbbf24',
            color: '#fbbf24',
            padding: '3px 12px',
            borderRadius: '20px',
            fontSize: '12px',
            fontWeight: '700',
            marginBottom: '10px'
          }}>
            {roleTitle}
          </div>

          <div style={{
            backgroundColor: '#0f172a',
            border: '1px solid #d97706',
            borderRadius: '12px',
            padding: '12px',
            marginTop: '8px',
            marginBottom: '14px',
            textAlign: 'left',
            fontSize: '13px',
            color: '#fef3c7',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div>
              <strong style={{ color: '#fbbf24' }}>Father's Name:</strong>{' '}
              <span>{member.father_name || 'Not added'}</span>
            </div>
            <div>
              <strong style={{ color: '#fbbf24' }}>Mother's Name:</strong>{' '}
              <span>{member.mother_name || 'Not added'}</span>
            </div>
            <div>
              <strong style={{ color: '#fbbf24' }}>Date of Birth:</strong>{' '}
              <span>{member.birth_date || 'Not added'}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectMember(member)}
          style={{
            width: '100%',
            backgroundColor: '#451a03',
            border: '1px solid #fbbf24',
            color: '#fde68a',
            padding: '10px 12px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px'
          }}
        >
          Click here to know more about {member.full_name} <ChevronRight size={15} />
        </button>
      </div>
    );
  };

  const renderMemberCard = (member) => {
    const isMe = member.id === loggedInMemberId;

    return (
      <div
        key={member.id}
        style={{
          backgroundColor: '#1e293b',
          border: isMe ? '2px solid #10b981' : '1px solid #334155',
          borderRadius: '16px',
          padding: '22px 18px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: isMe ? '0 8px 26px rgba(16, 185, 129, 0.16)' : 'none'
        }}
      >
        <div>
          {isMe && (
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              backgroundColor: '#064e3b',
              color: '#6ee7b7',
              padding: '3px 10px',
              borderRadius: '999px',
              fontSize: '11px',
              fontWeight: '700',
              marginBottom: '10px'
            }}>
              <ShieldCheck size={12} /> Your Profile
            </div>
          )}

          {member.avatar_url ? (
            <img
              src={member.avatar_url}
              alt={member.full_name}
              style={{ width: '82px', height: '82px', borderRadius: '50%', objectFit: 'cover', border: isMe ? '3px solid #10b981' : '3px solid #38bdf8', display: 'block', margin: '0 auto 12px auto' }}
            />
          ) : (
            <div style={{ width: '82px', height: '82px', borderRadius: '50%', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px auto', border: '2px solid #334155' }}>
              <User size={36} color="#64748b" />
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '6px' }}>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#f8fafc' }}>
              {member.full_name}
            </h3>

            {isMe && (
              <button
                type="button"
                onClick={() => onOpenEditOwnProfile(member)}
                title="Edit Your Profile"
                style={{
                  backgroundColor: '#10b981',
                  color: '#064e3b',
                  border: 'none',
                  padding: '5px 7px',
                  borderRadius: '7px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Edit3 size={14} />
              </button>
            )}
          </div>

          <div style={{
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '12px',
            padding: '12px',
            marginTop: '8px',
            marginBottom: '14px',
            textAlign: 'left',
            fontSize: '13px',
            color: '#e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}>
            <div>
              <strong style={{ color: '#94a3b8' }}>Father's Name:</strong>{' '}
              <span>{member.father_name || 'Not added'}</span>
            </div>
            <div>
              <strong style={{ color: '#94a3b8' }}>Mother's Name:</strong>{' '}
              <span>{member.mother_name || 'Not added'}</span>
            </div>
            <div>
              <strong style={{ color: '#94a3b8' }}>Date of Birth:</strong>{' '}
              <span>{member.birth_date || 'Not added'}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectMember(member)}
          style={{
            width: '100%',
            backgroundColor: '#0c4a6e',
            border: '1px solid #38bdf8',
            color: '#e0f2fe',
            padding: '10px 12px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px'
          }}
        >
          Click here to know more about {member.full_name} <ChevronRight size={15} />
        </button>
      </div>
    );
  };

  return (
    <div>
      {/* MIDDLE WELCOME BOX: ONLY BOLD "Welcome [Family Name]" */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        border: '1px solid #38bdf8',
        borderRadius: '16px',
        padding: '28px 24px',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ flex: 1, textAlign: 'center' }}>
          {editingFamName ? (
            <form onSubmit={saveFamName} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              <input
                required
                value={famNameInput}
                onChange={(e) => setFamNameInput(e.target.value)}
                placeholder="Enter family name..."
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #38bdf8', backgroundColor: '#0f172a', color: '#fff', fontSize: '20px', fontWeight: '800' }}
              />
              <button type="submit" style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '8px 14px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>
                Save
              </button>
              <button type="button" onClick={() => setEditingFamName(false)} style={{ backgroundColor: '#334155', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '8px', cursor: 'pointer' }}>
                Cancel
              </button>
            </form>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: '#f8fafc' }}>
                Welcome {familyName}
              </h2>
              {isFamilyCreator && (
                <button
                  type="button"
                  onClick={() => { setFamNameInput(familyName); setEditingFamName(true); }}
                  title="Edit Family Name"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '4px',
                    backgroundColor: '#0f172a', border: '1px solid #38bdf8', color: '#38bdf8',
                    padding: '5px 9px', borderRadius: '8px', fontSize: '12px', fontWeight: '600', cursor: 'pointer'
                  }}
                >
                  <Edit3 size={13} />
                </button>
              )}
            </div>
          )}
        </div>

        {isFamilyCreator && (
          <div>
            <button
              type="button"
              onClick={onOpenKeyModal}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#0f172a', color: '#fbbf24', border: '1px solid #334155', padding: '8px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
            >
              <KeyRound size={14} /> Change Secret Key
            </button>
          </div>
        )}
      </div>

      {/* GRANDFATHER & GRANDMOTHER GOLDEN SECTION RIGHT BELOW WELCOME BOX */}
      <div style={{ marginBottom: '28px' }}>
        <h3 style={{ margin: '0 0 14px 0', fontSize: '14px', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          <Crown size={16} /> Grandfather & Grandmother
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '18px' }}>
          {grandfatherMember ? (
            renderGoldenGrandparentCard(grandfatherMember, 'Grandfather')
          ) : (
            <div
              onClick={() => isFamilyCreator && onOpenAddGrandparent('Grandfather')}
              style={{
                background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)',
                border: '2px solid #fbbf24',
                borderRadius: '16px',
                padding: '26px 18px',
                textAlign: 'center',
                cursor: isFamilyCreator ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 28px rgba(251, 191, 36, 0.16)'
              }}
            >
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#451a03', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', border: '1px solid #fbbf24' }}>
                {isFamilyCreator ? <Plus size={26} color="#fbbf24" /> : <User size={26} color="#fbbf24" />}
              </div>
              <div style={{ fontSize: '17px', fontWeight: '800', color: '#fbbf24', marginBottom: '4px' }}>Grandfather</div>
              <p style={{ margin: 0, fontSize: '12px', color: '#fde68a' }}>
                {isFamilyCreator ? 'Click to Add Grandfather Profile' : 'Grandfather Profile'}
              </p>
            </div>
          )}

          {grandmotherMember ? (
            renderGoldenGrandparentCard(grandmotherMember, 'Grandmother')
          ) : (
            <div
              onClick={() => isFamilyCreator && onOpenAddGrandparent('Grandmother')}
              style={{
                background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)',
                border: '2px solid #fbbf24',
                borderRadius: '16px',
                padding: '26px 18px',
                textAlign: 'center',
                cursor: isFamilyCreator ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 10px 28px rgba(251, 191, 36, 0.16)'
              }}
            >
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#451a03', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px', border: '1px solid #fbbf24' }}>
                {isFamilyCreator ? <Plus size={26} color="#fbbf24" /> : <User size={26} color="#fbbf24" />}
              </div>
              <div style={{ fontSize: '17px', fontWeight: '800', color: '#fbbf24', marginBottom: '4px' }}>Grandmother</div>
              <p style={{ margin: 0, fontSize: '12px', color: '#fde68a' }}>
                {isFamilyCreator ? 'Click to Add Grandmother Profile' : 'Grandmother Profile'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={() => setVaultTab('members')}
            style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', backgroundColor: vaultTab === 'members' ? '#0284c7' : '#1e293b', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Users size={16} /> Family Members ({childrenAndRest.length})
          </button>
          <button
            type="button"
            onClick={() => setVaultTab('memories')}
            style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', backgroundColor: vaultTab === 'memories' ? '#0284c7' : '#1e293b', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <ImageIcon size={16} /> Private Photos & Videos ({memories.length})
          </button>
        </div>

        {vaultTab === 'memories' && (
          <button
            type="button"
            onClick={() => setShowAddMemory(!showAddMemory)}
            style={{ backgroundColor: '#10b981', color: '#064e3b', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Upload size={16} /> Share Photo / Video
          </button>
        )}
      </div>

      {/* MEMBERS OR MEMORIES */}
      {vaultTab === 'members' ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '18px' }}>
          {childrenAndRest.map((m) => renderMemberCard(m))}
        </div>
      ) : (
        <div>
          {showAddMemory && (
            <form onSubmit={(e) => handleUploadMemory(e, null)} style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '12px', marginBottom: '24px', display: 'grid', gap: '12px', border: '1px solid #334155' }}>
              <h4 style={{ margin: 0 }}>Upload New Family Memory</h4>
              <input required placeholder="Event or Occasion Title" value={memoryForm.title} onChange={(e) => setMemoryForm({ ...memoryForm, title: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff' }} />
              <textarea placeholder="Write a short note..." value={memoryForm.description} onChange={(e) => setMemoryForm({ ...memoryForm, description: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff' }} />
              <input type="date" value={memoryForm.event_date} onChange={(e) => setMemoryForm({ ...memoryForm, event_date: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #334155', color: '#fff' }} />
              <input type="file" accept="image/*,video/*" required onChange={(e) => setMediaFile(e.target.files[0])} style={{ color: '#cbd5e1' }} />
              <button disabled={uploading} type="submit" style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>
                {uploading ? 'Uploading...' : 'Upload to Private Vault'}
              </button>
            </form>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
            {memories.map((item) => (
              <div key={item.id} style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '12px', overflow: 'hidden' }}>
                {item.media_type === 'video' ? (
                  <video src={item.media_url} controls style={{ width: '100%', height: '200px', objectFit: 'cover', backgroundColor: '#000' }} />
                ) : (
                  <img src={item.media_url} alt={item.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                )}
                <div style={{ padding: '14px' }}>
                  <h4 style={{ margin: '0 0 6px 0', fontSize: '16px' }}>{item.title}</h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '13px', color: '#cbd5e1' }}>{item.description}</p>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>📅 {item.event_date || 'Special Day'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BACK BUTTON AT THE VERY BOTTOM */}
      <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #1e293b', display: 'flex', justifyContent: 'flex-start' }}>
        <button
          type="button"
          onClick={onBackToGate}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid #334155',
            padding: '10px 18px',
            borderRadius: '8px',
            fontSize: '13px',
            fontWeight: '600',
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={15} /> Back
        </button>
      </div>
    </div>
  );
}