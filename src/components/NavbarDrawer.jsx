import React, { useState } from 'react';
import {
  Menu,
  X,
  Home,
  Users,
  UserPlus,
  DoorOpen,
  Info,
  HeartHandshake,
  Settings
} from 'lucide-react';
import './NavbarDrawer.css';

export default function NavbarDrawer({
  activeTab = 'home',
  onSelectTab = () => {}
}) {
  const [isOpen, setIsOpen] = useState(false);

  const primaryItems = [
    { id: 'home', label: 'Home / Public Profiles', icon: Home },
    { id: 'family-reg', label: 'Family Registration', icon: Users },
    { id: 'member-reg', label: 'Member Registration', icon: UserPlus },
    { id: 'enter-family', label: 'Enter your family', icon: DoorOpen }
  ];

  const secondaryItems = [
    { id: 'about-shiru', label: 'About SHIRU', icon: Info },
    { id: 'family-concern', label: 'Family Concern', icon: HeartHandshake },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleSelect = (id) => {
    onSelectTab(id);
    setIsOpen(false);
  };

  return (
    <>
      {/* Top-Left Fixed Menu Trigger + SHIRU */}
      <div className="shiru-topbar-trigger">
        <button
          type="button"
          className="shiru-menu-btn"
          onClick={() => setIsOpen(true)}
          aria-label="Open SHIRU menu"
        >
          <Menu size={20} />
        </button>
        <span className="shiru-brand-title">SHIRU</span>
      </div>

      {/* Backdrop Overlay */}
      {isOpen && (
        <div
          className="shiru-drawer-backdrop"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Sidebar Drawer */}
      <aside
        className={`shiru-drawer ${isOpen ? 'open' : ''}`}
        aria-label="SHIRU Navigation Drawer"
      >
        <div className="shiru-drawer-header">
          <div>
            <h2>SHIRU</h2>
            <p>Keep your family in your heart</p>
          </div>
          <button
            type="button"
            className="shiru-close-btn"
            onClick={() => setIsOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <hr className="shiru-drawer-divider" />

        <nav className="shiru-drawer-nav">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`shiru-drawer-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <hr className="shiru-drawer-divider" />

        <nav className="shiru-drawer-nav">
          {secondaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`shiru-drawer-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}