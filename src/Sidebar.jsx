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
  backLabel = 'Back',
  backTitle = 'Go back'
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
        backgroundColor: '#0f172a',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 14px',
        boxSizing: 'border-box'
      }}
    >
      <div>
        <div style={{ padding: '0 8px 18px 8px', borderBottom: '1px solid #1e293b', marginBottom: '16px' }}>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#38bdf8', letterSpacing: '0.5px' }}>
            FAMILY VAULT
          </div>
          <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '3px' }}>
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
                  border: active ? '1px solid #38bdf8' : '1px solid transparent',
                  backgroundColor: active ? '#1e293b' : 'transparent',
                  color: active ? '#f8fafc' : '#94a3b8',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '500',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <Icon size={16} color={active ? '#38bdf8' : '#64748b'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid #1e293b', margin: '16px 0' }} />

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
                  border: active ? '1px solid #38bdf8' : '1px solid transparent',
                  backgroundColor: active ? '#1e293b' : 'transparent',
                  color: active ? '#f8fafc' : '#94a3b8',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '500',
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <Icon size={16} color={active ? '#38bdf8' : '#64748b'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid #1e293b', paddingTop: '14px', marginTop: '24px' }}>
        <div style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', marginBottom: '10px' }}>
          Logged in as: <strong style={{ color: '#e2e8f0' }}>{shownUser}</strong>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={onLockVault}
            style={{
              width: '100%',
              marginBottom: '8px',
              backgroundColor: '#1e293b',
              border: '1px solid #f59e0b',
              color: '#fbbf24',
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
            <Lock size={14} /> Lock Vault
          </button>
        )}

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onSignOut}
            style={{
              flex: 1,
              backgroundColor: '#450a0a',
              border: '1px solid #ef4444',
              color: '#fecaca',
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
            <LogOut size={14} /> Sign Out
          </button>

          <button
            type="button"
            title={backTitle}
            onClick={onBack}
            style={{
              flex: 1,
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              color: '#e2e8f0',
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
            <ArrowLeft size={14} /> {backLabel}
          </button>
        </div>
      </div>
    </aside>
  );
}