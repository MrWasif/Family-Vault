import React, { useState, useRef, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Lock, User, Eye, EyeOff, Phone, KeyRound, Mail, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import '../LoginPage.css';

const WORLD_COUNTRY_CODES = [
  { name: 'Bangladesh', code: '+880', iso: 'BD' },
  { name: 'United States', code: '+1', iso: 'US' },
  { name: 'Canada', code: '+1', iso: 'CA' },
  { name: 'United Kingdom', code: '+44', iso: 'GB' },
  { name: 'India', code: '+91', iso: 'IN' },
  { name: 'Pakistan', code: '+92', iso: 'PK' },
  { name: 'Saudi Arabia', code: '+966', iso: 'SA' },
  { name: 'United Arab Emirates', code: '+971', iso: 'AE' },
  { name: 'Qatar', code: '+974', iso: 'QA' },
  { name: 'Kuwait', code: '+965', iso: 'KW' },
  { name: 'Oman', code: '+968', iso: 'OM' },
  { name: 'Bahrain', code: '+973', iso: 'BH' },
  { name: 'Malaysia', code: '+60', iso: 'MY' },
  { name: 'Singapore', code: '+65', iso: 'SG' },
  { name: 'Australia', code: '+61', iso: 'AU' },
  { name: 'Germany', code: '+49', iso: 'DE' },
  { name: 'France', code: '+33', iso: 'FR' },
  { name: 'Italy', code: '+39', iso: 'IT' },
  { name: 'Spain', code: '+34', iso: 'ES' },
  { name: 'Netherlands', code: '+31', iso: 'NL' },
  { name: 'Sweden', code: '+46', iso: 'SE' },
  { name: 'Norway', code: '+47', iso: 'NO' },
  { name: 'Denmark', code: '+45', iso: 'DK' },
  { name: 'Switzerland', code: '+41', iso: 'CH' },
  { name: 'Japan', code: '+81', iso: 'JP' },
  { name: 'South Korea', code: '+82', iso: 'KR' },
  { name: 'China', code: '+86', iso: 'CN' },
  { name: 'Turkey', code: '+90', iso: 'TR' },
  { name: 'Egypt', code: '+20', iso: 'EG' },
  { name: 'South Africa', code: '+27', iso: 'ZA' },
  { name: 'Nigeria', code: '+234', iso: 'NG' },
  { name: 'Kenya', code: '+254', iso: 'KE' },
  { name: 'Brazil', code: '+55', iso: 'BR' },
  { name: 'Argentina', code: '+54', iso: 'AR' },
  { name: 'Mexico', code: '+52', iso: 'MX' },
  { name: 'Indonesia', code: '+62', iso: 'ID' },
  { name: 'Thailand', code: '+66', iso: 'TH' },
  { name: 'Vietnam', code: '+84', iso: 'VN' },
  { name: 'Philippines', code: '+63', iso: 'PH' },
  { name: 'Nepal', code: '+977', iso: 'NP' },
  { name: 'Sri Lanka', code: '+94', iso: 'LK' },
  { name: 'New Zealand', code: '+64', iso: 'NZ' },
  { name: 'Ireland', code: '+353', iso: 'IE' },
  { name: 'Portugal', code: '+351', iso: 'PT' },
  { name: 'Poland', code: '+48', iso: 'PL' },
  { name: 'Greece', code: '+30', iso: 'GR' },
  { name: 'Israel', code: '+972', iso: 'IL' },
  { name: 'Jordan', code: '+962', iso: 'JO' },
  { name: 'Morocco', code: '+212', iso: 'MA' },
  { name: 'Chile', code: '+56', iso: 'CL' }
];

const NAME_ONLY_REGEX = /^[A-Za-z\s]+$/;
const PHONE_1_TO_10_REGEX = /^\d{1,10}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SIGNUP_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,20}$/;

function bytesToHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function hashTextSHA256(text, salt = 'shiru_id_salt_v1') {
  const clean = `${salt}:${String(text || '').trim().toLowerCase()}`;
  try {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', encoder.encode(clean));
      return bytesToHex(hashBuffer);
    }
  } catch (err) {
    console.warn('SubtleCrypto fallback:', err);
  }
  return btoa(encodeURIComponent(clean));
}

