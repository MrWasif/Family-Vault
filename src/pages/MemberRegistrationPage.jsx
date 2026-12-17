import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { useTheme } from '../context/ThemeContext';
import {
  UserPlus,
  KeyRound,
  Camera,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  Eye,
  EyeOff,
  MailCheck
} from 'lucide-react';

export default function MemberRegistrationPage({
  congratsData,
  copied,
  setCopied,
  onResetCongrats,
  regError,
  onSubmit,
  regForm,
  setRegForm,
  regAvatarFile,
  setRegAvatarFile,
  registering,
  onBackFamilyReg,
  onNextEnterFamily,
  currentUser
}) {
  const { currentHue, currentAlpha } = useTheme();
  const [focusedField, setFocusedField] = useState(null);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [deliveryNotice, setDeliveryNotice] = useState('');
  const notifiedMemberCodeRef = useRef(null);

  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampSoftBorder = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(50% + ${currentAlpha} * 20%) / calc(0.6 + ${currentAlpha} * 0.4))`;
  const lampGlowShadow = `0 0 16px hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 58% / calc(0.32 + ${currentAlpha} * 0.45))`;

  // Member ID তৈরি হওয়ার সাথে সাথে ইমেইল ও ফোনে পাঠানোর লজিক (আপাতত টেস্ট মোডে রাখা)
  useEffect(() => {
    const memberCode = congratsData?.memberCode;
    if (!memberCode || notifiedMemberCodeRef.current === memberCode) return;

    notifiedMemberCodeRef.current = memberCode;

    const dispatchMemberId = async () => {
      const targetEmail = currentUser?.decryptedProfile?.email || currentUser?.email || '';
      const targetPhone = currentUser?.decryptedProfile?.phone || currentUser?.phone_number || '';

      try {
        // ✅ পরে যখন Resend / SMS API যুক্ত করবেন, তখন নিচের কোডটুকু আনকমেন্ট করবেন:
        /*
        const { error: fnError } = await supabase.functions.invoke('send-member-id', {
          body: {
            memberId: memberCode,
            fullName: congratsData?.name || '',
            email: targetEmail,
            phone: targetPhone
          }
        });
        if (!fnError) {
          setDeliveryNotice('Your Member ID has been sent to your registered email and phone number.');
          return;
        }
        */

        // টেস্ট মোড: কোনো API ছাড়াই কাজ করবে
        console.log('TEST MODE - Auto-send Member ID:', {
          memberId: memberCode,
          fullName: congratsData?.name || '',
          email: targetEmail,
          phone: targetPhone
        });

        setDeliveryNotice(
          'Test mode: Member ID delivery is ready. Once Email/SMS API is connected, it will be sent automatically to your account email and phone.'
        );
      } catch (err) {
        console.warn('Member ID notification skipped:', err);
      }
    };

    dispatchMemberId();
  }, [congratsData, currentUser]);

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto 56px auto' }}>
      <style>{`
        .shiru-mem-reg-card {
          background-color: #141519 !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          border-radius: 18px !important;
          padding: 28px 28px 30px !important;
          box-shadow: 0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-mem-reg-input {
          background-color: #0d0e12 !important;
          border: 1.5px solid var(--accent, ${lampSoftBorder}) !important;
          color: #ffffff !important;
          outline: none !important;
          transition: border-color 0.35s ease, box-shadow 0.35s ease !important;
        }
        .shiru-mem-reg-input:focus {
          border-color: var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
        }
        .shiru-mem-reg-btn {
          background: linear-gradient(180deg, #272a32 0%, #16181d 100%) !important;
          border: 1.5px solid var(--accent, ${lampAccentColor}) !important;
          box-shadow: ${lampGlowShadow} !important;
          color: #ffffff !important;
          transition: border-color 0.45s ease, box-shadow 0.45s ease !important;
        }
        .shiru-mem-nav-btn {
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
        .shiru-mem-nav-btn:hover {
          transform: translateY(-1px) !important;
        }
        .shiru-mem-key-eye-btn {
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
        .shiru-mem-key-eye-btn:hover {
          color: #ffffff !important;
        }
      `}</style>

      {congratsData ? (
        <div
          className="shiru-mem-reg-card"
          style={{
            borderColor: lampAccentColor,
            boxShadow: `0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow}`
          }}
        >
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 800, color: '#ffffff' }}>
            Registration Complete!
          </h2>
          <p style={{ margin: '0 0 18px 0', fontSize: '14px', color: '#d4d4d8' }}>
            Welcome, <strong>{congratsData.name}</strong>! You have joined <strong>{congratsData.familyName}</strong>. Save your Member ID to enter the family vault.
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              backgroundColor: '#0d0e12',
              border: `1.5px solid ${lampAccentColor}`,
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '14px'
            }}
          >
            <div>
              <div style={{ fontSize: '11.5px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Your Member ID
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: lampAccentColor, marginTop: '2px' }}>
                {congratsData.memberCode}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(congratsData.memberCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="shiru-mem-nav-btn"
              style={{ padding: '9px 14px', fontSize: '13px' }}
            >
              {copied ? <Check size={15} color={lampAccentColor} /> : <Copy size={15} color={lampAccentColor} />}
              <span>{copied ? 'Copied' : 'Copy ID'}</span>
            </button>
          </div>

          {deliveryNotice && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
                border: `1px solid ${lampSoftBorder}`,
                color: '#d4d4d8',
                padding: '10px 12px',
                borderRadius: '10px',
                fontSize: '12.5px',
                marginBottom: '18px'
              }}
            >
              <MailCheck size={16} color={lampAccentColor} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{deliveryNotice}</span>
            </div>
          )}

          <button
            type="button"
            onClick={onResetCongrats}
            className="shiru-mem-reg-btn"
            style={{
              width: '100%',
              padding: '13px 16px',
              borderRadius: '11px',
              fontSize: '15px',
              fontWeight: 800,
              cursor: 'pointer'
            }}
          >
            Continue to Enter Family
          </button>
        </div>
      ) : (
        <div
          className="shiru-mem-reg-card"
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
            <UserPlus size={23} color={lampAccentColor} />
            <span>Member Registration</span>
          </h2>
          <p style={{ margin: '0 0 22px 0', fontSize: '13.5px', color: '#a1a1aa' }}>
            Enter the Family Secret Key shared by your family admin and fill in your profile details.
          </p>

          {regError && (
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
              <span>{regError}</span>
            </div>
          )}

          <form onSubmit={onSubmit} style={{ display: 'grid', gap: '16px' }}>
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
                  required
                  maxLength={10}
                  autoComplete="off"
                  className="shiru-mem-reg-input"
                  placeholder="Enter 10-character family secret key"
                  value={regForm.family_secret_key}
                  onFocus={() => setFocusedField('secret_key')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setRegForm({ ...regForm, family_secret_key: e.target.value })}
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
                  className="shiru-mem-key-eye-btn"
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
            </div>

            {/* Profile Photo */}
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
                <span>Profile Photo:</span>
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
                {regAvatarFile ? (
                  <img
                    src={URL.createObjectURL(regAvatarFile)}
                    alt="Avatar Preview"
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: `2px solid ${lampAccentColor}`,
                      flexShrink: 0
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: '54px',
                      height: '54px',
                      borderRadius: '50%',
                      backgroundColor: '#1e2028',
                      border: `1px solid ${lampSoftBorder}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <Camera size={20} color={lampAccentColor} />
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRegAvatarFile(e.target.files?.[0] || null)}
                  style={{ fontSize: '13px', color: '#e4e4e7', width: '100%' }}
                />
              </div>
            </div>

            {/* Full Name */}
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
                Full Name: <span style={{ color: '#f87171' }}>*</span>
              </label>
              <input
                type="text"
                required
                className="shiru-mem-reg-input"
                placeholder="Enter your full name"
                value={regForm.full_name}
                onFocus={() => setFocusedField('full_name')}
                onBlur={() => setFocusedField(null)}
                onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  borderColor: focusedField === 'full_name' ? lampAccentColor : lampSoftBorder,
                  boxShadow: focusedField === 'full_name' ? lampGlowShadow : 'none',
                  fontSize: '14px'
                }}
              />
            </div>

            {/* Father & Mother Name */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                  Father&apos;s Name:
                </label>
                <input
                  type="text"
                  className="shiru-mem-reg-input"
                  placeholder="Father's name"
                  value={regForm.father_name}
                  onFocus={() => setFocusedField('father_name')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setRegForm({ ...regForm, father_name: e.target.value })}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    borderColor: focusedField === 'father_name' ? lampAccentColor : lampSoftBorder,
                    boxShadow: focusedField === 'father_name' ? lampGlowShadow : 'none',
                    fontSize: '14px'
                  }}
                />
              </div>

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
                  Mother&apos;s Name:
                </label>
                <input
                  type="text"
                  className="shiru-mem-reg-input"
                  placeholder="Mother's name"
                  value={regForm.mother_name}
                  onFocus={() => setFocusedField('mother_name')}
                  onBlur={() => setFocusedField(null)}
                  onChange={(e) => setRegForm({ ...regForm, mother_name: e.target.value })}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    borderColor: focusedField === 'mother_name' ? lampAccentColor : lampSoftBorder,
                    boxShadow: focusedField === 'mother_name' ? lampGlowShadow : 'none',
                    fontSize: '14px'
                  }}
                />
              </div>
            </div>

            {/* Birth Date */}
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
                Birth Date:
              </label>
              <input
                type="date"
                className="shiru-mem-reg-input"
                value={regForm.birth_date}
                onFocus={() => setFocusedField('birth_date')}
                onBlur={() => setFocusedField(null)}
                onChange={(e) => setRegForm({ ...regForm, birth_date: e.target.value })}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  borderColor: focusedField === 'birth_date' ? lampAccentColor : lampSoftBorder,
                  boxShadow: focusedField === 'birth_date' ? lampGlowShadow : 'none',
                  fontSize: '14px'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={registering}
              className="shiru-mem-reg-btn"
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
              {registering ? 'Registering...' : 'Register as Member'}
            </button>
          </form>
        </div>
      )}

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
          onClick={onBackFamilyReg}
          className="shiru-mem-nav-btn"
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
          onClick={onNextEnterFamily}
          className="shiru-mem-nav-btn"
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