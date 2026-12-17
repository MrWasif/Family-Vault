import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import {
  Users,
  KeyRound,
  Camera,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff
} from 'lucide-react';

export default function FamilyRegistrationPage({
  famRegName,
  setFamRegName,
  famRegSecretKey,
  setFamRegSecretKey,
  famRegError,
  famRegSuccess,
  famAvatarFile,
  setFamAvatarFile,
  onSubmit,
  onBackHome,
  onNextMember
}) {
  const { currentHue, currentAlpha } = useTheme();
  const [focusedField, setFocusedField] = useState(null);
  const [showSecretKey, setShowSecretKey] = useState(false);

  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampSoftBorder = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(50% + ${currentAlpha} * 20%) / calc(0.6 + ${currentAlpha} * 0.4))`;
  const lampGlowShadow = `0 0 16px hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 58% / calc(0.32 + ${currentAlpha} * 0.45))`;

  const hasLetter = /[A-Za-z]/.test(famRegSecretKey || '');
  const hasNumber = /[0-9]/.test(famRegSecretKey || '');
  const hasSpecial = /[^A-Za-z0-9]/.test(famRegSecretKey || '');
  const hasExactLen = (famRegSecretKey || '').length === 10;

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto 56px auto' }}>
      <style>{`
        .shiru-fam-reg-card {
          background-color: #141519 !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          border-radius: 18px !important;
          padding: 28px 28px 30px !important;
          box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-fam-reg-input {
          background-color: #0d0e12 !important;
          border: 1.5px solid var(--accent, ${lampSoftBorder}) !important;
          color: #ffffff !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease !important;
        }
        .shiru-fam-reg-input:focus {
          border-color: var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
        }
        .shiru-fam-reg-btn {
          background: linear-gradient(180deg, #272a32 0%, #16181d 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-fam-nav-btn {
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
          padding: 11px 20px !important;
          border-radius: 11px !important;
          background: linear-gradient(180deg, #1d2027 0%, #111318 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
          color: #ffffff !important;
          font-size: 14px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
          transition: transform 0.15s ease, border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-fam-nav-btn:hover {
          transform: translateY(-1px) !important;
        }
        .shiru-key-eye-btn {
          position: absolute !important;
          right: 12px !important;
          top: 50% !important;
          transform: translateY(-50%) !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          width: 32px !important;
          height: 32px !important;
          border-radius: 8px !important;
          background: transparent !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          color: #d4d4d8 !important;
          cursor: pointer !important;
          padding: 0 !important;
        }
        .shiru-key-eye-btn:hover {
          color: #ffffff !important;
        }
      `}</style>

      <div
        className="shiru-fam-reg-card"
        style={{
          borderColor: lampAccentColor,
          boxShadow: `0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow}`
        }}
      >
        <h2
          style={{
            margin: '0 0 6px 0',
            fontSize: '24px',
            fontWeight: 800,
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}
        >
          <Users size={23} color={lampAccentColor} />
          <span>Family Registration</span>
        </h2>
        <p style={{ margin: '0 0 22px 0', fontSize: '13.5px', color: '#a1a1aa' }}>
          Create your private family vault with a family photo, name, and a unique 10-character Secret Key.
        </p>

        {famRegError && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.45)',
              color: '#fecaca',
              padding: '11px 14px',
              borderRadius: '10px',
              fontSize: '13px',
              marginBottom: '16px'
            }}
          >
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{famRegError}</span>
          </div>
        )}

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: '16px' }}>
          {/* Family Profile Picture */}
          <div>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: '8px'
              }}
            >
              <Camera size={15} color={lampAccentColor} />
              <span>Family Profile Picture:</span>
              <span style={{ color: '#f87171' }}>*</span>
            </label>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                backgroundColor: '#0d0e12',
                padding: '12px 14px',
                borderRadius: '10px',
                border: `1.5px solid ${lampSoftBorder}`
              }}
            >
              {famAvatarFile ? (
                <img
                  src={URL.createObjectURL(famAvatarFile)}
                  alt="Family Preview"
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: `2px solid ${lampAccentColor}`,
                    flexShrink: 0
                  }}
                />
              ) : (
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    backgroundColor: '#1e2028',
                    border: `1px solid ${lampSoftBorder}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Camera size={22} color={lampAccentColor} />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFamAvatarFile(e.target.files?.[0] || null)}
                style={{ fontSize: '13px', color: '#e4e4e7', width: '100%' }}
              />
            </div>
          </div>

          {/* Family Name */}
          <div>
            <label
              style={{
                display: 'block',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: '7px'
              }}
            >
              Family Name: <span style={{ color: '#f87171' }}>*</span>
            </label>
            <input
              type="text"
              required
              className="shiru-fam-reg-input"
              placeholder="e.g., Mahmud Family"
              value={famRegName}
              onFocus={() => setFocusedField('fam_name')}
              onBlur={() => setFocusedField(null)}
              onChange={(e) => setFamRegName(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '12px 14px',
                borderRadius: '10px',
                borderColor: focusedField === 'fam_name' ? lampAccentColor : lampSoftBorder,
                boxShadow: focusedField === 'fam_name' ? lampGlowShadow : 'none',
                fontSize: '14px'
              }}
            />
          </div>

          {/* Family Secret Key with View / Hide Icon */}
          <div>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#ffffff',
                marginBottom: '7px'
              }}
            >
              <KeyRound size={15} color={lampAccentColor} />
              <span>Family Secret Key (10 Characters):</span>
              <span style={{ color: '#f87171' }}>*</span>
            </label>

            <div style={{ position: 'relative' }}>
              <input
                type={showSecretKey ? 'text' : 'password'}
                required
                maxLength={10}
                autoComplete="new-password"
                className="shiru-fam-reg-input"
                placeholder="Create a 10-character secret key"
                value={famRegSecretKey}
                onFocus={() => setFocusedField('fam_key')}
                onBlur={() => setFocusedField(null)}
                onChange={(e) => setFamRegSecretKey(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px 44px 12px 14px',
                  borderRadius: '10px',
                  borderColor: focusedField === 'fam_key' ? lampAccentColor : lampSoftBorder,
                  boxShadow: focusedField === 'fam_key' ? lampGlowShadow : 'none',
                  fontSize: '14px'
                }}
              />
              <button
                type="button"
                className="shiru-key-eye-btn"
                onClick={() => setShowSecretKey((prev) => !prev)}
                aria-label={showSecretKey ? 'Hide secret key' : 'Show secret key'}
                title={showSecretKey ? 'Hide Secret Key' : 'View Secret Key'}
              >
                {showSecretKey ? (
                  <EyeOff size={18} color={lampAccentColor} />
                ) : (
                  <Eye size={18} color={lampAccentColor} />
                )}
              </button>
            </div>

            {/* Key Strength Rule Indicators */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '8px',
                fontSize: '11.5px',
                color: '#a1a1aa'
              }}
            >
              <span style={{ color: hasExactLen ? lampAccentColor : '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {hasExactLen && <Check size={12} />} 10 chars ({(famRegSecretKey || '').length}/10)
              </span>
              <span style={{ color: hasLetter ? lampAccentColor : '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {hasLetter && <Check size={12} />} 1 Letter
              </span>
              <span style={{ color: hasNumber ? lampAccentColor : '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {hasNumber && <Check size={12} />} 1 Number
              </span>
              <span style={{ color: hasSpecial ? lampAccentColor : '#a1a1aa', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                {hasSpecial && <Check size={12} />} 1 Special char
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="shiru-fam-reg-btn"
            style={{
              marginTop: '6px',
              width: '100%',
              padding: '13px 16px',
              borderRadius: '11px',
              borderColor: lampAccentColor,
              boxShadow: lampGlowShadow,
              fontSize: '15px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Create Family Vault
          </button>
        </form>
      </div>

      {/* Bottom Left Back & Bottom Right Next Buttons */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginTop: '16px'
        }}
      >
        <button
          type="button"
          onClick={onBackHome}
          className="shiru-fam-nav-btn"
          style={{
            borderColor: lampAccentColor,
            boxShadow: lampGlowShadow
          }}
        >
          <ArrowLeft size={16} color={lampAccentColor} />
          <span>Back</span>
        </button>

        <button
          type="button"
          onClick={onNextMember}
          className="shiru-fam-nav-btn"
          style={{
            borderColor: lampAccentColor,
            boxShadow: lampGlowShadow
          }}
        >
          <span>Next</span>
          <ArrowRight size={16} color={lampAccentColor} />
        </button>
      </div>
    </div>
  );
}