async function hashPassword(password) {
  try {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const saltBytes = encoder.encode('shiru_pw_salt_v1');
      const keyMaterial = await window.crypto.subtle.importKey(
        'raw',
        encoder.encode(password),
        'PBKDF2',
        false,
        ['deriveBits']
      );
      const derived = await window.crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: saltBytes,
          iterations: 100000,
          hash: 'SHA-256'
        },
        keyMaterial,
        256
      );
      return bytesToHex(derived);
    }
  } catch (err) {
    console.warn('SubtleCrypto fallback:', err);
  }
  return btoa(encodeURIComponent(password));
}

// Encrypt user details in browser using AES-GCM key derived from user's password + identifier
async function encryptUserDetailsAES(payloadObj, secretPasskey, userSaltHex) {
  if (!window.crypto || !window.crypto.subtle) return '';
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(secretPasskey),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  const aesKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: hexToBytes(userSaltHex.slice(0, 32)),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoder.encode(JSON.stringify(payloadObj))
  );
  return `${bytesToHex(iv)}:${bytesToHex(cipherBuffer)}`;
}

async function decryptUserDetailsAES(cipherText, secretPasskey, userSaltHex) {
  if (!cipherText || !cipherText.includes(':') || !window.crypto || !window.crypto.subtle) {
    return null;
  }
  try {
    const [ivHex, dataHex] = cipherText.split(':');
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      encoder.encode(secretPasskey),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    const aesKey = await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: hexToBytes(userSaltHex.slice(0, 32)),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const plainBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: hexToBytes(ivHex) },
      aesKey,
      hexToBytes(dataHex)
    );
    return JSON.parse(decoder.decode(plainBuffer));
  } catch {
    return null;
  }
}

function validateSignUpPassword(pw) {
  if (pw.length < 10 || pw.length > 20) {
    return 'Password must be between 10 and 20 characters.';
  }
  if (!/[A-Z]/.test(pw)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(pw)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/\d/.test(pw)) {
    return 'Password must include at least one digit.';
  }
  if (!/[^A-Za-z0-9]/.test(pw)) {
    return 'Password must include at least one special character.';
  }
  if (!SIGNUP_PASSWORD_REGEX.test(pw)) {
    return 'Password must be 10-20 chars with 1 uppercase, 1 lowercase, 1 digit & 1 special character.';
  }
  return '';
}

