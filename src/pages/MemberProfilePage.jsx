import React from 'react';
import { User, Edit3, Image as ImageIcon, Sparkles, FileText, Palette, Utensils, Shirt, ArrowLeft } from 'lucide-react';

export default function MemberProfilePage({
  selectedMember,
  selectedIsGolden,
  isAuthorized,
  canEdit,
  onEdit,
  showPicturesPanel,
  setShowPicturesPanel,
  memberPhotos,
  selectedMemberDates,
  onBack
}) {
  return (
    <div>
      <div style={{
        background: selectedIsGolden ? 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)' : '#1e293b',
        border: selectedIsGolden ? '2px solid #fbbf24' : '1px solid #334155',
        borderRadius: '16px',
        padding: '24px',
        marginBottom: '22px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '18px' }}>
          <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
            {selectedMember.avatar_url ? (
              <img src={selectedMember.avatar_url} alt={selectedMember.full_name} style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover', border: selectedIsGolden ? '3px solid #fbbf24' : '3px solid #38bdf8' }} />
            ) : (
              <div style={{ width: '84px', height: '84px', borderRadius: '50%', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={36} color="#64748b" /></div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '24px', color: selectedIsGolden ? '#fde68a' : '#f8fafc' }}>{selectedMember.full_name}</h2>
                {isAuthorized && canEdit && (
                  <button
                    type="button"
                    onClick={onEdit}
                    title="Edit Profile"
                    style={{
                      backgroundColor: selectedIsGolden ? '#fbbf24' : '#10b981',
                      color: selectedIsGolden ? '#291d06' : '#064e3b',
                      border: 'none',
                      padding: '6px 9px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontWeight: '700',
                      fontSize: '12px'
                    }}
                  >
                    <Edit3 size={14} /> Edit
                  </button>
                )}
              </div>
              <div style={{ fontSize: '13.5px', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div><strong>Father&apos;s Name:</strong> {selectedMember.father_name || 'Not added'}</div>
                <div><strong>Mother&apos;s Name:</strong> {selectedMember.mother_name || 'Not added'}</div>
                <div><strong>Date of Birth:</strong> {selectedMember.birth_date || 'Not added'}</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPicturesPanel(!showPicturesPanel)}
            style={{ backgroundColor: '#0c4a6e', color: '#e0f2fe', border: '1px solid #38bdf8', padding: '10px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <ImageIcon size={16} /> Pictures ({memberPhotos.length})
          </button>
        </div>
      </div>

      <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '24px', marginBottom: '24px', display: 'grid', gap: '16px' }}>
        <h3 style={{ margin: 0, fontSize: '18px', color: '#38bdf8' }}>
          Special Dates & Favourites of {selectedMember.full_name}
        </h3>

        <div style={{ display: 'grid', gap: '12px' }}>
          {selectedMemberDates.map((item, idx) => (
            <div key={idx} style={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', padding: '14px', display: 'grid', gap: '6px' }}>
              <div style={{ fontSize: '13.5px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={15} /> Special Date {selectedMemberDates.length > 1 ? `#${idx + 1}` : ''}:{' '}
                <span style={{ color: '#f8fafc' }}>{item.date || 'Not added yet'}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FileText size={13} /> Description:
              </div>
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '10px 12px', fontSize: '13.5px', color: '#e2e8f0', lineHeight: '1.6' }}>
                {item.description || 'No description added yet.'}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Palette size={14} /> Favourite Colour
            </div>
            <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
              {selectedMember.favourite_colour || 'Not added yet'}
            </div>
          </div>

          <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Utensils size={14} /> Favourite Food
            </div>
            <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
              {selectedMember.favourite_food || 'Not added yet'}
            </div>
          </div>

          <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Shirt size={14} /> Favourite Dress
            </div>
            <div style={{ backgroundColor: '#1e293b', padding: '10px 12px', borderRadius: '8px', border: '1px solid #334155', fontSize: '13.5px', fontWeight: '600', color: '#f8fafc' }}>
              {selectedMember.favourite_dress || 'Not added yet'}
            </div>
          </div>
        </div>
      </div>

      {showPicturesPanel && (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '16px', padding: '24px' }}>
          <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={18} color="#38bdf8" /> {selectedMember.full_name}&apos;s Pictures ({memberPhotos.length})
          </h3>

          {memberPhotos.length === 0 ? (
            <div style={{ backgroundColor: '#0f172a', padding: '24px', borderRadius: '12px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>
              No pictures uploaded for {selectedMember.full_name} yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
              {memberPhotos.map((p) => (
                <div key={p.id} style={{ backgroundColor: '#0f172a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #334155' }}>
                  {p.media_type === 'video' ? (
                    <video src={p.media_url} controls style={{ width: '100%', height: '190px', objectFit: 'cover', backgroundColor: '#000' }} />
                  ) : (
                    <img src={p.media_url} alt={p.title} style={{ width: '100%', height: '190px', objectFit: 'cover' }} />
                  )}
                  <div style={{ padding: '10px', fontSize: '14px', fontWeight: '600' }}>{p.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div style={{ marginTop: '36px', paddingTop: '20px', borderTop: '1px solid #1e293b' }}>
        <button
          type="button"
          onClick={onBack}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#1e293b', color: '#e2e8f0', border: '1px solid #334155', padding: '10px 18px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}
        >
          <ArrowLeft size={15} /> Back
        </button>
      </div>
    </div>
  );
}