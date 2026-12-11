import React, { useRef, useState } from 'react';
import { Camera, Copy, Check, Mail, UserPlus, AlertCircle, KeyRound } from 'lucide-react';

export default function MemberRegistrationPage({
  congratsData,
  copied,
  setCopied,
  onResetCongrats,
  regError,
  onSubmit,
  registeredFamilies,
  regForm,
  setRegForm,
  activeFamilyTag,
  regAvatarFile,
  setRegAvatarFile,
  registering
}) {
  const fileInputRef = useRef(null);
  const [gmailSavedMsg, setGmailSavedMsg] = useState(false);

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setRegAvatarFile?.(file);
    }
  };

  const buildGmailSaveText = (data) => {
    return [
      'Family Vault - Confidential Member ID Details',
      `Family Name: ${data.familyName || 'Family Vault'}`,
      `Name: ${data.name}${data.username ? ` (@${data.username})` : ''}`,
      `Member ID: ${data.memberCode}`,
      data.secretKey ? `Family Secret Key: ${data.secretKey}` : null
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSaveToGmail = async (data) => {
    const textBody = buildGmailSaveText(data);
    try {
      await navigator.clipboard.writeText(textBody);
      setCopied?.(true);
    } catch {
      // ignore clipboard restriction
    }

    const subject = encodeURIComponent(`Family Vault Member ID: ${data.memberCode}`);
    const body = encodeURIComponent(textBody);
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    setGmailSavedMsg(true);
  };

  if (congratsData) {
    return (
      <div style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div
          style={{
            background: 'linear-gradient(145deg, #064e3b 0%, #0f172a 100%)',
            border: '2px solid #10b981',
            borderRadius: '18px',
            padding: '28px',
            display: 'grid',
            gap: '16px'
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: '700', color: '#34d399', marginBottom: '4px' }}>
              REGISTRATION SUCCESSFUL
            </div>
            <h2 style={{ margin: 0, fontSize: '23px', color: '#ffffff' }}>
              Welcome, {congratsData.name}!
            </h2>
            <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#cbd5e1' }}>
              Save your personal Member ID to enter <strong>{congratsData.familyName}</strong> anytime.
            </p>
          </div>

          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #10b981',
              borderRadius: '12px',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              flexWrap: 'wrap'
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>Your Unique Member ID</div>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#34d399', letterSpacing: '1px' }}>
                {congratsData.memberCode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(congratsData.memberCode);
                setCopied?.(true);
              }}
              style={{
                backgroundColor: '#1e293b',
                border: '1px solid #34d399',
                color: '#34d399',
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
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy ID'}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => handleSaveToGmail(congratsData)}
              style={{
                backgroundColor: '#ea4335',
                color: '#ffffff',
                border: 'none',
                padding: '11px 16px',
                borderRadius: '10px',
                fontSize: '13.5px',
                fontWeight: '700',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px'
              }}
            >
              <Mail size={16} /> Save to Gmail
            </button>

            <button
              type="button"
              onClick={onResetCongrats}
              style={{
                backgroundColor: '#10b981',
                color: '#064e3b',
                border: 'none',
                padding: '11px 18px',
                borderRadius: '10px',
                fontSize: '13.5px',
                fontWeight: '800',
                cursor: 'pointer'
              }}
            >
              Continue to Enter Family
            </button>
          </div>

          {gmailSavedMsg && (
            <div style={{ fontSize: '12.5px', color: '#a7f3d0', fontWeight: '600' }}>
              Member ID details copied and Gmail compose opened so you can save it in your Gmail.
            </div>
          )}
        </div>
      </div>
    );
  }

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
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', color: '#38bdf8', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
            <UserPlus size={15} /> Confidential Member Setup
          </div>
          <h2 style={{ margin: 0, fontSize: '22px', color: '#f8fafc' }}>Member Registration</h2>
          <p style={{ margin: '6px 0 0 0', fontSize: '13.5px', color: '#94a3b8' }}>
            Select your family and enter its unique 5-character Secret Key to generate your Member ID.
          </p>
        </div>

        {regError && (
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
            <AlertCircle size={17} /> {regError}
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                Select Family:
              </label>
              <select
                required
                value={regForm.family_tag || activeFamilyTag || registeredFamilies?.[0]?.tag || ''}
                onChange={(e) => setRegForm({ ...regForm, family_tag: e.target.value })}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#ffffff',
                  fontSize: '14px'
                }}
              >
                {(registeredFamilies || []).map((fam) => (
                  <option key={fam.tag} value={fam.tag}>
                    {fam.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                style={{
                  fontSize: '12.5px',
                  color: '#cbd5e1',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  marginBottom: '6px'
                }}
              >
                <KeyRound size={13} color="#fbbf24" /> Family Secret Key (5 chars):
              </label>
              <input
                type="password"
                required
                maxLength={5}
                autoComplete="new-password"
                placeholder="Enter family secret key"
                value={regForm.family_secret_key || ''}
                onChange={(e) => setRegForm({ ...regForm, family_secret_key: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #fbbf24',
                  color: '#ffffff'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                Full Name:
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Wasif Mahmud"
                value={regForm.full_name}
                onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#ffffff'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                Username (Optional):
              </label>
              <input
                type="text"
                placeholder="e.g., wasif"
                value={regForm.username}
                onChange={(e) => setRegForm({ ...regForm, username: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#ffffff'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                Father&apos;s Name:
              </label>
              <input
                type="text"
                placeholder="Father's Name"
                value={regForm.father_name}
                onChange={(e) => setRegForm({ ...regForm, father_name: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#ffffff'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
                Mother&apos;s Name:
              </label>
              <input
                type="text"
                placeholder="Mother's Name"
                value={regForm.mother_name}
                onChange={(e) => setRegForm({ ...regForm, mother_name: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  color: '#ffffff'
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12.5px', color: '#cbd5e1', fontWeight: '600', display: 'block', marginBottom: '6px' }}>
              Date of Birth:
            </label>
            <input
              type="date"
              value={regForm.birth_date}
              onChange={(e) => setRegForm({ ...regForm, birth_date: e.target.value })}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '10px 12px',
                borderRadius: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                color: '#ffffff'
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#0f172a',
              padding: '12px',
              borderRadius: '10px',
              border: '1px solid #334155',
              flexWrap: 'wrap'
            }}
          >
            {regAvatarFile ? (
              <img
                src={URL.createObjectURL(regAvatarFile)}
                alt="Preview"
                style={{ width: '52px', height: '52px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #38bdf8' }}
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
                  justifyContent: 'center'
                }}
              >
                <Camera size={20} color="#94a3b8" />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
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
              Choose Profile Photo
            </button>
            <span style={{ fontSize: '12px', color: regAvatarFile ? '#34d399' : '#94a3b8' }}>
              {regAvatarFile ? regAvatarFile.name : 'Optional photo'}
            </span>
          </div>

          <button
            type="submit"
            disabled={registering}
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
            {registering ? 'Registering...' : 'Register Member & Get ID'}
          </button>
        </form>
      </div>
    </div>
  );
}