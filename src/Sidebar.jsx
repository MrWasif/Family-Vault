import React from 'react';
import {
  Home,
  Users,
  UserPlus,
  DoorOpen,
  Info,
  HeartHandshake,
  LogOut,
  Lock,
  ArrowLeft
} from 'lucide-react';

export default function Sidebar({
  activeSection,
  setActiveSection,
  isAuthorized,
  onLockVault,
  onSignOut,
  onBack,
  displayName,
  username,
  backTitle = 'Back'
}) {
  const navItems = [
    { id: 'home', label: 'Home / Public Profiles', icon: Home },
    { id: 'family_registration', label: 'Family Registration', icon: Users },
    { id: 'member_registration', label: 'Member Registration', icon: UserPlus },
    { id: 'enter_family', label: 'Enter your family', icon: DoorOpen }
  ];

  const infoItems = [
    { id: 'about', label: 'About Family Vault', icon: Info },
    { id: 'concern', label: 'Family Concern', icon: HeartHandshake }
  ];

  const shownUser = displayName || username || 'Member';

  return (
    <aside
      className="fv-sidebar"
      style={{
        width: '250px',
        minWidth: '250px',
        background: 'linear-gradient(180deg, #16161b 0%, #070709 55%, #0e0e12 100%)',
        borderRight: '1px solid #32323c',
        boxShadow: 'inset -1px 0 0 rgba(255, 255, 255, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 14px',
        boxSizing: 'border-box'
      }}
    >
      <div>
        <div style={{ padding: '0 8px 18px 8px', borderBottom: '1px solid #2b2b34', marginBottom: '16px' }}>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#ffffff', letterSpacing: '0.8px' }}>
            FAMILY VAULT
          </div>
          <div style={{ fontSize: '11.5px', color: '#a1a1aa', marginTop: '4px' }}>
            Keep your family in your heart
          </div>
        </div>

        <nav style={{ display: 'grid', gap: '6px' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  border: active ? '1px solid rgba(255, 255, 255, 0.65)' : '1px solid transparent',
                  background: active
                    ? 'linear-gradient(180deg, #35353e 0%, #1b1b21 50%, #101014 100%)'
                    : 'transparent',
                  boxShadow: active ? 'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 4px 12px rgba(0,0,0,0.6)' : 'none',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '500',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} color="#ffffff" />
                <span style={{ color: '#ffffff' }}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid #2b2b34', margin: '16px 0' }} />

        <nav style={{ display: 'grid', gap: '6px' }}>
          {infoItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: active ? '1px solid rgba(255, 255, 255, 0.65)' : '1px solid transparent',
                  background: active
                    ? 'linear-gradient(180deg, #35353e 0%, #1b1b21 50%, #101014 100%)'
                    : 'transparent',
                  boxShadow: active ? 'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 4px 12px rgba(0,0,0,0.6)' : 'none',
                  color: '#ffffff',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '500',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} color="#ffffff" />
                <span style={{ color: '#ffffff' }}>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid #2b2b34', paddingTop: '14px', marginTop: '24px' }}>
        <div style={{ fontSize: '12px', color: '#a1a1aa', textAlign: 'center', marginBottom: '10px' }}>
          Logged in as: <strong style={{ color: '#ffffff' }}>{shownUser}</strong>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={onLockVault}
            style={{
              width: '100%',
              marginBottom: '8px',
              background: 'linear-gradient(180deg, #2d2d35 0%, #131317 100%)',
              border: '1px solid #52525e',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              padding: '8px 10px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Lock size={14} color="#ffffff" /> Lock Vault
          </button>
        )}

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onSignOut}
            style={{
              flex: 1,
              background: 'linear-gradient(180deg, #292930 0%, #111115 100%)',
              border: '1px solid #4d4d59',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18)',
              color: '#ffffff',
              padding: '9px 10px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <LogOut size={14} color="#ffffff" /> Sign Out
          </button>

          <button
            type="button"
            title={backTitle}
            onClick={onBack}
            style={{
              flex: 1,
              background: 'linear-gradient(180deg, #32323a 0%, #16161b 100%)',
              border: '1px solid #636370',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.22)',
              color: '#ffffff',
              padding: '9px 10px',
              borderRadius: '8px',
              fontSize: '12.5px',
              fontWeight: '700',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px'
            }}
          >
            <ArrowLeft size={14} color="#ffffff" /> Back
          </button>
        </div>
      </div>
    </aside>
  );
}