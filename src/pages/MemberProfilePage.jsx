import React from 'react';
import { User, Edit3, Sparkles, Palette, Utensils, Shirt, FileText, Image as ImageIcon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function MemberProfilePage({
  selectedMember,
  selectedIsGolden,
  isAuthorized,
  canEditMember,
  onEditMember,
  showPicturesPanel,
  setShowPicturesPanel,
  memberPhotos,
  selectedMemberDates
}) {
  const { currentHue, currentAlpha } = useTheme();

  if (!selectedMember) return null;

  const lampColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampGlow = `hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 60% / calc(0.32 + ${currentAlpha} * 0.42))`;

  return (
    <div style={{ '--mp-lamp': lampColor, '--mp-glow': lampGlow }}>
      <style>{`
        .mp-lamp-card {
          border: 1.5px solid var(--mp-lamp) !important;
          box-shadow: 0 0 18px var(--mp-glow) !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .mp-lamp-box {
          border: 1.5px solid var(--mp-lamp) !important;
          box-shadow: 0 0 10px var(--mp-glow) !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .mp-lamp-avatar {
          border: 3px solid var(--mp-lamp) !important;
          box-shadow: 0 0 16px var(--mp-glow) !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .mp-lamp-btn,
        .mp-lamp-btn:hover,
        .mp-lamp-btn:focus {
          border: 1.5px solid var(--mp-lamp) !important;
          box-shadow: 0 0 12px var(--mp-glow) !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
      `}</style>

      <div
        className="mp-lamp-card"
        style={{
          background: selectedIsGolden ? 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)' : '#1e293b',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '22px'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '18px' }}>
          <div style={{ display: 'flex', gap: '18px', alignItems: 'center' }}>
            {selectedMember.avatar_url ? (
              <img
                src={selectedMember.avatar_url}
                alt={selectedMember.full_name}
                className="mp-lamp-avatar"
                style={{ width: '84px', height: '84px', borderRadius: '50%', objectFit: 'cover' }}
              />
            ) : (
              <div
                className="mp-lamp-avatar"
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '50%',
                  backgroundColor: '#0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <User size={36} color={lampColor} />
              </div>
            )}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h2 style={{ margin: 0, fontSize: '24px', color: '#ffffff' }}>{selectedMember.full_name}</h2>
                {isAuthorized && canEditMember(selectedMember) && (
                  <button
                    type="button"
                    className="mp-lamp-btn"
                    onClick={() => onEditMember(selectedMember)}
                    title="Edit Profile"
                    style={{
                      backgroundColor: '#1e293b',
                      color: '#ffffff',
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
                    <Edit3 size={14} color={lampColor} /> Edit
                  </button>
                )}
              </div>
              <div style={{ fontSize: '13.5px', color: '#e2e8f0', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <div><strong>Father&apos;s Name:</strong> {selectedMember.father_name || 'Not added'}</div>
                <div><strong>Mother&apos;s Name:</strong> {selectedMember.mother_name || 'Not added'}</div>
                <div><strong>Date of Birth:</strong> {selectedMember.birth_date || 'Not added'}</div>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="mp-lamp-btn"
            onClick={() => setShowPicturesPanel(!showPicturesPanel)}
            style={{
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '10px 16px',
              borderRadius: '8px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <ImageIcon size={16} color={lampColor} /> Pictures ({memberPhotos.length})
          </button>
        </div>
      </div>

      <div
        className="mp-lamp-card"
        style={{
          backgroundColor: '#1e293b',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          display: 'grid',
          gap: '16px'
        }}
      >
        <h3 style={{ margin: 0, fontSize: '18px', color: '#ffffff' }}>
          Special Dates &amp; Favourites of {selectedMember.full_name}
        </h3>

        <div style={{ display: 'grid', gap: '12px' }}>
          {selectedMemberDates.map((item, idx) => (
            <div
              key={idx}
              className="mp-lamp-box"
              style={{
                backgroundColor: '#0f172a',
                borderRadius: '12px',
                padding: '14px',
                display: 'grid',
                gap: '6px'
              }}
            >
              <div style={{ fontSize: '13.5px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={15} color={lampColor} /> Special Date {selectedMemberDates.length > 1 ? `#${idx + 1}` : ''}:{' '}
                <span style={{ color: '#ffffff' }}>{item.date || 'Not added yet'}</span>
              </div>
              <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FileText size={13} color={lampColor} /> Description:
              </div>
              <div
                className="mp-lamp-box"
                style={{
                  backgroundColor: '#1e293b',
                  borderRadius: '8px',
                  padding: '10px 12px',
                  fontSize: '13.5px',
                  color: '#ffffff',
                  lineHeight: '1.6'
                }}
              >
                {item.description || 'No description added yet.'}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div className="mp-lamp-box" style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px' }}>
            <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Palette size={14} color={lampColor} /> Favourite Colour
            </div>
            <div
              className="mp-lamp-box"
              style={{
                backgroundColor: '#1e293b',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: '600',
                color: '#ffffff'
              }}
            >
              {selectedMember.favourite_colour || 'Not added yet'}
            </div>
          </div>

          <div className="mp-lamp-box" style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px' }}>
            <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Utensils size={14} color={lampColor} /> Favourite Food
            </div>
            <div
              className="mp-lamp-box"
              style={{
                backgroundColor: '#1e293b',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: '600',
                color: '#ffffff'
              }}
            >
              {selectedMember.favourite_food || 'Not added yet'}
            </div>
          </div>

          <div className="mp-lamp-box" style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '12px' }}>
            <div style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
              <Shirt size={14} color={lampColor} /> Favourite Dress
            </div>
            <div
              className="mp-lamp-box"
              style={{
                backgroundColor: '#1e293b',
                padding: '10px 12px',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: '600',
                color: '#ffffff'
              }}
            >
              {selectedMember.favourite_dress || 'Not added yet'}
            </div>
          </div>
        </div>
      </div>

      {showPicturesPanel && (
        <div
          className="mp-lamp-card"
          style={{
            backgroundColor: '#1e293b',
            borderRadius: '16px',
            padding: '24px'
          }}
        >
          <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ImageIcon size={18} color={lampColor} /> {selectedMember.full_name}&apos;s Pictures ({memberPhotos.length})
          </h3>

          {memberPhotos.length === 0 ? (
            <div
              className="mp-lamp-box"
              style={{
                backgroundColor: '#0f172a',
                padding: '24px',
                borderRadius: '12px',
                textAlign: 'center',
                color: '#e2e8f0',
                fontSize: '14px'
              }}
            >
              No pictures uploaded for {selectedMember.full_name} yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
              {memberPhotos.map((p) => (
                <div key={p.id} className="mp-lamp-box" style={{ backgroundColor: '#0f172a', borderRadius: '12px', overflow: 'hidden' }}>
                  {p.media_type === 'video' ? (
                    <video src={p.media_url} controls style={{ width: '100%', height: '190px', objectFit: 'cover', backgroundColor: '#000' }} />
                  ) : (
                    <img src={p.media_url} alt={p.title} style={{ width: '100%', height: '190px', objectFit: 'cover' }} />
                  )}
                  <div style={{ padding: '10px', fontSize: '14px', fontWeight: '600', color: '#ffffff' }}>{p.title}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}