export default function LoginPage({ onLoginSuccess }) {
  const { currentHue, currentAlpha, cycleHue } = useTheme();

  const [isSignUp, setIsSignUp] = useState(false);
  const [signUpStep, setSignUpStep] = useState('form');
  const [resetStep, setResetStep] = useState(null);

  const [username, setUsername] = useState('');
  const [countryCode, setCountryCode] = useState('+880');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);

  const [resetContact, setResetContact] = useState('');
  const [resetOtpCode, setResetOtpCode] = useState('');
  const [resetOtpSent, setResetOtpSent] = useState(false);
  const [resetOtpInput, setResetOtpInput] = useState('');
  const [resetOtpTimer, setResetOtpTimer] = useState(0);
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetConfirmMismatch, setResetConfirmMismatch] = useState('');

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [pullY, setPullY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [snapping, setSnapping] = useState(false);

  const dragStartY = useRef(null);
  const containerRef = useRef(null);

  const lampOutlineColor = `hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) calc(52% + ${currentAlpha} * 22%))`;
  const lampOutlineGlow = `0 0 14px hsl(${currentHue} calc(45% + ${currentAlpha} * 55%) 58% / calc(0.32 + ${currentAlpha} * 0.45))`;

  useEffect(() => {
    if (resetOtpTimer <= 0) return;
    const timer = setTimeout(() => setResetOtpTimer((prev) => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearTimeout(timer);
  }, [resetOtpTimer]);

  const resetSignUpFlow = () => {
    setSignUpStep('form');
    setPhoneNumber('');
    setEmail('');
    setGeneratedOtp('');
    setOtpInput('');
    setOtpVerified(false);
    setPassword('');
  };

  const triggerPullAction = () => {
    cycleHue();
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartY.current = e.clientY;
    setDragging(true);
    setSnapping(false);
  };

  const handlePointerMove = (e) => {
    if (!dragging || dragStartY.current === null) return;
    const delta = Math.max(0, Math.min(72, e.clientY - dragStartY.current));
    setPullY(delta);
  };

  const handlePointerUp = () => {
    if (!dragging) return;
    const shouldToggle = pullY >= 24;
    setDragging(false);
    dragStartY.current = null;
    setSnapping(true);
    setPullY(0);
    if (shouldToggle) {
      triggerPullAction();
    }
  };

  const handleKnobKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSnapping(true);
      setPullY(28);
      setTimeout(() => setPullY(0), 180);
      triggerPullAction();
    }
  };

  const handleUsernameChange = (e) => {
    const val = e.target.value;
    if (isSignUp) {
      const sanitized = val.replace(/[^A-Za-z\s]/g, '');
      setUsername(sanitized);
      if (val !== sanitized) {
        setErrorMsg('User Name must contain only letters (no numbers or special characters).');
      } else {
        setErrorMsg('');
      }
    } else {
      setUsername(val);
      setErrorMsg('');
    }
  };

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(digitsOnly);
    setErrorMsg('');
  };

  const findUserByIdentifierHash = async (identifierHash) => {
    const maskedIdentifier = `ENC_USR_${identifierHash.slice(0, 24)}`;

    const byHashCol = await supabase
      .from('app_users')
      .select('*')
      .eq('username_hash', identifierHash)
      .maybeSingle();

    if (!byHashCol.error && byHashCol.data) {
      return { data: byHashCol.data, error: null, supportsHashCol: true, maskedIdentifier };
    }

    const byMaskedCol = await supabase
      .from('app_users')
      .select('*')
      .eq('username', maskedIdentifier)
      .maybeSingle();

    if (byMaskedCol.error) {
      return { data: null, error: byMaskedCol.error, supportsHashCol: false, maskedIdentifier };
    }

    return {
      data: byMaskedCol.data,
      error: null,
      supportsHashCol: !byHashCol.error,
      maskedIdentifier
    };
  };

  const handleSignUpFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const cleanName = username.trim();
    if (!cleanName || !NAME_ONLY_REGEX.test(cleanName)) {
      return setErrorMsg('User Name must contain only letters (no numbers or special characters).');
    }
    if (!PHONE_1_TO_10_REGEX.test(phoneNumber) || phoneNumber.length < 1) {
      return setErrorMsg('Please enter a valid phone number.');
    }
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      return setErrorMsg('Please enter a valid email address.');
    }

    const pwError = validateSignUpPassword(password);
    if (pwError) {
      return setErrorMsg(pwError);
    }

    setLoading(true);
    const identifierHash = await hashTextSHA256(cleanName, 'shiru_user_salt_v1');

    try {
      const { data: existing, error: checkError } = await findUserByIdentifierHash(identifierHash);
      setLoading(false);

      if (checkError) {
        return setErrorMsg('Database check error: ' + checkError.message);
      }
      if (existing) {
        return setErrorMsg('Username already exists. Please log in instead.');
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(code);
      setOtpInput('');
      setOtpVerified(false);
      setSignUpStep('otp');
      setSuccessMsg(`OTP Code: ${code}`);
    } catch (err) {
      setLoading(false);
      setErrorMsg('Unexpected error: ' + err.message);
    }
  };

  const handleSignUpOtpContinue = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    const cleanOtp = otpInput.trim();
    if (cleanOtp.length !== 6) {
      return setErrorMsg('Please enter the 6-digit OTP.');
    }
    if (cleanOtp !== generatedOtp) {
      return setErrorMsg('Invalid OTP code. Please try again.');
    }

    setOtpVerified(true);
    setLoading(true);

    const cleanUser = username.trim();
    const identifierHash = await hashTextSHA256(cleanUser, 'shiru_user_salt_v1');
    const phoneHash = await hashTextSHA256(`${countryCode}${phoneNumber}`, 'shiru_phone_salt_v1');
    const emailHash = await hashTextSHA256(email.trim().toLowerCase(), 'shiru_email_salt_v1');
    const passwordHash = await hashPassword(password);

    const encryptedProfile = await encryptUserDetailsAES(
      {
        name: cleanUser,
        phone: `${countryCode}${phoneNumber}`,
        email: email.trim().toLowerCase()
      },
      password,
      identifierHash
    );

    try {
      const { supportsHashCol, maskedIdentifier } = await findUserByIdentifierHash(identifierHash);

      const insertPayload = {
        username: maskedIdentifier,
        password: passwordHash,
        phone_hash: phoneHash,
        email_hash: emailHash,
        encrypted_profile: encryptedProfile,
        security_hint: 'ZERO_KNOWLEDGE_ENCRYPTED'
      };
      if (supportsHashCol) {
        insertPayload.username_hash = identifierHash;
      }

      const { error: insertError } = await supabase
        .from('app_users')
        .insert([insertPayload])
        .select()
        .single();

      setLoading(false);
      if (insertError) {
        return setErrorMsg('Could not create account: ' + insertError.message);
      }

      resetSignUpFlow();
      setIsSignUp(false);
      setUsername(cleanUser);
      setPassword('');
      setSuccessMsg('account created succssfully!');
    } catch (err) {
      setLoading(false);
      setErrorMsg('Unexpected error: ' + err.message);
    }
  };

  const handleSendResetOtp = async (goToOtpStep = false) => {
    setErrorMsg('');
    setSuccessMsg('');

    const raw = resetContact.trim();
    if (!raw) {
      return setErrorMsg('Please enter your phone number or Gmail.');
    }

    const isEmail = raw.includes('@');
    const isPhone = /^\+?[0-9\s-]{6,16}$/.test(raw);
    if (!isEmail && !isPhone) {
      return setErrorMsg('Please enter a valid phone number or Gmail.');
    }

    const code6 = String(Math.floor(100000 + Math.random() * 900000));
    setResetOtpCode(code6);
    setResetOtpSent(true);
    setResetOtpInput('');
    setResetOtpTimer(30);

    if (isEmail) {
      try {
        await supabase.auth.signInWithOtp({ email: raw.toLowerCase() });
      } catch {
        // Fallback code displayed
      }
    }

    setSuccessMsg(`6-digit OTP sent to ${raw} (valid 30s): ${code6}`);
    if (goToOtpStep) {
      setResetStep('otp');
    }
  };

  const handleVerifyResetOtp = (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (resetOtpTimer <= 0) {
      return setErrorMsg('OTP expired (30 seconds limit). Please send OTP again.');
    }
    if (resetOtpInput.trim().length !== 6) {
      return setErrorMsg('Please enter the 6-digit OTP.');
    }
    if (resetOtpInput.trim() !== resetOtpCode) {
      return setErrorMsg('Invalid OTP code. Please try again.');
    }

    setSuccessMsg('');
    setResetNewPassword('');
    setResetConfirmPassword('');
    setResetConfirmMismatch('');
    setResetStep('new_password');
  };

  const handleSaveResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setResetConfirmMismatch('');

    const pwErr = validateSignUpPassword(resetNewPassword);
    if (pwErr) {
      return setErrorMsg(pwErr);
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetConfirmMismatch('please enter exact password');
      return;
    }

    setLoading(true);
    const newHash = await hashPassword(resetNewPassword);
    const cleanContact = resetContact.trim().toLowerCase();
    const contactHash = cleanContact.includes('@')
      ? await hashTextSHA256(cleanContact, 'shiru_email_salt_v1')
      : await hashTextSHA256(cleanContact.replace(/[\s-]/g, ''), 'shiru_phone_salt_v1');

    try {
      if (username.trim()) {
        const uHash = await hashTextSHA256(username.trim(), 'shiru_user_salt_v1');
        await supabase.from('app_users').update({ password: newHash }).eq('username_hash', uHash);
      }
      if (cleanContact.includes('@')) {
        await supabase.from('app_users').update({ password: newHash }).eq('email_hash', contactHash);
      } else {
        await supabase.from('app_users').update({ password: newHash }).eq('phone_hash', contactHash);
      }
    } catch (err) {
      console.warn('Password reset update:', err);
    }

    setLoading(false);
    setSuccessMsg('');
    setErrorMsg('');
    setResetOtpCode('');
    setResetOtpInput('');
    setResetOtpTimer(0);
    setResetStep('success');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUser = username.trim();
    if (!cleanUser) {
      return setErrorMsg('Please enter your username.');
    }
    if (!password) {
      return setErrorMsg('Please enter your password.');
    }

    setLoading(true);
    const identifierHash = await hashTextSHA256(cleanUser, 'shiru_user_salt_v1');
    const passwordHash = await hashPassword(password);

    try {
      const { data: userRow, error: loginError } =
        await findUserByIdentifierHash(identifierHash);

      setLoading(false);
      if (loginError) {
        return setErrorMsg('Login error: ' + loginError.message);
      }

      const isMatch =
        userRow &&
        (userRow.password === passwordHash ||
          userRow.password_hash === passwordHash);

      if (!userRow || !isMatch) {
        return setErrorMsg('Invalid username or password.');
      }

      const decryptedProfile = await decryptUserDetailsAES(
        userRow.encrypted_profile,
        password,
        identifierHash
      );

      setSuccessMsg('');
      onLoginSuccess({
        ...userRow,
        username: cleanUser,
        decryptedProfile
      });
    } catch (err) {
      setLoading(false);
      setErrorMsg('Unexpected error: ' + err.message);
    }
  };

  const cordBaseY = 175;
  const cordEndY = 250 + pullY;

  const lampOutlineStyle = {
    borderColor: lampOutlineColor,
    boxShadow: lampOutlineGlow
  };

  return (
    <div
      ref={containerRef}
      className="lamp-login"
      style={{
        '--h': String(currentHue),
        '--a': String(currentAlpha)
      }}
    >
      <header className="brand">
        <h1>SHIRU</h1>
        <div className="rule">
          <span />
          <em>KEEP YOUR FAMILY IN YOUR HEART</em>
          <span />
        </div>
      </header>

      <div className="shell">
        <div className="lamp-wrap">
          <svg className="lamp" viewBox="0 0 320 340" role="img" aria-label="Interactive SHIRU lamp">
            <defs>
              <linearGradient id="shiruBeamGrad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" className="beam-s0" />
                <stop offset="55%" className="beam-s1" />
                <stop offset="100%" className="beam-s2" />
              </linearGradient>
              <radialGradient id="shiruFloorGlow" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0%" className="floor-s0" />
                <stop offset="100%" className="floor-s1" />
              </radialGradient>
              <linearGradient id="shiruLipGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" className="lip-s0" />
                <stop offset="50%" className="lip-s1" />
                <stop offset="100%" className="lip-s0" />
              </linearGradient>
            </defs>

            <polygon points="122,125 198,125 275,315 45,315" fill="url(#shiruBeamGrad)" />
            <ellipse cx="160" cy="316" rx="115" ry="18" fill="url(#shiruFloorGlow)" />

            <rect x="105" y="298" width="110" height="14" rx="7" fill="#181c20" className="base-rim" strokeWidth="1.2" />
            <rect x="153" y="132" width="14" height="168" rx="6" fill="#20252b" />
            <polygon points="105,125 215,125 192,72 128,72" fill="#1b2026" stroke="#2f3740" strokeWidth="1.2" />
            <rect x="102" y="122" width="116" height="6" rx="3" fill="url(#shiruLipGrad)" className="lip lip-core" />

            <line
              x1="205"
              y1={cordBaseY}
              x2="205"
              y2={cordEndY}
              stroke="#7e8b8f"
              strokeWidth="2"
              className={snapping ? 'snap' : undefined}
            />

            <g
              className={`knob ${dragging ? 'dragging' : ''} ${snapping ? 'snap' : ''}`}
              style={{ transform: `translateY(${pullY}px)` }}
              tabIndex={0}
              role="button"
              aria-label="Pull lamp cord to shift accent colour"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onKeyDown={handleKnobKeyDown}
            >
              <circle cx="205" cy="256" r="10" fill="#181d22" stroke="#9aa6a9" strokeWidth="1.6" />
              <circle cx="205" cy="256" r="4" fill="#d4dce0" />
            </g>
          </svg>
        </div>

        {resetStep === 'contact' ? (
          <div style={{ width: '100%' }}>
            <section className="card" style={lampOutlineStyle}>
              {successMsg && <p className="success-banner">{successMsg}</p>}
              {errorMsg && <p className="error">{errorMsg}</p>}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!resetOtpSent) {
                    handleSendResetOtp(true);
                  } else {
                    setErrorMsg('');
                    setResetStep('otp');
                  }
                }}
              >
                <label className="field">
                  <span>Reset Password</span>
                  <div className="input-wrap" style={lampOutlineStyle}>
                    {resetContact.includes('@') ? (
                      <Mail size={15} className="input-icon" />
                    ) : (
                      <Phone size={15} className="input-icon" />
                    )}
                    <input
                      type="text"
                      required
                      className="clean-input"
                      placeholder="enter your phone number ,or gmail"
                      value={resetContact}
                      onChange={(e) => {
                        setResetContact(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                    />
                  </div>
                </label>

                {resetContact.trim().length > 0 && (
                  <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="otp-send-btn"
                      style={lampOutlineStyle}
                      onClick={() => handleSendResetOtp(false)}
                    >
                      Send OTP
                    </button>
                  </div>
                )}
              </form>
            </section>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setResetStep(null);
                }}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>

              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  if (!resetOtpSent) {
                    handleSendResetOtp(true);
                  } else {
                    setErrorMsg('');
                    setResetStep('otp');
                  }
                }}
              >
                <span>Next</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : resetStep === 'otp' ? (
          <div style={{ width: '100%' }}>
            <section className="card" style={lampOutlineStyle}>
              {successMsg && <p className="success-banner">{successMsg}</p>}
              {errorMsg && <p className="error">{errorMsg}</p>}

              <form onSubmit={handleVerifyResetOtp}>
                <div className="field">
                  <div className="otp-label-row">
                    <span>Enter 6-digit OTP</span>
                    {resetOtpTimer > 0 ? (
                      <span className="otp-timer-text">{resetOtpTimer}s</span>
                    ) : (
                      <button
                        type="button"
                        className="otp-resend-link"
                        onClick={() => handleSendResetOtp(false)}
                      >
                        Send OTP
                      </button>
                    )}
                  </div>
                  <div className="input-wrap" style={lampOutlineStyle}>
                    <KeyRound size={15} className="input-icon" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      className="clean-input"
                      placeholder="Enter 6-digit OTP"
                      value={resetOtpInput}
                      onChange={(e) => {
                        setResetOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (errorMsg) setErrorMsg('');
                      }}
                    />
                  </div>
                </div>

                <button type="submit" className="primary" style={{ marginTop: '14px', ...lampOutlineStyle }}>
                  Submit
                </button>
              </form>
            </section>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  setErrorMsg('');
                  setResetStep('contact');
                }}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>

              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={handleVerifyResetOtp}
              >
                <span>Next</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : resetStep === 'new_password' ? (
          <div style={{ width: '100%' }}>
            <section className="card" style={lampOutlineStyle}>
              {errorMsg && <p className="error">{errorMsg}</p>}

              <form onSubmit={handleSaveResetPassword}>
                <label className="field">
                  <span>New Password</span>
                  <div className="input-wrap" style={lampOutlineStyle}>
                    <Lock size={15} className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      minLength={10}
                      maxLength={20}
                      required
                      className="clean-input"
                      placeholder="10-20 chars (A-Z, a-z, 0-9, symbol)"
                      value={resetNewPassword}
                      onChange={(e) => {
                        const val = e.target.value.slice(0, 20);
                        setResetNewPassword(val);
                        setErrorMsg('');
                        if (resetConfirmPassword && val !== resetConfirmPassword) {
                          setResetConfirmMismatch('please enter exact password');
                        } else {
                          setResetConfirmMismatch('');
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="eye-icon-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </label>

                <label className="field">
                  <span>Confirm password</span>
                  <div className="input-wrap" style={lampOutlineStyle}>
                    <Lock size={15} className="input-icon" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      maxLength={20}
                      required
                      className="clean-input"
                      placeholder="Re-enter exact password"
                      value={resetConfirmPassword}
                      onChange={(e) => {
                        const val = e.target.value;
                        setResetConfirmPassword(val);
                        if (val && val !== resetNewPassword) {
                          setResetConfirmMismatch('please enter exact password');
                        } else {
                          setResetConfirmMismatch('');
                        }
                      }}
                    />
                  </div>
                  {resetConfirmMismatch && <p className="mismatch-red">{resetConfirmMismatch}</p>}
                </label>

                <button disabled={loading} type="submit" className="primary" style={{ marginTop: '14px', ...lampOutlineStyle }}>
                  {loading ? 'Please wait...' : 'Submit'}
                </button>
              </form>
            </section>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  setErrorMsg('');
                  setResetStep('otp');
                }}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>
            </div>
          </div>
        ) : resetStep === 'success' ? (
          <div style={{ width: '100%' }}>
            <section className="card" style={{ ...lampOutlineStyle, textAlign: 'center' }}>
              <p className="success-banner" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Check size={15} />
                <span>Succuessfully! password recovered.</span>
              </p>
            </section>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  setPassword('');
                  setSuccessMsg('');
                  setErrorMsg('');
                  setResetStep(null);
                  setIsSignUp(false);
                }}
              >
                <span>Next</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : isSignUp ? (
          <div style={{ width: '100%' }}>
            <section className="card" style={lampOutlineStyle}>
              {successMsg && <p className="success-banner">{successMsg}</p>}
              {errorMsg && <p className="error">{errorMsg}</p>}

              {signUpStep === 'form' ? (
                <form id="signup-main-form" onSubmit={handleSignUpFormSubmit}>
                  <label className="field">
                    <span>Enter your User Name</span>
                    <div className="input-wrap" style={lampOutlineStyle}>
                      <User size={15} className="input-icon" />
                      <input
                        type="text"
                        autoComplete="username"
                        required
                        className="clean-input"
                        placeholder="Letters only (no numbers or symbols)"
                        value={username}
                        onChange={handleUsernameChange}
                      />
                    </div>
                  </label>

                  <div className="field">
                    <span>Phone Number</span>
                    <div className="phone-row">
                      <select
                        aria-label="Country code"
                        className="country-select"
                        style={lampOutlineStyle}
                        value={countryCode}
                        onChange={(e) => setCountryCode(e.target.value)}
                      >
                        {WORLD_COUNTRY_CODES.map((item) => (
                          <option key={`${item.iso}-${item.code}`} value={item.code}>
                            {item.iso} ({item.code})
                          </option>
                        ))}
                      </select>

                      <div className="input-wrap phone-input-wrap" style={lampOutlineStyle}>
                        <Phone size={15} className="input-icon" />
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          required
                          className="clean-input"
                          placeholder="Enter phone number"
                          value={phoneNumber}
                          onChange={handlePhoneChange}
                        />
                      </div>
                    </div>
                  </div>

                  <label className="field">
                    <span>Email</span>
                    <div className="input-wrap" style={lampOutlineStyle}>
                      <Mail size={15} className="input-icon" />
                      <input
                        type="email"
                        autoComplete="email"
                        required
                        className="clean-input"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setErrorMsg('');
                        }}
                      />
                    </div>
                  </label>

                  <label className="field">
                    <span>Set password</span>
                    <div className="input-wrap" style={lampOutlineStyle}>
                      <Lock size={15} className="input-icon" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        minLength={10}
                        maxLength={20}
                        required
                        className="clean-input"
                        placeholder="10-20 chars (A-Z, a-z, 0-9, symbol)"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value.slice(0, 20));
                          setErrorMsg('');
                        }}
                      />
                      <button
                        type="button"
                        className="eye-icon-btn"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        title={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </label>

                  <button disabled={loading} type="submit" className="primary" style={lampOutlineStyle}>
                    {loading ? 'Please wait...' : 'submit'}
                  </button>
                </form>
              ) : (
                <form id="signup-otp-form" onSubmit={handleSignUpOtpContinue}>
                  <div className="field">
                    <span>We sent an OTP to your phone number and email please enter it:</span>
                    <div className="input-wrap" style={lampOutlineStyle}>
                      <KeyRound size={15} className="input-icon" />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        className="clean-input"
                        placeholder="Enter 6-digit OTP"
                        value={otpInput}
                        onChange={(e) => {
                          setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                          setErrorMsg('');
                        }}
                      />
                    </div>
                  </div>

                  <button disabled={loading || otpVerified} type="submit" className="primary" style={lampOutlineStyle}>
                    {loading ? 'Please wait...' : 'continue'}
                  </button>
                </form>
              )}

              <div className="account-switch">
                <span>Already have an account? </span>
                <button
                  type="button"
                  className="switch-link"
                  onClick={() => {
                    setErrorMsg('');
                    setSuccessMsg('');
                    resetSignUpFlow();
                    setIsSignUp(false);
                  }}
                >
                  Log In
                </button>
              </div>
            </section>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px' }}>
              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  if (signUpStep === 'otp') {
                    setSignUpStep('form');
                  } else {
                    resetSignUpFlow();
                    setIsSignUp(false);
                  }
                }}
              >
                <ArrowLeft size={14} />
                <span>Back</span>
              </button>

              <button
                type="button"
                className="otp-send-btn"
                style={{ ...lampOutlineStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={() => {
                  if (signUpStep === 'form') {
                    document.getElementById('signup-main-form')?.requestSubmit();
                  } else {
                    document.getElementById('signup-otp-form')?.requestSubmit();
                  }
                }}
              >
                <span>Next</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ) : (
          <section className="card" style={lampOutlineStyle}>
            {successMsg && <p className="success-banner">{successMsg}</p>}
            {errorMsg && <p className="error">{errorMsg}</p>}

            <form onSubmit={handleLoginSubmit}>
              <label className="field">
                <span>Username</span>
                <div className="input-wrap" style={lampOutlineStyle}>
                  <User size={15} className="input-icon" />
                  <input
                    type="text"
                    autoComplete="username"
                    required
                    className="clean-input"
                    placeholder="Enter your username"
                    value={username}
                    onChange={handleUsernameChange}
                  />
                </div>
              </label>

              <label className="field">
                <span>Password</span>
                <div className="input-wrap" style={lampOutlineStyle}>
                  <Lock size={15} className="input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    className="clean-input"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="eye-icon-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '6px' }}>
                  <button
                    type="button"
                    className="otp-resend-link"
                    onClick={() => {
                      setErrorMsg('');
                      setSuccessMsg('');
                      setResetContact('');
                      setResetOtpCode('');
                      setResetOtpSent(false);
                      setResetOtpInput('');
                      setResetOtpTimer(0);
                      setResetStep('contact');
                    }}
                  >
                    Reset password
                  </button>
                </div>
              </label>

              <button disabled={loading} type="submit" className="primary" style={lampOutlineStyle}>
                {loading ? 'Please wait...' : 'Log In'}
              </button>
            </form>

            <div className="account-switch">
              <span>Don&apos;t have any account? </span>
              <button
                type="button"
                className="switch-link"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  resetSignUpFlow();
                  setUsername('');
                  setPassword('');
                  setIsSignUp(true);
                }}
              >
                Sign in
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}