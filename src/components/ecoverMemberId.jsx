import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { useTheme } from '../context/ThemeContext';
import { KeyRound, Phone, Mail, ArrowLeft, Copy, Check, RefreshCw } from 'lucide-react';

function generateNewMemberCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 6; i++) {
    randomPart += chars[Math.floor(Math.random() * chars.length)];
  }
  return `SHIRU-${randomPart}`;
}

export default function RecoverMemberId({ currentUser, onBack, onRecovered }) {
  const { currentHue, currentAlpha } = useTheme();
  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampSoftBorder = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(50% + ${currentAlpha} * 20%) / calc(0.6 + ${currentAlpha} * 0.4))`;
  const lampGlowShadow = `0 0 16px hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 58% / calc(0.32 + ${currentAlpha} * 0.45))`;

  // step: 'contact' | 'otp' | 'done'
  const [step, setStep] = useState('contact');
  const [contact, setContact] = useState(
    currentUser?.decryptedProfile?.email || currentUser?.decryptedProfile?.phone || ''
  );
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [timer, setTimer] = useState(0);
  const [newMemberId, setNewMemberId] = useState('');
  const [copied, setCopied] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const handleSendOtp = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const raw = contact.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
    const isPhone = /^\+?[0-9\s-]{6,16}$/.test(raw);

    if (!raw || (!isEmail && !isPhone)) {
      return setErrorMsg('Please enter a valid phone number or email.');
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpInput('');
    setTimer(60);
    setStep('otp');

    // টেস্টিং মোড: কোনো API ছাড়াই কাজ করবে
    setSuccessMsg(`Test mode OTP sent to ${raw}: ${code} (Valid 60s)`);
  };

  const handleVerifyAndRegenerate = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (timer <= 0) {
      return setErrorMsg('OTP expired. Please resend OTP.');
    }
    if (otpInput.trim() !== generatedOtp) {
      return setErrorMsg('Invalid OTP code. Please try again.');
    }

    setLoading(true);
    const freshId = generateNewMemberCode();

    try {
      // আপনার মেম্বার টেবিলের নাম যদি 'family_members' হয়, তবে নিচে তা আপডেট হবে:
      if (currentUser?.id) {
        await supabase
          .from('family_members')
          .update({ member_code: freshId })
          .eq('user_id', currentUser.id);
      }
    } catch (err) {
      console.warn('Member ID DB update skipped/failed:', err);
    }

    setLoading(false);
    setNewMemberId(freshId);
    setSuccessMsg('');
    setStep('done');
    if (onRecovered) onRecovered(freshId);
  };

  return (
    <div style={{ maxWidth: '520px', margin: '0 auto' }}>
      <div
        style={{
          backgroundColor: '#141519',
          border: `1.5px solid ${lampAccentColor}`,
          borderRadius: '18px',
          padding: '26px',
          boxShadow: `0 18px 45px rgba(0, 0, 0, 0.65), ${lampGlowShadow}`,
          color: '#ffffff'
        }}
      >
        <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <RefreshCw size={20} color={lampAccentColor} />
          <span>Recover Member ID</span>
        </h2>
        <p style={{ margin: '0 0 18px 0', fontSize: '13px', color: '#a1a1aa' }}>
          Verify your registered phone number or email with OTP to generate a new Member ID.
        </p>

        {successMsg && (
          <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '9px', background: 'rgba(34,197,94,0.14)', border: '1px solid rgba(34,197,94,0.4)', color: '#86efac', fontSize: '13px' }}>
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div style={{ marginBottom: '12px', padding: '10px 12px', borderRadius: '9px', background: 'rgba(239,68,68,0.14)', border: '1px solid rgba(239,68,68,0.4)', color: '#fecaca', fontSize: '13px' }}>
            {errorMsg}
          </div>
        )}

        {step === 'contact' && (
          <form onSubmit={handleSendOtp} style={{ display: 'grid', gap: '14px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>
                Phone Number or Email
              </label>
              <div style={{ position: 'relative' }}>
                {contact.includes('@') ? (
                  <Mail size={16} color={lampAccentColor} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                ) : (
                  <Phone size={16} color={lampAccentColor} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                )}
                <input
                  type="text"
                  required
                  placeholder="Enter your phone number or email"
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 14px 12px 38px',
                    borderRadius: '10px',
                    backgroundColor: '#0d0e12',
                    border: `1.5px solid ${lampSoftBorder}`,
                    color: '#ffffff',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(180deg, #272a32 0%, #16181d 100%)',
                border: `1.5px solid ${lampAccentColor}`,
                boxShadow: lampGlowShadow,
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Send OTP
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyAndRegenerate} style={{ display: 'grid', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px' }}>
                <span style={{ fontWeight: 700 }}>Enter 6-digit OTP</span>
                {timer > 0 ? (
                  <span style={{ color: lampAccentColor }}>{timer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    style={{ background: 'none', border: 'none', color: lampAccentColor, cursor: 'pointer', fontWeight: 700, padding: 0 }}
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <div style={{ position: 'relative' }}>
                <KeyRound size={16} color={lampAccentColor} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpInput}
                  onChange={(e) => {
                    setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    if (errorMsg) setErrorMsg('');
                  }}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '12px 14px 12px 38px',
                    borderRadius: '10px',
                    backgroundColor: '#0d0e12',
                    border: `1.5px solid ${lampSoftBorder}`,
                    color: '#ffffff',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '12px 16px',
                borderRadius: '10px',
                background: 'linear-gradient(180deg, #272a32 0%, #16181d 100%)',
                border: `1.5px solid ${lampAccentColor}`,
                boxShadow: lampGlowShadow,
                color: '#ffffff',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {loading ? 'Generating...' : 'Verify & Get New Member ID'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div style={{ display: 'grid', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                backgroundColor: '#0d0e12',
                border: `1.5px solid ${lampAccentColor}`,
                borderRadius: '12px',
                padding: '14px 16px'
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: '#a1a1aa', textTransform: 'uppercase' }}>
                  Your New Member ID
                </div>
                <div style={{ fontSize: '20px', fontWeight: 800, color: lampAccentColor }}>
                  {newMemberId}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(newMemberId);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: '#1d2027',
                  border: `1px solid ${lampAccentColor}`,
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                {copied ? <Check size={14} color={lampAccentColor} /> : <Copy size={14} color={lampAccentColor} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Left Bottom Back Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: '14px' }}>
        <button
          type="button"
          onClick={() => {
            if (step === 'otp') {
              setStep('contact');
              setErrorMsg('');
              setSuccessMsg('');
            } else {
              onBack();
            }
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            borderRadius: '10px',
            background: 'linear-gradient(180deg, #1d2027 0%, #111318 100%)',
            border: `1.5px solid ${lampAccentColor}`,
            boxShadow: lampGlowShadow,
            color: '#ffffff',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={16} color={lampAccentColor} />
          <span>Back</span>
        </button>
      </div>
    </div>
  );
}