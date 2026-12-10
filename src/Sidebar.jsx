import React from 'react';
import { Home, Info, Shield, HeartHandshake, Lock, LogOut, UserPlus, Building2, DoorOpen } from 'lucide-react';

export default function Sidebar({
  activeSection,
  setActiveSection,
  isAuthorized,
  onLockVault,
  onSignOut,
  username
}) {
  const navBtnStyle = (isActive, accent = '#0284c7') => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: isActive ? `1px solid ${accent}` : '1px solid transparent',
    cursor: 'pointer',
    fontSize: '13.5px',
    fontWeight: isActive ? '700' : '500',
    textAlign: 'left',
    backgroundColor: isActive ? '#1e293b' : 'transparent',
    color: isActive ? '#f8fafc' : '#cbd5e1',
    transition: 'all 0.15s ease'
  });

  return (
    <aside style={{
      width: '260px',
      minHeight: '100vh',
      backgroundColor: '#0f172a',
      borderRight: '1px solid #1e293b',
      padding: '22px 16px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxSizing: 'border-box'
    }}>
      <div>
        <div style={{ marginBottom: '24px', padding: '0 6px' }}>
          <div style={{ fontSize: '19px', fontWeight: '800', color: '#38bdf8', letterSpacing: '0.5px' }}>
            FAMILY VAULT
          </div>
          <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
            Keep your family in your heart
          </div>
        </div>

        <nav style={{ display: 'grid', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setActiveSection('home')}
            style={navBtnStyle(activeSection === 'home', '#38bdf8')}
          >
            <Home size={16} color="#38bdf8" /> Home / Public Profiles
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('family_registration')}
            style={navBtnStyle(activeSection === 'family_registration', '#fbbf24')}
          >
            <Building2 size={16} color="#fbbf24" /> Family Registration
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('member_registration')}
            style={navBtnStyle(activeSection === 'member_registration', '#10b981')}
          >
            <UserPlus size={16} color="#10b981" /> Member Registration
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('enter_family')}
            style={navBtnStyle(activeSection === 'enter_family', '#38bdf8')}
          >
            <DoorOpen size={16} color="#38bdf8" /> Enter your family
          </button>

          <div style={{ height: '1px', backgroundColor: '#1e293b', margin: '8px 0' }} />

          <button
            type="button"
            onClick={() => setActiveSection('about')}
            style={navBtnStyle(activeSection === 'about', '#94a3b8')}
          >
            <Info size={16} color="#94a3b8" /> About Family Vault
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('privacy')}
            style={navBtnStyle(activeSection === 'privacy', '#94a3b8')}
          >
            <Shield size={16} color="#94a3b8" /> Privacy & Terms
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('concern')}
            style={navBtnStyle(activeSection === 'concern', '#94a3b8')}
          >
            <HeartHandshake size={16} color="#94a3b8" /> Family Concern
          </button>

          {isAuthorized && (
            <button
              type="button"
              onClick={onLockVault}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid #f59e0b',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '700',
                backgroundColor: '#291d06',
                color: '#fbbf24',
                marginTop: '6px'
              }}
            >
              <Lock size={15} /> Lock Family View
            </button>
          )}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid #1e293b', paddingTop: '14px' }}>
        <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '10px', padding: '0 4px' }}>
          Logged in as: <strong style={{ color: '#e2e8f0' }}>{username}</strong>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            width: '100%',
            padding: '10px',
            borderRadius: '8px',
            border: '1px solid #7f1d1d',
            backgroundColor: '#450a0a',
            color: '#fca5a5',
            fontSize: '13px',
            fontWeight: '700',
            cursor: 'pointer'
          }}
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </aside>
  );
}