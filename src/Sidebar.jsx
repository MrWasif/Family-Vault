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
        backgroundColor: '#ffffff',
        borderRight: '1px solid #d5dec8',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '22px 14px',
        boxSizing: 'border-box'
      }}
    >
      <div>
        <div style={{ padding: '0 8px 18px 8px', borderBottom: '1px solid #e3ead8', marginBottom: '16px' }}>
          <div style={{ fontSize: '18px', fontWeight: '800', color: '#4c6228', letterSpacing: '0.5px' }}>
            FAMILY VAULT
          </div>
          <div style={{ fontSize: '11.5px', color: '#617052', marginTop: '3px' }}>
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
                  border: active ? '1px solid #556b2f' : '1px solid transparent',
                  backgroundColor: active ? '#556b2f' : 'transparent',
                  color: active ? '#ffffff' : '#2d3822',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} color={active ? '#ffffff' : '#556b2f'} />
                <span style={{ color: active ? '#ffffff' : '#2d3822' }}>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid #e3ead8', margin: '16px 0' }} />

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
                  border: active ? '1px solid #556b2f' : '1px solid transparent',
                  backgroundColor: active ? '#556b2f' : 'transparent',
                  color: active ? '#ffffff' : '#2d3822',
                  fontSize: '13px',
                  fontWeight: active ? '700' : '600',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={16} color={active ? '#ffffff' : '#556b2f'} />
                <span style={{ color: active ? '#ffffff' : '#2d3822' }}>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div style={{ borderTop: '1px solid #e3ead8', paddingTop: '14px', marginTop: '24px' }}>
        <div style={{ fontSize: '12px', color: '#5c6b4d', textAlign: 'center', marginBottom: '10px' }}>
          Logged in as: <strong style={{ color: '#1c2414' }}>{shownUser}</strong>
        </div>

        {isAuthorized && (
          <button
            type="button"
            onClick={onLockVault}
            style={{
              width: '100%',
              marginBottom: '8px',
              backgroundColor: '#f3f6ed',
              border: '1px solid #556b2f',
              color: '#3f5122',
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
              backgroundColor: '#fef2f2',
              border: '1px solid #dc2626',
              color: '#b91c1c',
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
              backgroundColor: '#eef3e6',
              border: '1px solid #8fa372',
              color: '#3f5122',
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
            <ArrowLeft size={14} /> Back
          </button>
        </div>
      </div>
    </aside>
  );
}