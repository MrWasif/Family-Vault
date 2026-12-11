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
        backgroundColor: '#111114',
        borderRight: '1px solid #2b2b32',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 14px',
        boxSizing: 'border-box'
      }}
    >
      <div>
        <div style={{ padding: '0 8px 18px 8px', borderBottom: '1px solid #2b2b32', marginBottom: '16px' }}>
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
                  border: active ? '1px solid #ffffff' : '1px solid transparent',
                  backgroundColor: active ? '#26262c' : 'transparent',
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

        <div style={{ borderTop: '1px solid #2b2b32', margin: '16px 0' }} />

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
                  border: active ? '1px solid #ffffff' : '1px solid transparent',
                  backgroundColor: active ? '#26262c' : 'transparent',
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

      <div style={{ borderTop: '1px solid #2b2b32', paddingTop: '14px', marginTop: '24px' }}>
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
              backgroundColor: '#1e1e24',
              border: '1px solid #52525b',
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
              backgroundColor: '#1c1c21',
              border: '1px solid #52525b',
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
              backgroundColor: '#26262c',
              border: '1px solid #71717a',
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