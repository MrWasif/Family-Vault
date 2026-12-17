import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useTheme } from '../context/ThemeContext';
import {
  DoorOpen,
  KeyRound,
  IdCard,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  ShieldCheck,
  Phone,
  Mail,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';

function generateFreshMemberCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SH-${randomPart}`;
}

export default function EnterFamilyGatePage({
  hasSavedCredentials = false,
  onApplySavedCredentials,
  memberIdInput,
  setMemberIdInput,
  secretKeyInput,
  setSecretKeyInput,
  vaultError,
  onClearError,
  onSubmit,
  onBackMemberReg,
  currentUser
}) {
  const { currentHue, currentAlpha } = useTheme();
  const [focusedField, setFocusedField] = useState(null);
  const [showMemberId, setShowMemberId] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);

  // Recover Member ID flow states: null | 'contact' | 'otp' | 'done'
  const [recoverStep, setRecoverStep] = useState(null);
  const [recoverContact, setRecoverContact] = useState(
    currentUser?.decryptedProfile?.email || currentUser?.decryptedProfile?.phone || ''
  );
  const [recoverOtpSent, setRecoverOtpSent] = useState('');
  const [recoverOtpInput, setRecoverOtpInput] = useState('');
  const [recoverTimer, setRecoverTimer] = useState(0);
  const [recoveredId, setRecoveredId] = useState('');
  const [recoverCopied, setRecoverCopied] = useState(false);
  const [recoverError, setRecoverError] = useState('');
  const [recoverSuccess, setRecoverSuccess] = useState('');
  const [recoverBusy, setRecoverBusy] = useState(false);

  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampSoftBorder = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(50% + ${currentAlpha} * 20%) / calc(0.6 + ${currentAlpha} * 0.4))`;
  const lampGlowShadow = `0 0 16px hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 58% / calc(0.32 + ${currentAlpha} * 0.45))`;

  useEffect(() => {
    if (recoverTimer <= 0) return;
    const t = setTimeout(() => setRecoverTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [recoverTimer]);

  const openRecoverFlow = () => {
    if (onClearError) onClearError();
    setRecoverError('');
    setRecoverSuccess('');
    setRecoverOtpInput('');
    setRecoverOtpSent('');
    setRecoverTimer(0);
    setRecoveredId('');
    setRecoverStep('contact');
  };

  const closeRecoverFlow = () => {
    setRecoverError('');
    setRecoverSuccess('');
    setRecoverStep(null);
  };

  const handleSendRecoverOtp = (e) => {
    if (e) e.preventDefault();
    setRecoverError('');
    setRecoverSuccess('');

    const raw = recoverContact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
    const isPhone = /^\+?[0-9\s-]{6,16}$/.test(raw);

    if (!raw || (!isEmail && !isPhone)) {
      return setRecoverError('Please enter a valid phone number or email.');
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setRecoverOtpSent(code);
    setRecoverOtpInput('');
    setRecoverTimer(60);
    setRecoverStep('otp');

    // Test mode (no external SMS/Email API needed yet)
    setRecoverSuccess(`OTP sent to ${raw} (Test mode: ${code}, valid 60s)`);
  };

  const handleVerifyAndIssueNewMemberId = async (e) => {
    e.preventDefault();
    setRecoverError('');

    if (recoverTimer <= 0) {
      return setRecoverError('OTP expired. Please send OTP again.');
    }
    if (recoverOtpInput.trim() !== recoverOtpSent) {
      return setRecoverError('Invalid OTP. Please enter the correct 6-digit OTP.');
    }

    setRecoverBusy(true);
    const freshId = generateFreshMemberCode();

    try {
      if (currentUser?.id) {
        await supabase
          .from('family_members')
          .update({ member_code: freshId })
          .eq('user_id', currentUser.id);
      }
    } catch (err) {
      console.warn('Recover member ID DB update skipped:', err);
    }

    setRecoverBusy(false);
    setRecoverSuccess('');
    setRecoveredId(freshId);
    if (setMemberIdInput) {
      setMemberIdInput(freshId);
    }
    setRecoverStep('done');
  };

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto 56px auto' }}>
      <style>{`
        .shiru-enter-gate-card {
          background-color: #141519 !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          border-radius: 18px !important;
          padding: 28px 28px 30px !important;
          box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-enter-gate-input {
          background-color: #0d0e12 !important;
          border: 1.5px solid var(--accent, ${lampSoftBorder}) !important;
          color: #ffffff !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease !important;
        }
        .shiru-enter-gate-input:focus {
          border-color: var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
        }
        .shiru-enter-gate-btn {
          background: linear-gradient(180deg, #272a32 0%, #16181d 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-enter-permission-btn {
          display: inline-flex !important;
          align-items: center !important;
          gap: 7px !important;
          padding: 8px 14px !important;
          border-radius: 10px !important;
          background-color: #0d0e12 !important;
          border: 1px solid var(--accent, ${lampSoftBorder}) !important;
          color: #ffffff !important;
          font-size: 12.5px !important;
          font-weight: 700 !important;
          cursor: pointer !important;
          transition: border-color 0.3s ease, box-shadow 0.3s ease !important;
        }
        .shiru-enter-permission-btn:hover {
          border-color: var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
        }
        .shiru-enter-eye-btn {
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
        .shiru-enter-eye-btn:hover {
          color: #ffffff !important;
        }
        .shiru-enter-bottom-back-btn {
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
        .shiru-enter-bottom-back-btn:hover {
          transform: translateY(-1px) !important;
        }
        .shiru-recover-link-btn {
          background: transparent !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          color: #d4d4d8 !important;
          font-size: 13.5px !important;
          font-weight: 700 !important;
          text-decoration: underline !important;
          cursor: pointer !important;
          padding: 4px 2px !important;
        }
        .shiru-recover-link-btn:hover {
          color: #ffffff !important;
        }
      `}</style>

      {recoverStep ? (
        /* =====================================================
            RECOVER MEMBER ID VIEW (PHONE/EMAIL -> OTP -> NEW MEMBER ID)
           ===================================================== */
        <div>
          <div
            className="shiru-enter-gate-card"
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
              <RefreshCw size={22} color={lampAccentColor} />
              <span>Recover Member ID</span>
            </h2>
            <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: '#a1a1aa' }}>
              Enter your phone number or email to receive an OTP and get a new Member ID.
            </p>

            {recoverSuccess && (
              <div
                style={{
                  backgroundColor: 'rgba(34, 197, 94, 0.14)',
                  border: '1px solid rgba(34, 197, 94, 0.45)',
                  color: '#bbf7d0',
                  padding: '11px 14px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  marginBottom: '16px'
                }}
              >
                {recoverSuccess}
              </div>
            )}

            {recoverError && (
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
                <span>{recoverError}</span>
              </div>
            )}

            {recoverStep === 'contact' && (
              <form onSubmit={handleSendRecoverOtp} style={{ display: 'grid', gap: '16px' }}>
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
                    {recoverContact.includes('@') ? (
                      <Mail size={15} color={lampAccentColor} />
                    ) : (
                      <Phone size={15} color={lampAccentColor} />
                    )}
                    <span>Phone Number or Email:</span>
                    <span style={{ color: '#f87171' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    className="shiru-enter-gate-input"
                    placeholder="Enter your phone number or email"
                    value={recoverContact}
                    onFocus={() => setFocusedField('recover_contact')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setRecoverContact(e.target.value);
                      if (recoverError) setRecoverError('');
                    }}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      borderColor: focusedField === 'recover_contact' ? lampAccentColor : lampSoftBorder,
                      boxShadow: focusedField === 'recover_contact' ? lampGlowShadow : 'none',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="shiru-enter-gate-btn"
                  style={{
                    marginTop: '4px',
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
                  Send OTP
                </button>
              </form>
            )}

            {recoverStep === 'otp' && (
              <form onSubmit={handleVerifyAndIssueNewMemberId} style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '7px',
                      fontSize: '13.5px',
                      fontWeight: 700
                    }}
                  >
                    <span>Enter OTP: <span style={{ color: '#f87171' }}>*</span></span>
                    {recoverTimer > 0 ? (
                      <span style={{ color: lampAccentColor }}>{recoverTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSendRecoverOtp}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: lampAccentColor,
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        Send OTP
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    className="shiru-enter-gate-input"
                    placeholder="Enter 6-digit OTP"
                    value={recoverOtpInput}
                    onFocus={() => setFocusedField('recover_otp')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setRecoverOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      if (recoverError) setRecoverError('');
                    }}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 14px',
                      borderRadius: '10px',
                      borderColor: focusedField === 'recover_otp' ? lampAccentColor : lampSoftBorder,
                      boxShadow: focusedField === 'recover_otp' ? lampGlowShadow : 'none',
                      fontSize: '14px'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={recoverBusy}
                  className="shiru-enter-gate-btn"
                  style={{
                    marginTop: '4px',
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
                  {recoverBusy ? 'Generating...' : 'Submit OTP'}
                </button>
              </form>
            )}

            {recoverStep === 'done' && (
              <div style={{ display: 'grid', gap: '16px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    backgroundColor: '#0d0e12',
                    border: `1.5px solid ${lampAccentColor}`,
                    borderRadius: '12px',
                    padding: '14px 16px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      New Member ID
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: lampAccentColor, marginTop: '2px' }}>
                      {recoveredId}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(recoveredId);
                      setRecoverCopied(true);
                      setTimeout(() => setRecoverCopied(false), 2000);
                    }}
                    className="shiru-enter-bottom-back-btn"
                    style={{ padding: '9px 14px', fontSize: '13px' }}
                  >
                    {recoverCopied ? <Check size={15} color={lampAccentColor} /> : <Copy size={15} color={lampAccentColor} />}
                    <span>{recoverCopied ? 'Copied' : 'Copy ID'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={closeRecoverFlow}
                  className="shiru-enter-gate-btn"
                  style={{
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
                  Use New Member ID
                </button>
              </div>
            )}
          </div>

          {/* Left Bottom Back Button on Recover Member ID Page */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              marginTop: '16px'
            }}
          >
            <button
              type="button"
              onClick={() => {
                if (recoverStep === 'otp') {
                  setRecoverError('');
                  setRecoverSuccess('');
                  setRecoverStep('contact');
                } else {
                  closeRecoverFlow();
                }
              }}
              className="shiru-enter-bottom-back-btn"
              style={{
                borderColor: lampAccentColor,
                boxShadow: lampGlowShadow
              }}
            >
              <ArrowLeft size={16} color={lampAccentColor} />
              <span>Back</span>
            </button>
          </div>
        </div>
      ) : (
        /* =====================================================
            MAIN ENTER YOUR FAMILY VIEW
           ===================================================== */
        <div>
          <div
            className="shiru-enter-gate-card"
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
              <DoorOpen size={23} color={lampAccentColor} />
              <span>Enter Your Family</span>
            </h2>
            <p style={{ margin: '0 0 20px 0', fontSize: '13.5px', color: '#a1a1aa' }}>
              Manually enter your Member ID and 10-character Family Secret Key to unlock your family vault.
            </p>

            {/* Permission-based Auto-fill Option (Only shows if user previously granted permission to save) */}
            {hasSavedCredentials && (
              <div style={{ marginBottom: '16px' }}>
                <button
                  type="button"
                  className="shiru-enter-permission-btn"
                  style={{ borderColor: lampSoftBorder }}
                  onClick={() => {
                    if (onClearError) onClearError();
                    if (onApplySavedCredentials) onApplySavedCredentials();
                  }}
                >
                  <ShieldCheck size={15} color={lampAccentColor} />
                  <span>Use Saved Member ID &amp; Secret Key</span>
                </button>
              </div>
            )}

            {vaultError && (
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
                <span>{vaultError}</span>
              </div>
            )}

            <form onSubmit={onSubmit} autoComplete="off" style={{ display: 'grid', gap: '16px' }}>
              {/* Member ID with View / Hide Icon */}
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
                  <IdCard size={15} color={lampAccentColor} />
                  <span>Member ID:</span>
                  <span style={{ color: '#f87171' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showMemberId ? 'text' : 'password'}
                    name="shiru_manual_member_id"
                    required
                    autoComplete="off"
                    className="shiru-enter-gate-input"
                    placeholder="Enter your Member ID (e.g., SH-123456)"
                    value={memberIdInput}
                    onFocus={() => setFocusedField('member_id')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      if (onClearError) onClearError();
                      setMemberIdInput(e.target.value);
                    }}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 44px 12px 14px',
                      borderRadius: '10px',
                      borderColor: focusedField === 'member_id' ? lampAccentColor : lampSoftBorder,
                      boxShadow: focusedField === 'member_id' ? lampGlowShadow : 'none',
                      fontSize: '14px'
                    }}
                  />
                  <button
                    type="button"
                    className="shiru-enter-eye-btn"
                    onClick={() => setShowMemberId((prev) => !prev)}
                    aria-label={showMemberId ? 'Hide Member ID' : 'View Member ID'}
                    title={showMemberId ? 'Hide Member ID' : 'View Member ID'}
                  >
                    {showMemberId ? (
                      <EyeOff size={18} color={lampAccentColor} />
                    ) : (
                      <Eye size={18} color={lampAccentColor} />
                    )}
                  </button>
                </div>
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
                  <span>Family Secret Key:</span>
                  <span style={{ color: '#f87171' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showSecretKey ? 'text' : 'password'}
                    name="shiru_manual_secret_key"
                    required
                    maxLength={10}
                    autoComplete="new-password"
                    className="shiru-enter-gate-input"
                    placeholder="Enter 10-character family secret key"
                    value={secretKeyInput}
                    onFocus={() => setFocusedField('secret_key')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      if (onClearError) onClearError();
                      setSecretKeyInput(e.target.value);
                    }}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '12px 44px 12px 14px',
                      borderRadius: '10px',
                      borderColor: focusedField === 'secret_key' ? lampAccentColor : lampSoftBorder,
                      boxShadow: focusedField === 'secret_key' ? lampGlowShadow : 'none',
                      fontSize: '14px'
                    }}
                  />
                  <button
                    type="button"
                    className="shiru-enter-eye-btn"
                    onClick={() => setShowSecretKey((prev) => !prev)}
                    aria-label={showSecretKey ? 'Hide Secret Key' : 'View Secret Key'}
                    title={showSecretKey ? 'Hide Secret Key' : 'View Secret Key'}
                  >
                    {showSecretKey ? (
                      <EyeOff size={18} color={lampAccentColor} />
                    ) : (
                      <Eye size={18} color={lampAccentColor} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="shiru-enter-gate-btn"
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
                Unlock &amp; Enter Family
              </button>
            </form>
          </div>

          {/* Left Bottom Below Card: Recover Member ID & Back Button */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '12px',
              marginTop: '12px'
            }}
          >
            <button
              type="button"
              onClick={openRecoverFlow}
              className="shiru-recover-link-btn"
            >
              Recover Member ID
            </button>

            <button
              type="button"
              onClick={onBackMemberReg}
              className="shiru-enter-bottom-back-btn"
              style={{
                borderColor: lampAccentColor,
                boxShadow: lampGlowShadow
              }}
            >
              <ArrowLeft size={16} color={lampAccentColor} />
              <span>Back</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}