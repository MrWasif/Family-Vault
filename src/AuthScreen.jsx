import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import { Shield, Lock, User, ArrowLeft, Eye, EyeOff } from 'lucide-react';

async function hashPassword(password) {
  try {
    if (window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(password);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch (err) {
    console.warn('SubtleCrypto fallback:', err);
  }
  return btoa(encodeURIComponent(password));
}

export default function AuthScreen({ onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanUser = username.trim();
    if (!cleanUser) {
      return setErrorMsg('Please enter your username.');
    }

    if (password.length < 4) {
      return setErrorMsg('Password must be at least 4 characters.');
    }

    if (isSignUp && password !== confirmPassword) {
      return setErrorMsg('Passwords do not match! Both passwords must be the same.');
    }

    setLoading(true);
    const passwordHash = await hashPassword(password);

    try {
      if (isSignUp) {
        const { data: existing, error: checkError } = await supabase
          .from('app_users')
          .select('id')
          .eq('username', cleanUser)
          .maybeSingle();

        if (checkError) {
          setLoading(false);
          return setErrorMsg('Database check error: ' + checkError.message);
        }

        if (existing) {
          setLoading(false);
          return setErrorMsg('Username already exists. Please log in instead.');
        }

        const { data: created, error: insertError } = await supabase
          .from('app_users')
          .insert([
            {
              username: cleanUser,
              password: passwordHash,
              security_hint: passwordHash
            }
          ])
          .select()
          .single();

        setLoading(false);
        if (insertError) {
          return setErrorMsg('Could not sign up: ' + insertError.message);
        }

        onLoginSuccess(created);
      } else {
        const { data: userRow, error: loginError } = await supabase
          .from('app_users')
          .select('*')
          .eq('username', cleanUser)
          .maybeSingle();

        setLoading(false);
        if (loginError) {
          return setErrorMsg('Login error: ' + loginError.message);
        }

        const isMatch =
          userRow &&
          (userRow.password === passwordHash ||
            userRow.password === password ||
            userRow.password_hash === passwordHash);

        if (!userRow || !isMatch) {
          return setErrorMsg('Invalid username or password.');
        }

        onLoginSuccess(userRow);
      }
    } catch (err) {
      setLoading(false);
      setErrorMsg('Unexpected error: ' + err.message);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0b0f19',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '24px',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      color: '#f1f5f9'
    }}>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: '#1e293b',
          border: '1px solid #334155',
          borderRadius: '18px',
          padding: '32px 28px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.45)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #38bdf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 12px auto'
            }}>
              <Shield size={24} color="#38bdf8" />
            </div>
            <h2 style={{ margin: 0, fontSize: '21px', fontWeight: '800', letterSpacing: '0.5px', color: '#38bdf8' }}>
              FAMILY VAULT
            </h2>
            <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#94a3b8' }}>
              {isSignUp ? 'Create a new account' : 'Log in to your account'}
            </p>
          </div>

          {errorMsg && (
            <div style={{
              backgroundColor: '#450a0a',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: '600',
              marginBottom: '16px'
            }}>
              {errorMsg}
            </div>
          )}

          <form
            id={isSignUp ? 'family-vault-signup-form' : 'family-vault-login-form'}
            name={isSignUp ? 'signup' : 'login'}
            method="post"
            action="#"
            onSubmit={handleSubmit}
            style={{ display: 'grid', gap: '14px' }}
          >
            <div>
              <label htmlFor="fv-auth-username" style={{ fontSize: '12.5px', fontWeight: '700', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={14} color="#38bdf8" /> Username
              </label>
              <input
                id="fv-auth-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  fontSize: '13.5px',
                  marginTop: '6px'
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label htmlFor="fv-auth-password" style={{ fontSize: '12.5px', fontWeight: '700', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={14} color="#38bdf8" /> Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#38bdf8',
                    fontSize: '11.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {showPasswords ? <EyeOff size={13} /> : <Eye size={13} />}
                  {showPasswords ? 'Hide' : 'Show'}
                </button>
              </div>
              <input
                id="fv-auth-password"
                name="password"
                type={showPasswords ? 'text' : 'password'}
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                required
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid #334155',
                  backgroundColor: '#0f172a',
                  color: '#f8fafc',
                  fontSize: '13.5px',
                  marginTop: '6px'
                }}
              />
            </div>

            {isSignUp && (
              <div>
                <label htmlFor="fv-auth-confirm-password" style={{ fontSize: '12.5px', fontWeight: '700', color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={14} color="#38bdf8" /> Confirm Password
                </label>
                <input
                  id="fv-auth-confirm-password"
                  name="confirm_password"
                  type={showPasswords ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  placeholder="Re-enter previous password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: '1px solid #334155',
                    backgroundColor: '#0f172a',
                    color: '#f8fafc',
                    fontSize: '13.5px',
                    marginTop: '6px'
                  }}
                />
              </div>
            )}

            <button
              disabled={loading}
              type="submit"
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#0284c7',
                color: '#ffffff',
                fontSize: '14px',
                fontWeight: '700',
                cursor: 'pointer',
                marginTop: '4px'
              }}
            >
              {loading ? 'Please wait...' : isSignUp ? 'Sign Up' : 'Log In'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '12.5px', color: '#94a3b8' }}>
            {isSignUp ? (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(false); setErrorMsg(''); setConfirmPassword(''); }}
                  style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #38bdf8',
                    borderRadius: '6px',
                    padding: '3px 10px',
                    fontWeight: '700',
                    color: '#38bdf8',
                    cursor: 'pointer'
                  }}
                >
                  Log In
                </button>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setIsSignUp(true); setErrorMsg(''); }}
                  style={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #38bdf8',
                    borderRadius: '6px',
                    padding: '3px 10px',
                    fontWeight: '700',
                    color: '#38bdf8',
                    cursor: 'pointer'
                  }}
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {isSignUp && (
        <div>
          <button
            type="button"
            onClick={() => { setIsSignUp(false); setErrorMsg(''); }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: '#1e293b',
              color: '#e2e8f0',
              border: '1px solid #334155',
              padding: '8px 14px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={14} /> Back to Log In
          </button>
        </div>
      )}
    </div>
  );
}