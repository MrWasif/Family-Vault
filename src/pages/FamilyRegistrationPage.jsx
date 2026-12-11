import React, { useRef, useState } from 'react';
import { Camera, Users, KeyRound, CheckCircle2, AlertCircle, Lock } from 'lucide-react';

export default function FamilyRegistrationPage({
  famRegName,
  setFamRegName,
  famRegSecretKey,
  setFamRegSecretKey,
  famRegError,
  famRegSuccess,
  famAvatarFile,
  setFamAvatarFile,
  onSubmit
}) {
  const famPhotoInputRef = useRef(null);
  const [famPhotoPreview, setFamPhotoPreview] = useState('');
  const [famPhotoName, setFamPhotoName] = useState('');

  const handleFamilyPhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFamPhotoName(file.name);
    setFamAvatarFile?.(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFamPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFormSubmit = async (e) => {
    await onSubmit?.(e);
    setFamPhotoPreview('');
    setFamPhotoName('');
    if (famPhotoInputRef.current) {
      famPhotoInputRef.current.value = '';
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto' }}>
      <div
        style={{
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '16px',
          padding: '28px'
        }}
      >
        <div
          style={{
            backgroundColor: '#0f172a',
            border: '1px solid #1e3a8a',
            borderRadius: '12px',
            padding: '14px 16px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              minWidth: '36px',
              borderRadius: '50%',
              backgroundColor: '#172554',
              border: '1px solid #38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: '2px'
            }}
          >
            <Lock size={17} color="#38bdf8" />
          </div>
          <div>
            <div style={{ fontSize: '13.5px', fontWeight: '700', color: '#f8fafc', marginBottom: '3px' }}>
              Zero-Knowledge Family Privacy
            </div>
            <div style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.5' }}>
              All Family Secret Keys are cryptographically hashed before storage—not even system administrators can view them. Only one person can create a family vault, and members join with its unique Secret Key.
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              fontSize: '12px',
              color: '#38bdf8',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              marginBottom: '6px'
            }}
          >
            <Users size={15} /> Family Vault Setup
          </div>
          <h2 style={{ margin: 0, fontSize: '22px', color: '#f8fafc' }}>
            Family Registration
          </h2>
          <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#94a3b8' }}>
            Register your family name, set a unique 5-character secret key, and set a family picture.
          </p>
        </div>

        {famRegError && (
          <div
            style={{
              backgroundColor: '#450a0a',
              border: '1px solid #f87171',
              color: '#fecaca',
              padding: '12px 14px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <AlertCircle size={17} /> {famRegError}
          </div>
        )}

        {famRegSuccess && (
          <div
            style={{
              backgroundColor: '#064e3b',
              border: '1px solid #10b981',
              color: '#a7f3d0',
              padding: '12px 14px',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: '700',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <CheckCircle2 size={17} /> {famRegSuccess}
          </div>
        )}

        <form onSubmit={handleFormSubmit} style={{ display: 'grid', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              backgroundColor: '#0f172a',
              padding: '14px',
              borderRadius: '12px',
              border: '1px solid #334155',
              flexWrap: 'wrap'
            }}
          >
            {famPhotoPreview ? (
              <img
                src={famPhotoPreview}
                alt="Family Preview"
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '14px',
                  objectFit: 'cover',
                  border: '2px solid #38bdf8'
                }}
              />
            ) : (
              <div
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '14px',
                  backgroundColor: '#1e293b',
                  border: '1px dashed #475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Camera size={26} color="#94a3b8" />
              </div>
            )}

            <div style={{ flex: 1, minWidth: '200px' }}>
              <div style={{ fontSize: '13px', fontWeight: '700', color: '#e2e8f0', marginBottom: '6px' }}>
                Family Picture (Optional):
              </div>
              <input
                ref={famPhotoInputRef}
                type="file"
                accept="image/*"
                onChange={handleFamilyPhotoChange}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => famPhotoInputRef.current?.click()}
                  style={{
                    backgroundColor: '#1e293b',
                    border: '1px solid #38bdf8',
                    color: '#38bdf8',
                    padding: '7px 14px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '700',
                    cursor: 'pointer'
                  }}
                >
                  Choose Family Picture
                </button>
                <span
                  style={{
                    fontSize: '12px',
                    color: famPhotoName || famAvatarFile?.name ? '#34d399' : '#94a3b8',
                    fontWeight: '600'
                  }}
                >
                  {famPhotoName || famAvatarFile?.name || 'No family picture chosen'}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
              Family Name:
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Mahmud Family"
              value={famRegName}
              onChange={(e) => setFamRegName(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '11px 14px',
                borderRadius: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>

          <div>
            <label
              style={{
                fontSize: '12.5px',
                color: '#cbd5e1',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                marginBottom: '6px'
              }}
            >
              <KeyRound size={14} color="#fbbf24" /> Family Secret Key (Exactly 5 characters):
            </label>
            <input
              type="password"
              required
              maxLength={5}
              autoComplete="new-password"
              placeholder="Enter 5-character secret key"
              value={famRegSecretKey}
              onChange={(e) => setFamRegSecretKey(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '11px 14px',
                borderRadius: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                color: '#ffffff',
                fontSize: '14px'
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              backgroundColor: '#0284c7',
              color: '#ffffff',
              border: 'none',
              padding: '12px 18px',
              borderRadius: '10px',
              fontSize: '14.5px',
              fontWeight: '700',
              cursor: 'pointer',
              marginTop: '4px'
            }}
          >
            Register Family
          </button>
        </form>
      </div>
    </div>
  );
}