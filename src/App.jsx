import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { useTheme } from './context/ThemeContext';
import Footer from './Footer';
import LoginPage from './pages/LoginPage';
import HomeFeedPage from './pages/HomeFeedPage';
import FamilyRegistrationPage from './pages/FamilyRegistrationPage';
import MemberRegistrationPage from './pages/MemberRegistrationPage';
import EnterFamilyGatePage from './pages/EnterFamilyGatePage';
import FamilyVaultDashboardPage from './pages/FamilyVaultDashboardPage';
import MemberProfilePage from './pages/MemberProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import {
  Bell,
  X,
  Camera,
  Check,
  KeyRound,
  Crown,
  Menu,
  Home,
  Users,
  UserPlus,
  DoorOpen,
  Info,
  HeartHandshake,
  Settings,
  LogOut,
  ArrowLeft,
  Search,
  Clock,
  ArrowUpRight,
  MessageCircle,
  Send
} from 'lucide-react';

const SESSION_KEY = 'shiru_app_session_v3';
const SAVED_CREDENTIALS_PREFIX = 'shiru_saved_vault_credentials_v4';
const SAVED_PROFILES_PREFIX = 'shiru_saved_vault_profiles_v4';
const RECENT_SEARCHES_PREFIX = 'shiru_recent_searches_v1';
const FAMILY_CHAT_PREFIX = 'shiru_family_chat_v1';
const ENCRYPTED_PREFIX = 'SHIRU_ENC_V1:';
const PUBLIC_DIRECTORY_KEY = 'SHIRU_PUBLIC_DIRECTORY_KEY_2026';

const COLOUR_CHOICES = ['Black', 'White', 'Ash', 'Charcoal', 'Silver', 'Slate', 'Obsidian', 'Graphite'];
const FOOD_CHOICES = ['Kacchi Biryani', 'Hilsha Fish', 'Beef Tehari', 'Polao & Chicken', 'Burger', 'Pizza', 'Pitha', 'Ice Cream'];
const DRESS_CHOICES = ['Panjabi', 'Saree', 'Shirt & Pant', 'T-Shirt & Jeans', 'Salwar Kameez', 'Suit'];

function isValidStrongSecretKey(key) {
  if (!key || key.length !== 10) return false;
  const hasLetter = /[A-Za-z]/.test(key);
  const hasNumber = /[0-9]/.test(key);
  const hasSpecial = /[^A-Za-z0-9]/.test(key);
  return hasLetter && hasNumber && hasSpecial;
}

function getUserScopeKey(user) {
  const raw = user?.id || user?.username || 'guest';
  return String(raw).trim().toLowerCase().replace(/[^a-z0-9_]+/g, '_');
}

function loadSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadUserVaultCredentials(user) {
  if (!user) return { memberId: '', secretKey: '', familyTag: '', avatarUrl: '' };
  try {
    const key = `${SAVED_CREDENTIALS_PREFIX}_${getUserScopeKey(user)}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : { memberId: '', secretKey: '', familyTag: '', avatarUrl: '' };
  } catch {
    return { memberId: '', secretKey: '', familyTag: '', avatarUrl: '' };
  }
}

function loadUserVaultProfiles(user) {
  if (!user) return [];
  try {
    const key = `${SAVED_PROFILES_PREFIX}_${getUserScopeKey(user)}`;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadUserRecentSearches(user) {
  if (!user) return [];
  try {
    const key = `${RECENT_SEARCHES_PREFIX}_${getUserScopeKey(user)}`;
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadFamilyChatMessages(famTag) {
  const cleanTag = normalizeTag(famTag || 'default_family');
  try {
    const raw = localStorage.getItem(`${FAMILY_CHAT_PREFIX}_${cleanTag}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFamilyChatMessages(famTag, list) {
  const cleanTag = normalizeTag(famTag || 'default_family');
  try {
    localStorage.setItem(`${FAMILY_CHAT_PREFIX}_${cleanTag}`, JSON.stringify(list));
  } catch (e) {
    console.warn(e);
  }
}

function generateUniqueMemberId() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `SH-${randomPart}`;
}

function normalizeTag(value) {
  return (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function generateFamilyTag(name) {
  const clean = normalizeTag(name) || 'family';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${clean}_${rand}`;
}

function toggleChoiceValue(currentStr, choice) {
  const list = (currentStr || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (list.includes(choice)) {
    return list.filter((item) => item !== choice).join(', ');
  }
  return [...list, choice].join(', ');
}

function parseSpecialDatesList(member) {
  if (!member) return [{ date: '', description: '' }];
  if (Array.isArray(member.special_dates_list) && member.special_dates_list.length > 0) {
    return member.special_dates_list;
  }
  const rawDesc = member.special_date_description || '';
  if (rawDesc.startsWith(ENCRYPTED_PREFIX) || rawDesc.startsWith('FV_ENC_V1:')) {
    return [{ date: '', description: '' }];
  }
  if (rawDesc.startsWith('JSON_DATES:')) {
    try {
      const parsed = JSON.parse(rawDesc.replace('JSON_DATES:', ''));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.warn(e);
    }
  }
  if (member.special_date || member.special_date_description) {
    return [{ date: member.special_date || '', description: member.special_date_description || '' }];
  }
  return [{ date: '', description: '' }];
}

async function hashSecretKeyPBKDF2(secretKey, familySalt = 'family_vault_zk_salt_2026') {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const derivedBits = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: encoder.encode(familySalt),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );
  const hex = Array.from(new Uint8Array(derivedBits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `pbkdf2_sha256$${hex}`;
}

async function computeKeyUniquenessFingerprint(secretKey) {
  return hashSecretKeyPBKDF2(secretKey, 'global_uniqueness_pepper_v1');
}

async function deriveAesKeyFromSecret(secretKey, saltText) {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode(`fv_aes_salt_${saltText || 'default'}`),
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptMemberPayload(payloadObj, secretKey, familyTag) {
  const cleanKey = (secretKey || '').trim();
  if (!cleanKey) return null;
  const aesKey = await deriveAesKeyFromSecret(cleanKey, familyTag);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payloadObj));
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    aesKey,
    encoded
  );
  const ivHex = Array.from(iv)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const cipherBase64 = btoa(String.fromCharCode(...new Uint8Array(encryptedBuffer)));
  return `${ENCRYPTED_PREFIX}${ivHex}:${cipherBase64}`;
}

async function decryptMemberPayload(cipherText, secretKey, familyTag) {
  if (!cipherText || typeof cipherText !== 'string') return null;
  const activePrefix = cipherText.startsWith(ENCRYPTED_PREFIX)
    ? ENCRYPTED_PREFIX
    : cipherText.startsWith('FV_ENC_V1:')
      ? 'FV_ENC_V1:'
      : null;
  if (!activePrefix) return null;

  const cleanKey = (secretKey || '').trim();
  if (!cleanKey) return null;
  try {
    const rawBody = cipherText.slice(activePrefix.length);
    const [ivHex, cipherBase64] = rawBody.split(':');
    if (!ivHex || !cipherBase64) return null;
    const iv = new Uint8Array(ivHex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16)));
    const cipherBytes = Uint8Array.from(atob(cipherBase64), (c) => c.charCodeAt(0));
    const aesKey = await deriveAesKeyFromSecret(cleanKey, familyTag);
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      cipherBytes
    );
    return JSON.parse(new TextDecoder().decode(decryptedBuffer));
  } catch {
    return null;
  }
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function isFamilyRegistryRow(row) {
  return (row?.relation || '').startsWith('FAMILY_REGISTRY::');
}

function parseFamilyRegistryRow(row) {
  const tag = normalizeTag((row?.relation || '').split('::')[1] || '');
  const rawCode = row.member_code || '';
  const [vaultHash, uniquenessHash] = rawCode.includes('||') ? rawCode.split('||') : [rawCode, ''];
  return {
    id: row.id,
    tag,
    name: row.full_name || 'Our Beloved Family',
    secretHash: vaultHash,
    uniquenessHash,
    creatorUserId: row.father_name || '',
    avatarUrl: row.avatar_url || ''
  };
}

export default function App() {
  const { currentHue, currentAlpha } = useTheme();
  const initialSession = loadSavedSession();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [topSearchOpen, setTopSearchOpen] = useState(false);
  const [topSearchText, setTopSearchText] = useState('');
  const [recentSearches, setRecentSearches] = useState([]);
  const topSearchInputRef = useRef(null);
  const chatEndRef = useRef(null);
  const chatInputRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(initialSession.currentUser || null);
  const [activeSection, setActiveSection] = useState(initialSession.activeSection || 'home');
  const [allRows, setAllRows] = useState([]);
  const [decryptedMap, setDecryptedMap] = useState({});
  const [memories, setMemories] = useState([]);

  const [isAuthorized, setIsAuthorized] = useState(Boolean(initialSession.isAuthorized));
  const [loggedInMemberId, setLoggedInMemberId] = useState(initialSession.loggedInMemberId || null);
  const [isFamilyCreator, setIsFamilyCreator] = useState(Boolean(initialSession.isFamilyCreator));
  const [vaultError, setVaultError] = useState('');
  const [familyName, setFamilyName] = useState(initialSession.familyName || 'Our Beloved Family');
  const [familyAvatarUrl, setFamilyAvatarUrl] = useState(initialSession.familyAvatarUrl || '');
  const [activeFamilyTag, setActiveFamilyTag] = useState(initialSession.activeFamilyTag || '');

  const [savedVaultProfiles, setSavedVaultProfiles] = useState([]);

  // Family Chat Messenger State
  const [familyChatOpen, setFamilyChatOpen] = useState(false);
  const [chatMessageInput, setChatMessageInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);

  const [famRegName, setFamRegName] = useState('');
  const [famRegSecretKey, setFamRegSecretKey] = useState('');
  const [famRegSuccess, setFamRegSuccess] = useState('');
  const [famRegError, setFamRegError] = useState('');
  const [famAvatarFile, setFamAvatarFile] = useState(null);

  const [regForm, setRegForm] = useState({
    family_tag: '',
    family_secret_key: '',
    username: '',
    full_name: '',
    father_name: '',
    mother_name: '',
    birth_date: ''
  });
  const [regAvatarFile, setRegAvatarFile] = useState(null);
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState('');
  const [congratsData, setCongratsData] = useState(null);
  const [copied, setCopied] = useState(false);

  const [secretKeyInput, setSecretKeyInput] = useState(initialSession.secretKeyInput || '');
  const [memberIdInput, setMemberIdInput] = useState(initialSession.memberIdInput || '');

  const [selectedMemberId, setSelectedMemberId] = useState(initialSession.selectedMemberId || null);
  const [selectedMemberFallback, setSelectedMemberFallback] = useState(initialSession.selectedMemberFallback || null);
  const [grandparentRolePreset, setGrandparentRolePreset] = useState('Grandfather');
  const [viewMode, setViewMode] = useState(initialSession.viewMode || 'list');
  const [editReturnView, setEditReturnView] = useState('details');

  const [followedIds, setFollowedIds] = useState([]);
  const [lovedIds, setLovedIds] = useState([]);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newSecretKey, setNewSecretKey] = useState('');
  const [keySavedMsg, setKeySavedMsg] = useState(false);

  const [showPicturesPanel, setShowPicturesPanel] = useState(true);
  const [specialDatesList, setSpecialDatesList] = useState([{ date: '', description: '' }]);
  const [memberForm, setMemberForm] = useState({
    full_name: '',
    relation: 'Family Member',
    gender: 'Male',
    father_name: '',
    mother_name: '',
    birth_date: '',
    favourite_colour: '',
    favourite_food: '',
    favourite_dress: '',
    is_public: false,
    avatar_url: ''
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [savingMember, setSavingMember] = useState(false);
  const [editSavedNotice, setEditSavedNotice] = useState('');

  const [showAddMemory, setShowAddMemory] = useState(false);
  const [memoryForm, setMemoryForm] = useState({ title: '', description: '', event_date: '', uploaded_by: '' });
  const [mediaFile, setMediaFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (topSearchOpen && topSearchInputRef.current) {
      topSearchInputRef.current.focus();
    }
  }, [topSearchOpen]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') {
        if (familyChatOpen) setFamilyChatOpen(false);
        else if (topSearchOpen) setTopSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [topSearchOpen, familyChatOpen]);

  useEffect(() => {
    if (familyChatOpen) {
      setChatMessages(loadFamilyChatMessages(activeFamilyTag));
      setTimeout(() => {
        chatInputRef.current?.focus();
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  }, [familyChatOpen, activeFamilyTag]);

  useEffect(() => {
    if (familyChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, familyChatOpen]);

  const getMemberFamilyTag = (member) => {
    const rel = member?.relation || '';
    if (rel.includes('::')) return normalizeTag(rel.split('::')[1] || '');
    return '';
  };

  const getCleanRelation = (member) => {
    const rel = member?.relation || '';
    return rel.split('::')[0] || 'Family Member';
  };

  const isGrandparentRole = (rel) => {
    const base = (rel || '').split('::')[0].toLowerCase();
    return ['grandfather', 'grandmother'].includes(base);
  };

  const decodeRowsWithSecret = async (rowsList, activeKey) => {
    const nextMap = {};
    for (const row of rowsList || []) {
      if (isFamilyRegistryRow(row)) continue;
      const cipherBlob =
        row.encrypted_profile ||
        (typeof row.special_date_description === 'string' &&
        (row.special_date_description.startsWith(ENCRYPTED_PREFIX) ||
          row.special_date_description.startsWith('FV_ENC_V1:'))
          ? row.special_date_description
          : null);

      if (cipherBlob) {
        const famTag = getMemberFamilyTag(row);
        let decrypted = null;

        if (activeKey) {
          decrypted = await decryptMemberPayload(cipherBlob, activeKey, famTag);
        }
        if (!decrypted && row.is_public) {
          decrypted = await decryptMemberPayload(cipherBlob, PUBLIC_DIRECTORY_KEY, famTag);
        }
        if (decrypted) {
          nextMap[row.id] = decrypted;
        }
      }
    }
    setDecryptedMap(nextMap);
  };

  const applyDecryptedView = (row) => {
    if (!row || isFamilyRegistryRow(row)) return row;
    const encData = decryptedMap[row.id];
    const hasEncryptedBlob =
      Boolean(row.encrypted_profile) ||
      (typeof row.special_date_description === 'string' &&
        (row.special_date_description.startsWith(ENCRYPTED_PREFIX) ||
          row.special_date_description.startsWith('FV_ENC_V1:')));

    if (encData) {
      return {
        ...row,
        full_name: encData.full_name ?? row.full_name,
        father_name: encData.father_name ?? '',
        mother_name: encData.mother_name ?? '',
        birth_date: encData.birth_date ?? '',
        favourite_colour: encData.favourite_colour ?? '',
        favourite_food: encData.favourite_food ?? '',
        favourite_dress: encData.favourite_dress ?? '',
        creator_user_id: encData.creator_user_id ?? '',
        special_date: encData.special_dates?.[0]?.date ?? '',
        special_date_description: encData.special_dates?.length
          ? `JSON_DATES:${JSON.stringify(encData.special_dates)}`
          : '',
        special_dates_list: encData.special_dates || [{ date: '', description: '' }]
      };
    }

    if (hasEncryptedBlob) {
      return {
        ...row,
        full_name: 'Encrypted Member',
        father_name: 'Encrypted',
        mother_name: 'Encrypted',
        birth_date: '',
        favourite_colour: 'Encrypted',
        favourite_food: 'Encrypted',
        favourite_dress: 'Encrypted',
        special_date_description: ''
      };
    }

    return row;
  };

  const registeredFamilies = allRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);
  const members = allRows.filter((r) => !isFamilyRegistryRow(r)).map(applyDecryptedView);

  const hydrateForUser = (userObj, keepSessionState = false) => {
    if (!userObj) {
      setSavedVaultProfiles([]);
      setRecentSearches([]);
      setMemberIdInput('');
      setSecretKeyInput('');
      setActiveFamilyTag('');
      setFamilyAvatarUrl('');
      setFamilyName('Our Beloved Family');
      setIsAuthorized(false);
      setLoggedInMemberId(null);
      setIsFamilyCreator(false);
      setFamilyChatOpen(false);
      setDecryptedMap({});
      return;
    }

    const userProfiles = loadUserVaultProfiles(userObj);
    const userCreds = loadUserVaultCredentials(userObj);
    setSavedVaultProfiles(userProfiles);
    setRecentSearches(loadUserRecentSearches(userObj));

    if (!keepSessionState) {
      setMemberIdInput('');
      setSecretKeyInput('');
      setActiveFamilyTag(userCreds.familyTag || '');
      setFamilyName('Our Beloved Family');
      setFamilyAvatarUrl(userCreds.avatarUrl || '');
      setIsAuthorized(false);
      setLoggedInMemberId(null);
      setIsFamilyCreator(false);
      setFamilyChatOpen(false);
      setSelectedMemberId(null);
      setSelectedMemberFallback(null);
      setCongratsData(null);
      setViewMode('list');
      setActiveSection('home');
    } else if (!initialSession.isAuthorized) {
      setMemberIdInput('');
      setSecretKeyInput('');
    } else {
      setMemberIdInput(initialSession.memberIdInput || userCreds.memberId || '');
      setSecretKeyInput(initialSession.secretKeyInput || userCreds.secretKey || '');
    }
  };

  useEffect(() => {
    try {
      if (!currentUser) {
        localStorage.removeItem(SESSION_KEY);
      } else {
        localStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            currentUser,
            activeSection,
            isAuthorized,
            loggedInMemberId,
            isFamilyCreator,
            familyName,
            familyAvatarUrl,
            activeFamilyTag,
            selectedMemberId,
            selectedMemberFallback,
            viewMode,
            memberIdInput,
            secretKeyInput
          })
        );
      }
    } catch (e) {
      console.warn(e);
    }
  }, [
    currentUser,
    activeSection,
    isAuthorized,
    loggedInMemberId,
    isFamilyCreator,
    familyName,
    familyAvatarUrl,
    activeFamilyTag,
    selectedMemberId,
    selectedMemberFallback,
    viewMode,
    memberIdInput,
    secretKeyInput
  ]);

  useEffect(() => {
    if (currentUser) {
      const sameAsInitialUser =
        initialSession.currentUser &&
        getUserScopeKey(initialSession.currentUser) === getUserScopeKey(currentUser);
      hydrateForUser(currentUser, Boolean(sameAsInitialUser));
      fetchData(Boolean(sameAsInitialUser) ? initialSession.secretKeyInput || null : null);
    }
  }, [currentUser?.id, currentUser?.username]);

  useEffect(() => {
    if (allRows.length > 0) {
      decodeRowsWithSecret(allRows, secretKeyInput);
    }
  }, [allRows, secretKeyInput]);

  useEffect(() => {
    if (viewMode === 'edit_profile' && selectedMemberId && members.length > 0 && !memberForm.full_name) {
      const fresh = members.find((m) => m.id === selectedMemberId);
      if (fresh) {
        setSpecialDatesList(parseSpecialDatesList(fresh));
        setMemberForm({
          full_name: fresh.full_name || '',
          relation: fresh.relation || `Family Member::${activeFamilyTag}`,
          gender: fresh.gender || 'Male',
          father_name: fresh.father_name || '',
          mother_name: fresh.mother_name || '',
          birth_date: fresh.birth_date || '',
          favourite_colour: fresh.favourite_colour || '',
          favourite_food: fresh.favourite_food || '',
          favourite_dress: fresh.favourite_dress || '',
          is_public: Boolean(fresh.is_public),
          avatar_url: fresh.avatar_url || ''
        });
      }
    }
  }, [viewMode, selectedMemberId, members]);

  const persistVaultCredentials = (memberIdVal, secretKeyVal, labelName = '', famTagVal = '', avatarUrlVal = '') => {
    if (!currentUser) return;
    const scopeKey = getUserScopeKey(currentUser);
    const cleanId = (memberIdVal || '').trim().toUpperCase();
    const cleanKey = (secretKeyVal || '').trim();
    try {
      localStorage.setItem(
        `${SAVED_CREDENTIALS_PREFIX}_${scopeKey}`,
        JSON.stringify({ memberId: cleanId, secretKey: cleanKey, familyTag: famTagVal, avatarUrl: avatarUrlVal })
      );

      if (cleanId && cleanKey) {
        const existing = loadUserVaultProfiles(currentUser);
        const prevMatch = existing.find((item) => item.memberId === cleanId);
        const resolvedAvatar = avatarUrlVal || prevMatch?.avatarUrl || '';
        const filtered = existing.filter((item) => item.memberId !== cleanId);
        const nextProfiles = [
          {
            memberId: cleanId,
            secretKey: cleanKey,
            label: labelName || cleanId,
            familyTag: famTagVal,
            avatarUrl: resolvedAvatar
          },
          ...filtered
        ].slice(0, 12);
        setSavedVaultProfiles(nextProfiles);
        localStorage.setItem(`${SAVED_PROFILES_PREFIX}_${scopeKey}`, JSON.stringify(nextProfiles));
      }
    } catch (e) {
      console.warn(e);
    }
  };

  const fetchData = async (overrideKey = null) => {
    try {
      const { data: rowsData } = await supabase
        .from('family_members')
        .select('*')
        .order('created_at', { ascending: false });
      if (rowsData) {
        setAllRows(rowsData);
        await decodeRowsWithSecret(rowsData, overrideKey !== null ? overrideKey : secretKeyInput);
      }

      const { data: memoriesData } = await supabase
        .from('family_memories')
        .select('*')
        .order('created_at', { ascending: false });
      if (memoriesData) setMemories(memoriesData);
      return rowsData || [];
    } catch (err) {
      console.warn(err);
      return [];
    }
  };

  const insertEncryptedMemberRow = async (plainFields, baseMeta, keyToUse, famTag) => {
    const effectiveKey = baseMeta?.is_public ? PUBLIC_DIRECTORY_KEY : keyToUse;
    const cipherText = await encryptMemberPayload(plainFields, effectiveKey, famTag);
    const safeRow = {
      ...baseMeta,
      full_name: cipherText ? 'Encrypted Member' : plainFields.full_name,
      father_name: cipherText ? null : plainFields.father_name || '',
      mother_name: cipherText ? null : plainFields.mother_name || '',
      birth_date: cipherText ? null : plainFields.birth_date || null,
      favourite_colour: cipherText ? null : plainFields.favourite_colour || null,
      favourite_food: cipherText ? null : plainFields.favourite_food || null,
      favourite_dress: cipherText ? null : plainFields.favourite_dress || null,
      special_date: cipherText ? null : plainFields.special_dates?.[0]?.date || null,
      special_date_description: cipherText || null,
      encrypted_profile: cipherText || null
    };

    const { data, error } = await supabase.from('family_members').insert([safeRow]).select();
    if (error && error.message?.toLowerCase().includes('encrypted_profile')) {
      const { encrypted_profile, ...fallbackRow } = safeRow;
      return supabase.from('family_members').insert([fallbackRow]).select();
    }
    return { data, error };
  };

  const updateEncryptedMemberRow = async (rowId, plainFields, baseMeta, keyToUse, famTag) => {
    const effectiveKey = baseMeta?.is_public ? PUBLIC_DIRECTORY_KEY : keyToUse;
    const cipherText = await encryptMemberPayload(plainFields, effectiveKey, famTag);
    const safePayload = {
      ...baseMeta,
      full_name: cipherText ? 'Encrypted Member' : plainFields.full_name,
      father_name: cipherText ? null : plainFields.father_name || '',
      mother_name: cipherText ? null : plainFields.mother_name || '',
      birth_date: cipherText ? null : plainFields.birth_date || null,
      favourite_colour: cipherText ? null : plainFields.favourite_colour || null,
      favourite_food: cipherText ? null : plainFields.favourite_food || null,
      favourite_dress: cipherText ? null : plainFields.favourite_dress || null,
      special_date: cipherText ? null : plainFields.special_dates?.[0]?.date || null,
      special_date_description: cipherText || null,
      encrypted_profile: cipherText || null
    };

    const { data, error } = await supabase
      .from('family_members')
      .update(safePayload)
      .eq('id', rowId)
      .select();

    if (error && error.message?.toLowerCase().includes('encrypted_profile')) {
      const { encrypted_profile, ...fallbackPayload } = safePayload;
      return supabase.from('family_members').update(fallbackPayload).eq('id', rowId).select();
    }
    return { data, error };
  };

  if (!currentUser) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          localStorage.removeItem(SESSION_KEY);
          setCurrentUser(user);
        }}
      />
    );
  }

  const activeFamilyMembers = isAuthorized && activeFamilyTag
    ? members
        .filter((m) => getMemberFamilyTag(m) === activeFamilyTag)
        .map((m) => ({ ...m, relation: getCleanRelation(m) }))
    : [];

  const activeFamilyMemories = isAuthorized && activeFamilyTag
    ? memories.filter((item) => {
        const up = item.uploaded_by || '';
        if (up.includes('::')) {
          const mTag = normalizeTag(up.split('::')[1] || '');
          return mTag === activeFamilyTag;
        }
        return false;
      })
    : [];

  const publicDirectoryMembers = members
    .filter((m) => Boolean(m.is_public))
    .map((m) => ({ ...m, relation: getCleanRelation(m) }));

  const selectedMember = selectedMemberId
    ? (isAuthorized
        ? activeFamilyMembers.find((m) => m.id === selectedMemberId)
        : publicDirectoryMembers.find((m) => m.id === selectedMemberId)) ||
      (selectedMemberFallback
        ? applyDecryptedView({
            ...selectedMemberFallback,
            relation: getCleanRelation(selectedMemberFallback)
          })
        : null)
    : null;

  const canEditMember = (member) => {
    if (!isAuthorized || !member) return false;
    if (isGrandparentRole(member.relation)) return isFamilyCreator;
    return member.id === loggedInMemberId;
  };

  const handleOpenFamilyChat = () => {
    if (!isAuthorized) return;
    setChatMessages(loadFamilyChatMessages(activeFamilyTag));
    setFamilyChatOpen(true);
  };

  const handleSendChatMessage = (e) => {
    e.preventDefault();
    const text = chatMessageInput.trim();
    if (!text || !isAuthorized) return;

    const senderRec = activeFamilyMembers.find((m) => m.id === loggedInMemberId);
    const senderName =
      senderRec?.full_name ||
      currentUser?.full_name ||
      currentUser?.name ||
      currentUser?.username ||
      'Family Member';

    const newMsg = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      senderId: loggedInMemberId || currentUser?.id || currentUser?.username,
      senderName,
      senderAvatar: senderRec?.avatar_url || currentUser?.avatar_url || '',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const nextList = [...chatMessages, newMsg];
    setChatMessages(nextList);
    saveFamilyChatMessages(activeFamilyTag, nextList);
    setChatMessageInput('');
  };

  const handleGlobalBack = async () => {
    if (familyChatOpen) {
      setFamilyChatOpen(false);
      return;
    }
    if (viewMode === 'edit_profile') {
      setEditSavedNotice('');
      await fetchData();
      setViewMode(editReturnView === 'details' ? 'details' : 'list');
      return;
    }
    if (viewMode === 'details' || viewMode === 'add_grandparent') {
      setSelectedMemberId(null);
      setSelectedMemberFallback(null);
      setViewMode('list');
      return;
    }
    if (activeSection === 'enter_family' && isAuthorized) {
      setIsAuthorized(false);
      setLoggedInMemberId(null);
      setIsFamilyCreator(false);
      setActiveFamilyTag('');
      setSecretKeyInput('');
      setSelectedMemberId(null);
      setSelectedMemberFallback(null);
      setViewMode('list');
      return;
    }
    if (activeSection !== 'home') {
      setSelectedMemberId(null);
      setSelectedMemberFallback(null);
      setViewMode('list');
      setActiveSection('home');
    }
  };

  const handleSignOutAction = () => {
    setDrawerOpen(false);
    setTopSearchOpen(false);
    setFamilyChatOpen(false);
    setCurrentUser(null);
    setIsAuthorized(false);
    setLoggedInMemberId(null);
    setIsFamilyCreator(false);
    setActiveFamilyTag('');
    setSecretKeyInput('');
    setMemberIdInput('');
    setSelectedMemberId(null);
    setSelectedMemberFallback(null);
    setViewMode('list');
    setDecryptedMap({});
    localStorage.removeItem(SESSION_KEY);
  };

  const handleSelectNavSection = (sec) => {
    setDrawerOpen(false);
    setFamilyChatOpen(false);
    setActiveSection(sec);
    setSelectedMemberId(null);
    setSelectedMemberFallback(null);
    setViewMode('list');
    setFamRegSuccess('');
    setFamRegError('');
    setRegError('');
    setVaultError('');
    if (sec === 'enter_family' && !isAuthorized) {
      setMemberIdInput('');
      setSecretKeyInput('');
    }
    fetchData();
  };

  const handleFamilyRegistrationSubmit = async (e) => {
    e.preventDefault();
    setFamRegError('');
    setFamRegSuccess('');

    const cleanName = famRegName.trim();
    const cleanKey = famRegSecretKey.trim();

    if (!famAvatarFile) {
      return setFamRegError('Please upload a Profile Picture.');
    }
    if (!cleanName) {
      return setFamRegError('Please enter a Family Name.');
    }
    if (!isValidStrongSecretKey(cleanKey)) {
      return setFamRegError(
        'Family Secret Key must be exactly 10 characters and include at least one letter, one number, and one special character.'
      );
    }

    const latestRows = await fetchData(cleanKey);
    const latestFamilies = latestRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);
    const creatorIdentifier = String(currentUser.id || currentUser.username);

    const userAlreadyCreatedFamily = latestFamilies.find((f) => f.creatorUserId === creatorIdentifier);
    if (userAlreadyCreatedFamily) {
      return setFamRegError(
        `You have already created "${userAlreadyCreatedFamily.name}". Only one family can be created per creator account.`
      );
    }

    const duplicateName = latestFamilies.some((f) => normalizeTag(f.name) === normalizeTag(cleanName));
    if (duplicateName) {
      return setFamRegError('This family has already been created by its creator. Members must join via Member Registration.');
    }

    const newTag = generateFamilyTag(cleanName);
    const vaultSecretHash = await hashSecretKeyPBKDF2(cleanKey, newTag);
    const uniquenessHash = await computeKeyUniquenessFingerprint(cleanKey);

    const duplicateKey = latestFamilies.some(
      (f) => f.uniquenessHash === uniquenessHash || f.secretHash === vaultSecretHash
    );
    if (duplicateKey) {
      return setFamRegError('Please choose a unique secret key.');
    }

    let uploadedAvatarUrl = '';
    try {
      const fileExt = famAvatarFile.name.split('.').pop();
      const fileName = `family-${newTag}-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage
        .from('kinvault-media')
        .upload(fileName, famAvatarFile, { cacheControl: '0', upsert: true });
      if (!uploadErr) {
        const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
        uploadedAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
      } else {
        uploadedAvatarUrl = await fileToDataUrl(famAvatarFile);
      }
    } catch {
      uploadedAvatarUrl = await fileToDataUrl(famAvatarFile);
    }

    const { error: regInsertErr } = await supabase.from('family_members').insert([
      {
        full_name: cleanName,
        relation: `FAMILY_REGISTRY::${newTag}`,
        gender: 'Family',
        father_name: creatorIdentifier,
        mother_name: cleanName,
        member_code: `${vaultSecretHash}||${uniquenessHash}`,
        is_public: false,
        avatar_url: uploadedAvatarUrl
      }
    ]);

    if (regInsertErr) {
      return setFamRegError('Family registration failed: ' + regInsertErr.message);
    }

    await fetchData(cleanKey);

    setFamilyName(cleanName);
    setFamilyAvatarUrl(uploadedAvatarUrl);
    setActiveFamilyTag(newTag);
    setIsFamilyCreator(true);
    setRegForm((prev) => ({ ...prev, family_tag: newTag, family_secret_key: '' }));
    setFamRegName('');
    setFamRegSecretKey('');
    setFamAvatarFile(null);

    const formattedFamilyTitle = /family$/i.test(cleanName) ? cleanName : `${cleanName} Family`;
    setFamRegSuccess(`You are the admin of "${formattedFamilyTitle}".`);
  };

  const handleMemberRegistrationSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegistering(true);

    const enteredKey = (regForm.family_secret_key || '').trim();
    const latestRows = await fetchData(enteredKey || null);
    const latestFamilies = latestRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);

    if (!enteredKey) {
      setRegistering(false);
      return setRegError('Please enter the Family Secret Key shared by your family creator.');
    }

    let matchedFamilyObj = null;
    for (const fam of latestFamilies) {
      const candidateHash = await hashSecretKeyPBKDF2(enteredKey, fam.tag);
      if (candidateHash === fam.secretHash) {
        matchedFamilyObj = fam;
        break;
      }
    }

    if (!matchedFamilyObj) {
      setRegistering(false);
      return setRegError('Invalid Family Secret Key! No matching family found.');
    }

    const chosenTag = matchedFamilyObj.tag;

    let finalAvatarUrl = '';
    if (regAvatarFile) {
      const fileExt = regAvatarFile.name.split('.').pop();
      const fileName = `avatar-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, regAvatarFile);
      if (uploadErr) {
        setRegistering(false);
        return setRegError('Photo upload failed: ' + uploadErr.message);
      }
      const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
      finalAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
    }

    const generatedCode = generateUniqueMemberId();
    const cleanUsername = (regForm.username || currentUser.username || '').trim().replace(/^@/, '');
    const cleanName = regForm.full_name.trim();
    const creatorTagId = String(currentUser.id || currentUser.username);

    const plainFields = {
      full_name: cleanName,
      father_name: regForm.father_name.trim(),
      mother_name: regForm.mother_name.trim(),
      birth_date: regForm.birth_date || '',
      favourite_colour: '',
      favourite_food: '',
      favourite_dress: '',
      special_dates: [],
      creator_user_id: creatorTagId
    };

    const baseMeta = {
      relation: `Family Member::${chosenTag}`,
      gender: 'Male',
      member_code: generatedCode,
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await insertEncryptedMemberRow(plainFields, baseMeta, enteredKey, chosenTag);
    setRegistering(false);
    if (error) return setRegError('Registration failed: ' + error.message);

    setActiveFamilyTag(chosenTag);
    await fetchData(enteredKey);
    setCongratsData({
      name: cleanName,
      username: cleanUsername,
      memberCode: generatedCode,
      familyTag: chosenTag,
      familyName: matchedFamilyObj.name,
      secretKey: enteredKey
    });
    setRegForm({ family_tag: chosenTag, family_secret_key: '', username: '', full_name: '', father_name: '', mother_name: '', birth_date: '' });
    setRegAvatarFile(null);
    setCopied(false);
  };

  const handleEnterFamilySubmit = async (e) => {
    e.preventDefault();
    setVaultError('');

    const cleanedCode = memberIdInput.trim().toUpperCase();
    const cleanedKey = secretKeyInput.trim();

    if (!cleanedCode || !cleanedKey) {
      return setVaultError('Please enter both your Family Secret Key and Member ID.');
    }

    const latestRows = await fetchData(cleanedKey);
    const latestFamilies = latestRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);
    const latestMembers = latestRows.filter((r) => !isFamilyRegistryRow(r));

    const matchedMember = latestMembers.find((m) => (m.member_code || '').trim().toUpperCase() === cleanedCode);
    if (!matchedMember) {
      return setVaultError('Member ID not found! Please sign in and register under your family first.');
    }

    const memberFamTag = getMemberFamilyTag(matchedMember);
    const matchedFamObj = latestFamilies.find((f) => f.tag === memberFamTag);

    if (!matchedFamObj) {
      return setVaultError('Registered family record not found for this Member ID.');
    }

    const enteredHash = await hashSecretKeyPBKDF2(cleanedKey, matchedFamObj.tag);
    if (enteredHash !== matchedFamObj.secretHash) {
      return setVaultError('Invalid Family Secret Key! Access is strictly restricted to members of that family.');
    }

    const activeAccountId = String(currentUser.id || currentUser.username);
    const creatorCheck = matchedFamObj.creatorUserId === activeAccountId;

    const decodedMember =
      (await decryptMemberPayload(
        matchedMember.encrypted_profile || matchedMember.special_date_description,
        cleanedKey,
        memberFamTag
      )) || {};

    const existingCreds = loadUserVaultCredentials(currentUser);
    const alreadySavedSame =
      existingCreds.memberId === cleanedCode && existingCreds.secretKey === cleanedKey;

    if (!alreadySavedSame) {
      const allowSave = window.confirm(
        'Do you give permission to save your Member ID and Family Secret Key on this device so you can fill them later with your permission?'
      );
      if (allowSave) {
        persistVaultCredentials(
          cleanedCode,
          cleanedKey,
          decodedMember.full_name || matchedMember.full_name,
          memberFamTag,
          matchedFamObj.avatarUrl || ''
        );
      }
    }

    setActiveFamilyTag(memberFamTag);
    setFamilyName(matchedFamObj.name);
    setFamilyAvatarUrl(matchedFamObj.avatarUrl || '');
    setIsFamilyCreator(creatorCheck);
    setLoggedInMemberId(matchedMember.id);
    setIsAuthorized(true);
    setVaultError('');
    setActiveSection('enter_family');
    setViewMode('list');
  };

  const handleUpdateFamilyName = async (newName) => {
    if (!isFamilyCreator || !activeFamilyTag) return;
    setFamilyName(newName);
    const regRow = allRows.find((r) => isFamilyRegistryRow(r) && normalizeTag(r.relation.split('::')[1]) === activeFamilyTag);
    if (regRow) {
      await supabase.from('family_members').update({ full_name: newName, mother_name: newName }).eq('id', regRow.id);
      await fetchData();
    }
  };

  const handleUpdateFamilyProfile = async ({ name, avatarFile: newFamPhoto, previewUrl }) => {
    if (!isFamilyCreator || !activeFamilyTag) return;
    const cleanedName = (name || '').trim();
    if (!cleanedName) return;

    let nextAvatar = previewUrl || familyAvatarUrl || '';
    if (newFamPhoto) {
      try {
        const fileExt = newFamPhoto.name.split('.').pop();
        const fileName = `family-${activeFamilyTag}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage
          .from('kinvault-media')
          .upload(fileName, newFamPhoto, { cacheControl: '0', upsert: true });
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
          nextAvatar = `${urlData.publicUrl}?t=${Date.now()}`;
        } else {
          nextAvatar = await fileToDataUrl(newFamPhoto);
        }
      } catch {
        nextAvatar = await fileToDataUrl(newFamPhoto);
      }
    }

    setFamilyName(cleanedName);
    setFamilyAvatarUrl(nextAvatar);

    const regRow = allRows.find((r) => isFamilyRegistryRow(r) && normalizeTag(r.relation.split('::')[1]) === activeFamilyTag);
    if (regRow) {
      await supabase
        .from('family_members')
        .update({ full_name: cleanedName, mother_name: cleanedName, avatar_url: nextAvatar })
        .eq('id', regRow.id);
      await fetchData();
    }

    persistVaultCredentials(memberIdInput, secretKeyInput, cleanedName, activeFamilyTag, nextAvatar);
  };

  const handleUpdateSecretKey = async (e) => {
    e.preventDefault();
    if (!isFamilyCreator || !activeFamilyTag) return;
    const cleanNewKey = newSecretKey.trim();
    if (!isValidStrongSecretKey(cleanNewKey)) {
      return alert('Secret key must be 10 characters and include at least 1 letter, 1 number, and 1 special character.');
    }

    const newVaultHash = await hashSecretKeyPBKDF2(cleanNewKey, activeFamilyTag);
    const newUniquenessHash = await computeKeyUniquenessFingerprint(cleanNewKey);

    const duplicateKey = registeredFamilies.some(
      (f) => f.tag !== activeFamilyTag && (f.uniquenessHash === newUniquenessHash || f.secretHash === newVaultHash)
    );
    if (duplicateKey) {
      return alert('Please choose a unique secret key.');
    }

    const regRow = allRows.find((r) => isFamilyRegistryRow(r) && normalizeTag(r.relation.split('::')[1]) === activeFamilyTag);
    if (regRow) {
      await supabase
        .from('family_members')
        .update({ member_code: `${newVaultHash}||${newUniquenessHash}` })
        .eq('id', regRow.id);
    }

    const famRawMembers = allRows.filter((r) => !isFamilyRegistryRow(r) && getMemberFamilyTag(r) === activeFamilyTag);
    for (const rawM of famRawMembers) {
      const existingPlain = decryptedMap[rawM.id];
      if (existingPlain) {
        const meta = {
          relation: rawM.relation,
          gender: rawM.gender,
          member_code: rawM.member_code,
          is_public: rawM.is_public,
          avatar_url: rawM.avatar_url
        };
        await updateEncryptedMemberRow(rawM.id, existingPlain, meta, cleanNewKey, activeFamilyTag);
      }
    }

    setSecretKeyInput(cleanNewKey);
    await fetchData(cleanNewKey);
    persistVaultCredentials(memberIdInput, cleanNewKey, familyName, activeFamilyTag, familyAvatarUrl);
    setNewSecretKey('');
    setKeySavedMsg(true);
    setTimeout(() => setKeySavedMsg(false), 2500);
  };

  const handleFollowToggle = async (member) => {
    const already = followedIds.includes(member.id);
    const nextCount = Math.max(0, (member.followers_count || 0) + (already ? -1 : 1));
    setFollowedIds(already ? followedIds.filter((id) => id !== member.id) : [...followedIds, member.id]);
    setAllRows(allRows.map((m) => (m.id === member.id ? { ...m, followers_count: nextCount } : m)));
    await supabase.from('family_members').update({ followers_count: nextCount }).eq('id', member.id);
  };

  const handleLoveToggle = async (member) => {
    const already = lovedIds.includes(member.id);
    const nextCount = Math.max(0, (member.loves_count || 0) + (already ? -1 : 1));
    setLovedIds(already ? lovedIds.filter((id) => id !== member.id) : [...lovedIds, member.id]);
    setAllRows(allRows.map((m) => (m.id === member.id ? { ...m, loves_count: nextCount } : m)));
    await supabase.from('family_members').update({ loves_count: nextCount }).eq('id', member.id);
  };

  const handleOpenMemberProfile = async (member) => {
    const rawRow = members.find((m) => m.id === member.id) || member;
    const isSameFamily = isAuthorized && getMemberFamilyTag(rawRow) === activeFamilyTag;
    if (!isSameFamily && !rawRow.is_public) return;

    const nextViews = (rawRow.views_count || 0) + 1;
    const updatedObj = { ...rawRow, views_count: nextViews };
    setSelectedMemberId(rawRow.id);
    setSelectedMemberFallback(updatedObj);
    setShowPicturesPanel(true);
    setViewMode('details');
    setAllRows(allRows.map((m) => (m.id === rawRow.id ? { ...m, views_count: nextViews } : m)));
    await supabase.from('family_members').update({ views_count: nextViews }).eq('id', rawRow.id);
  };

  const openAddGrandparentPage = (roleTitle) => {
    if (!isFamilyCreator || !isAuthorized) return;
    setGrandparentRolePreset(roleTitle);
    setSpecialDatesList([{ date: '', description: '' }]);
    setMemberForm({
      full_name: '',
      relation: `${roleTitle}::${activeFamilyTag}`,
      gender: roleTitle === 'Grandmother' ? 'Female' : 'Male',
      father_name: '',
      mother_name: '',
      birth_date: '',
      favourite_colour: '',
      favourite_food: '',
      favourite_dress: '',
      is_public: false,
      avatar_url: ''
    });
    setAvatarFile(null);
    setEditSavedNotice('');
    setViewMode('add_grandparent');
  };

  const handleCreateGrandparent = async (e) => {
    e.preventDefault();
    if (!isFamilyCreator || !isAuthorized) return;
    setSavingMember(true);
    let finalAvatarUrl = '';

    if (avatarFile) {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `gp-${Date.now()}.${fileExt}`;
      const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, avatarFile);
      if (uploadErr) {
        setSavingMember(false);
        return alert('Photo upload failed: ' + uploadErr.message);
      }
      const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
      finalAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
    }

    const cleanedDates = specialDatesList.filter((item) => item.date.trim() || item.description.trim());
    const plainFields = {
      full_name: memberForm.full_name,
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || '',
      favourite_colour: memberForm.favourite_colour || '',
      favourite_food: memberForm.favourite_food || '',
      favourite_dress: memberForm.favourite_dress || '',
      special_dates: cleanedDates
    };

    const baseMeta = {
      relation: `${grandparentRolePreset}::${activeFamilyTag}`,
      gender: grandparentRolePreset === 'Grandmother' ? 'Female' : 'Male',
      member_code: generateUniqueMemberId(),
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await insertEncryptedMemberRow(plainFields, baseMeta, secretKeyInput, activeFamilyTag);
    setSavingMember(false);
    if (!error) {
      setAvatarFile(null);
      await fetchData();
      setViewMode('list');
    } else {
      alert('Error adding grandparent: ' + error.message);
    }
  };

  const openEditOwnProfilePage = (member, returnTarget = 'details') => {
    const rawRow = members.find((m) => m.id === member.id) || member;
    if (!canEditMember(rawRow)) return;
    setEditReturnView(returnTarget);
    setSelectedMemberId(rawRow.id);
    setSelectedMemberFallback(rawRow);
    setEditSavedNotice('');
    setSpecialDatesList(parseSpecialDatesList(rawRow));
    setMemberForm({
      full_name: rawRow.full_name || '',
      relation: rawRow.relation || `Family Member::${activeFamilyTag}`,
      gender: rawRow.gender || 'Male',
      father_name: rawRow.father_name || '',
      mother_name: rawRow.mother_name || '',
      birth_date: rawRow.birth_date || '',
      favourite_colour: rawRow.favourite_colour || '',
      favourite_food: rawRow.favourite_food || '',
      favourite_dress: rawRow.favourite_dress || '',
      is_public: Boolean(rawRow.is_public),
      avatar_url: rawRow.avatar_url || ''
    });
    setAvatarFile(null);
    setShowAddMemory(false);
    setViewMode('edit_profile');
  };

  const handleSaveOwnProfile = async (e) => {
    e.preventDefault();
    const rawSelected = members.find((m) => m.id === selectedMember?.id) || selectedMemberFallback;
    if (!rawSelected || !canEditMember(rawSelected)) return;
    setSavingMember(true);
    let finalAvatarUrl = memberForm.avatar_url || rawSelected.avatar_url || '';

    if (avatarFile) {
      try {
        const fileExt = avatarFile.name.split('.').pop();
        const fileName = `avatar-${rawSelected.id}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage.from('kinvault-media').upload(fileName, avatarFile, {
          cacheControl: '0',
          upsert: true
        });
        if (!uploadErr) {
          const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
          finalAvatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;
        } else {
          finalAvatarUrl = await fileToDataUrl(avatarFile);
        }
      } catch {
        finalAvatarUrl = await fileToDataUrl(avatarFile);
      }
    }

    const cleanedDates = specialDatesList.filter((item) => item.date.trim() || item.description.trim());
    const nextPublicState = isGrandparentRole(rawSelected.relation) ? false : Boolean(memberForm.is_public);
    const famTag = getMemberFamilyTag(rawSelected) || activeFamilyTag;

    const plainFields = {
      full_name: memberForm.full_name,
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || '',
      favourite_colour: memberForm.favourite_colour || '',
      favourite_food: memberForm.favourite_food || '',
      favourite_dress: memberForm.favourite_dress || '',
      special_dates: cleanedDates,
      creator_user_id: rawSelected.creator_user_id || ''
    };

    const metaFields = {
      is_public: nextPublicState,
      avatar_url: finalAvatarUrl
    };

    const { error } = await updateEncryptedMemberRow(
      rawSelected.id,
      plainFields,
      metaFields,
      secretKeyInput,
      famTag
    );

    setSavingMember(false);

    setDecryptedMap((prev) => ({
      ...prev,
      [rawSelected.id]: plainFields
    }));

    const mergedDisplayRecord = {
      ...rawSelected,
      ...plainFields,
      ...metaFields,
      special_date: cleanedDates[0]?.date || '',
      special_date_description: cleanedDates.length > 0 ? `JSON_DATES:${JSON.stringify(cleanedDates)}` : '',
      special_dates_list: cleanedDates
    };

    setMemberForm((prev) => ({ ...prev, ...plainFields, ...metaFields }));
    setSelectedMemberFallback(mergedDisplayRecord);
    setAvatarFile(null);
    await fetchData();
    setEditSavedNotice(error ? `Saved locally (DB note: ${error.message})` : 'Successfully updated & encrypted!');
  };

  const handleUploadMemory = async (e, targetMemberId = null) => {
    e.preventDefault();
    if (!isAuthorized) return;
    if (targetMemberId && selectedMember && !canEditMember(selectedMember)) return;
    if (!mediaFile) return alert('Please select a file.');
    setUploading(true);
    const fileExt = mediaFile.name.split('.').pop();
    const fileName = `mem-${Date.now()}.${fileExt}`;
    const mediaType = mediaFile.type.startsWith('video/') ? 'video' : 'image';

    const { error: uploadError } = await supabase.storage.from('kinvault-media').upload(fileName, mediaFile);
    if (uploadError) {
      setUploading(false);
      return alert('Upload failed: ' + uploadError.message);
    }
    const { data: urlData } = supabase.storage.from('kinvault-media').getPublicUrl(fileName);
    await supabase.from('family_memories').insert([{
      title: memoryForm.title,
      description: memoryForm.description,
      event_date: memoryForm.event_date || null,
      uploaded_by: `${currentUser.username}::${activeFamilyTag}`,
      member_id: targetMemberId || null,
      media_url: `${urlData.publicUrl}?t=${Date.now()}`,
      media_type: mediaType
    }]);

    setUploading(false);
    setMemoryForm({ title: '', description: '', event_date: '', uploaded_by: '' });
    setMediaFile(null);
    setShowAddMemory(false);
    await fetchData();
    setEditSavedNotice('Successfully updated!');
  };

  const getUpcomingReminders = () => {
    if (!isAuthorized) return [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const list = [];
    activeFamilyMembers.forEach((m) => {
      const check = (dateStr, type) => {
        if (!dateStr) return;
        const d = new Date(dateStr);
        const next = new Date(today.getFullYear(), d.getMonth(), d.getDate());
        if (next < today) next.setFullYear(today.getFullYear() + 1);
        const diff = Math.ceil((next - today) / (1000 * 60 * 60 * 24));
        if (diff <= 7) list.push({ id: `${m.id}-${type}`, name: m.full_name, type, daysLeft: diff });
      };
      check(m.birth_date, 'Birthday');
      check(m.death_date, 'Death Anniversary');
    });
    return list;
  };

  const reminders = getUpcomingReminders();
  const memberPhotos = selectedMember ? activeFamilyMemories.filter((item) => item.member_id === selectedMember.id) : [];
  const selectedMemberDates = selectedMember ? parseSpecialDatesList(selectedMember) : [];
  const selectedIsGolden = selectedMember ? isGrandparentRole(selectedMember.relation) : false;

  const resolvedDisplayName =
    currentUser?.full_name || currentUser?.name || currentUser?.username || 'Member';

  const currentMemberRecord =
    members.find((m) => m.id === loggedInMemberId) ||
    activeFamilyMembers.find((m) => m.id === loggedInMemberId) ||
    null;

  const userAvatarSrc =
    currentUser?.avatar_url ||
    currentUser?.avatarUrl ||
    currentMemberRecord?.avatar_url ||
    savedVaultProfiles.find((p) => p.memberId === memberIdInput)?.avatarUrl ||
    '';

  const lampAccentColor = `hsl(${currentHue} calc(35% + ${currentAlpha} * 65%) calc(52% + ${currentAlpha} * 22%))`;
  const lampGlowColor = `hsl(${currentHue} calc(40% + ${currentAlpha} * 60%) 60% / calc(0.35 + ${currentAlpha} * 0.45))`;
  const dynamicBorderColor = `hsl(${currentHue} calc(${currentAlpha} * 60%) 70% / calc(0.14 + ${currentAlpha} * 0.2))`;
  const dynamicShellBackground = `radial-gradient(
    900px 680px at 22% 18%,
    hsl(${currentHue} calc(${currentAlpha} * 55%) calc(8% + ${currentAlpha} * 12%)),
    transparent 70%
  ), #07080a`;

  const primaryDrawerItems = [
    { id: 'home', label: 'Home / Public Profiles', icon: Home },
    { id: 'family_registration', label: 'Family Registration', icon: Users },
    { id: 'member_registration', label: 'Member Registration', icon: UserPlus },
    { id: 'enter_family', label: 'Enter your family', icon: DoorOpen }
  ];

  const secondaryDrawerItems = [
    { id: 'about', label: 'About SHIRU', icon: Info },
    { id: 'concern', label: 'Family Concern', icon: HeartHandshake },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const canGoBack =
    familyChatOpen ||
    viewMode !== 'list' ||
    activeSection !== 'home' ||
    (activeSection === 'enter_family' && isAuthorized);

  const saveRecentSearchTerm = (term) => {
    const clean = (term || '').trim();
    if (!clean || !currentUser) return;
    const next = [clean, ...recentSearches.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
    setRecentSearches(next);
    try {
      localStorage.setItem(`${RECENT_SEARCHES_PREFIX}_${getUserScopeKey(currentUser)}`, JSON.stringify(next));
    } catch (e) {
      console.warn(e);
    }
  };

  const removeRecentSearchTerm = (term) => {
    const next = recentSearches.filter((item) => item !== term);
    setRecentSearches(next);
    if (currentUser) {
      try {
        localStorage.setItem(`${RECENT_SEARCHES_PREFIX}_${getUserScopeKey(currentUser)}`, JSON.stringify(next));
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const clearAllRecentSearches = () => {
    setRecentSearches([]);
    if (currentUser) {
      try {
        localStorage.removeItem(`${RECENT_SEARCHES_PREFIX}_${getUserScopeKey(currentUser)}`);
      } catch (e) {
        console.warn(e);
      }
    }
  };

  const handleTopSearchChange = (val) => {
    setTopSearchText(val);
    window.dispatchEvent(new CustomEvent('shiru-search-change', { detail: val }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = topSearchText.trim();
    if (q) {
      saveRecentSearchTerm(q);
      handleTopSearchChange(q);
      if (activeSection !== 'home' && activeSection !== 'enter_family') {
        setActiveSection('home');
        setViewMode('list');
      }
    }
    setTopSearchOpen(false);
  };

  const normalizedQuery = topSearchText.trim().toLowerCase();

  const searchableMembersPool = (() => {
    const map = new Map();
    publicDirectoryMembers.forEach((m) => map.set(m.id, { ...m, _sourceLabel: 'Public Profile' }));
    if (isAuthorized) {
      activeFamilyMembers.forEach((m) => map.set(m.id, { ...m, _sourceLabel: familyName || 'My Family' }));
    }
    return Array.from(map.values());
  })();

  const relatedMembers = normalizedQuery
    ? searchableMembersPool
        .filter((m) => {
          const hay = [
            m.full_name,
            m.relation,
            m.member_code,
            m.favourite_colour,
            m.favourite_food,
            m.favourite_dress
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return hay.includes(normalizedQuery);
        })
        .slice(0, 6)
    : searchableMembersPool.slice(0, 4);

  const quickNavOptions = [
    { id: 'home', label: 'Home / Public Profiles', keywords: 'home public profiles feed directory', icon: Home },
    { id: 'enter_family', label: 'Enter your family', keywords: 'enter family vault secret key member id', icon: DoorOpen },
    { id: 'family_registration', label: 'Family Registration', keywords: 'create register new family', icon: Users },
    { id: 'member_registration', label: 'Member Registration', keywords: 'join register member id', icon: UserPlus },
    { id: 'settings', label: 'Settings', keywords: 'settings account password key', icon: Settings },
    { id: 'about', label: 'About SHIRU', keywords: 'about shiru info', icon: Info },
    { id: 'concern', label: 'Family Concern', keywords: 'concern privacy security safety', icon: HeartHandshake }
  ];

  const relatedPages = normalizedQuery
    ? quickNavOptions.filter(
        (opt) =>
          opt.label.toLowerCase().includes(normalizedQuery) ||
          opt.keywords.toLowerCase().includes(normalizedQuery)
      )
    : quickNavOptions.slice(0, 4);

  return (
    <>
      <style>{`
        /* Global Borderless Text Inputs Across All Pages (Keeps Cards & Boxes Intact) */
        input:not([type="checkbox"]):not([type="radio"]):not([type="file"]):not([type="range"]),
        textarea,
        select,
        .shiru-lamp-input,
        .shiru-lamp-input:focus,
        .shiru-lamp-input:hover,
        .shiru-msg-input,
        .shiru-msg-input:focus,
        .shiru-search-modal-input,
        .shiru-search-modal-input:focus {
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
        }

        .fv-legal-card {
          background-color: #1c1c21;
          border: 1px solid var(--accent, #52525b);
          border-radius: 16px;
          padding: 28px 32px;
          line-height: 1.7;
          text-align: left;
          color: #ffffff;
          transition: border-color 0.7s ease;
        }
        .fv-legal-card p {
          color: #e4e4e7;
        }
        .fv-legal-card ul {
          margin: 10px 0 18px 0;
          padding-left: 20px;
          text-align: left;
          list-style-position: outside;
        }
        .fv-legal-card li {
          margin-bottom: 8px;
          text-align: left;
          color: #e4e4e7;
        }
        .shiru-top-trigger {
          position: fixed;
          top: 14px;
          left: 16px;
          height: 38px;
          z-index: 1100;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0;
        }
        .shiru-menu-icon-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          border-radius: 10px;
          border: 1px solid var(--accent, rgba(255, 255, 255, 0.25)) !important;
          background: linear-gradient(180deg, #1b1e23 0%, #0b0d10 100%) !important;
          color: #ffffff !important;
          cursor: pointer;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.55) !important;
          transition: border-color 0.3s ease, transform 0.15s ease;
        }
        .shiru-menu-icon-btn:hover {
          transform: scale(1.03);
        }
        .shiru-top-brand {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: #ffffff !important;
          background: transparent !important;
          border: none !important;
          padding: 0;
          box-shadow: none !important;
          user-select: none;
        }
        .shiru-top-right-bar {
          position: fixed;
          top: 14px;
          right: 16px;
          height: 38px;
          z-index: 1100;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0;
        }
        .shiru-search-icon-btn,
        .shiru-search-icon-btn:hover,
        .shiru-search-icon-btn:focus {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          outline: none !important;
          box-shadow: none !important;
          color: #ffffff !important;
          cursor: pointer;
          padding: 0;
        }
        .shiru-search-overlay-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1250;
          background: rgba(5, 6, 8, 0.78);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: flex-start;
          justify-content: center;
          padding: 72px 16px 24px;
        }
        .shiru-search-modal {
          width: 100%;
          max-width: 560px;
          background: linear-gradient(180deg, #16181d 0%, #0b0c0f 100%) !important;
          border: 1px solid var(--accent, rgba(255, 255, 255, 0.25)) !important;
          border-radius: 18px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.85) !important;
          overflow: hidden;
          color: #ffffff;
        }
        .shiru-search-modal-header {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
        }
        .shiru-search-modal-input {
          flex: 1;
          background: transparent !important;
          color: #ffffff !important;
          font-size: 15px;
          font-weight: 500;
        }
        .shiru-search-modal-input::placeholder {
          color: #a1a1aa;
        }
        .shiru-search-body {
          max-height: 68vh;
          overflow-y: auto;
          padding: 14px 16px 18px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .shiru-search-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 11px;
          border-radius: 999px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
          font-size: 12.5px;
          cursor: pointer;
          transition: background 0.16s ease, border-color 0.16s ease;
        }
        .shiru-search-chip:hover {
          background: rgba(255, 255, 255, 0.12);
          border-color: var(--accent, rgba(255, 255, 255, 0.4));
        }
        .shiru-search-result-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          width: 100%;
          padding: 9px 11px;
          border-radius: 11px;
          border: 1px solid transparent;
          background: rgba(255, 255, 255, 0.03);
          color: #ffffff;
          text-align: left;
          cursor: pointer;
          transition: background 0.16s ease, border-color 0.16s ease;
        }
        .shiru-search-result-row:hover {
          background: rgba(255, 255, 255, 0.09);
          border-color: var(--accent, rgba(255, 255, 255, 0.3));
        }
        .shiru-top-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
          transition: border-color 0.4s ease, box-shadow 0.4s ease;
        }
        .shiru-top-avatar-fallback {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          color: #ffffff !important;
          background: #141519 !important;
          flex-shrink: 0;
          transition: border-color 0.4s ease, box-shadow 0.4s ease;
        }
        .shiru-open-chat-floating {
          position: fixed;
          top: 64px;
          right: 16px;
          z-index: 1095;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 13px;
          border-radius: 999px;
          background: linear-gradient(180deg, #1b1e25 0%, #0d0f13 100%) !important;
          color: #ffffff !important;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          transition: transform 0.15s ease, background 0.2s ease, box-shadow 0.3s ease;
        }
        .shiru-open-chat-floating:hover {
          transform: translateY(-1px);
          background: linear-gradient(180deg, #242832 0%, #14171d 100%) !important;
        }
        .shiru-footer-clean {
          margin-top: 72px;
          padding-top: 28px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        .shiru-footer-clean *,
        .shiru-footer-clean button,
        .shiru-footer-clean a,
        .fv-main .shiru-footer-clean button,
        .fv-main .shiru-footer-clean a,
        footer,
        footer *,
        footer button,
        footer a,
        .fv-main footer button,
        .fv-main footer a {
          background: transparent !important;
          background-color: transparent !important;
          border: none !important;
          border-top: none !important;
          border-bottom: none !important;
          border-left: none !important;
          border-right: none !important;
          outline: none !important;
          box-shadow: none !important;
        }
        .shiru-drawer-backdrop {
          position: fixed;
          inset: 0;
          z-index: 1150;
          background: rgba(0, 0, 0, 0.65);
          backdrop-filter: blur(3px);
        }
        .shiru-slide-drawer {
          position: fixed;
          top: 0;
          left: 0;
          bottom: 0;
          width: 280px;
          max-width: 85vw;
          z-index: 1200;
          padding: 20px 16px;
          background: linear-gradient(180deg, #121418 0%, #07080a 100%) !important;
          border-right: 1px solid var(--accent, rgba(255, 255, 255, 0.25)) !important;
          box-shadow: 12px 0 36px rgba(0, 0, 0, 0.85) !important;
          transform: translateX(-100%);
          transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.5s ease;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
        }
        .shiru-slide-drawer.open {
          transform: translateX(0);
        }
        .shiru-drawer-nav-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          border: 1px solid transparent;
          background: transparent !important;
          color: #e4e4e7 !important;
          font-family: inherit;
          font-size: 13.5px;
          font-weight: 500;
          text-align: left;
          cursor: pointer;
          transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
        }
        .shiru-drawer-nav-btn:hover {
          background: rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
        }
        .shiru-drawer-nav-btn.active {
          background: linear-gradient(180deg, #242830 0%, #121519 100%) !important;
          border-color: var(--accent, rgba(255, 255, 255, 0.35)) !important;
          color: #ffffff !important;
          font-weight: 600;
        }
        .shiru-lamp-card {
          border: 1.5px solid var(--lamp-accent) !important;
          box-shadow: 0 0 24px var(--lamp-glow) !important;
        }
        .shiru-lamp-subbox {
          border: 1.5px solid var(--lamp-accent) !important;
          box-shadow: 0 0 12px var(--lamp-glow) !important;
        }
        .shiru-lamp-btn,
        .shiru-lamp-btn:hover,
        .shiru-lamp-btn:focus {
          border: 1.5px solid var(--lamp-accent) !important;
          box-shadow: 0 0 14px var(--lamp-glow) !important;
        }
        .shiru-messenger-box {
          width: 100%;
          min-height: 580px;
          max-height: 74vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background: linear-gradient(180deg, #16181d 0%, #0b0d11 100%) !important;
          border: 2px solid var(--lamp-accent) !important;
          box-shadow: 0 0 28px var(--lamp-glow) !important;
          border-radius: 20px;
          padding: 20px 22px 20px;
          box-sizing: border-box;
          transition: border-color 0.35s ease, box-shadow 0.35s ease;
        }
        .shiru-msg-input-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          background: #111318;
          border: 1.5px solid var(--lamp-accent) !important;
          box-shadow: 0 0 12px var(--lamp-glow) !important;
          border-radius: 14px;
          padding: 6px 8px 6px 14px;
        }
        .shiru-msg-input {
          flex: 1;
          background: transparent !important;
          color: #ffffff !important;
          font-size: 14px;
        }
        .shiru-msg-input::placeholder {
          color: #a1a1aa;
        }
        @media (max-width: 768px) {
          .fv-main {
            padding: 104px 16px 24px !important;
            max-width: 100% !important;
          }
          .fv-legal-card {
            padding: 20px 18px !important;
          }
          .shiru-messenger-box {
            min-height: 500px;
            max-height: 70vh;
            padding: 16px 14px 16px;
          }
        }
      `}</style>

      {/* Top-Left Fixed Menu Icon + SHIRU */}
      <div className="shiru-top-trigger">
        <button
          type="button"
          className="shiru-menu-icon-btn"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open SHIRU menu"
        >
          <Menu size={20} />
        </button>
        <span className="shiru-top-brand">SHIRU</span>
      </div>

      {/* Top-Right Search Icon + Profile Picture */}
      <div className="shiru-top-right-bar">
        <button
          type="button"
          aria-label="Search"
          onClick={() => setTopSearchOpen(true)}
          className="shiru-search-icon-btn"
        >
          <Search size={19} color="#ffffff" />
        </button>

        {userAvatarSrc ? (
          <img
            src={userAvatarSrc}
            alt={resolvedDisplayName}
            className="shiru-top-avatar"
            style={{
              border: `2px solid ${lampAccentColor}`,
              boxShadow: `0 0 12px ${lampGlowColor}`
            }}
          />
        ) : (
          <div
            className="shiru-top-avatar-fallback"
            aria-label={resolvedDisplayName}
            style={{
              border: `2px solid ${lampAccentColor}`,
              boxShadow: `0 0 12px ${lampGlowColor}`
            }}
          >
            {String(resolvedDisplayName).charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Open family chat button positioned slightly lower directly beneath the profile picture */}
      {isAuthorized && (
        <button
          type="button"
          onClick={handleOpenFamilyChat}
          className="shiru-open-chat-floating"
          style={{
            border: `1.5px solid ${lampAccentColor}`,
            boxShadow: `0 0 12px ${lampGlowColor}`
          }}
        >
          <MessageCircle size={13} color={lampAccentColor} />
          <span>Open family chat</span>
        </button>
      )}

      {/* Search Interface Overlay */}
      {topSearchOpen && (
        <div
          className="shiru-search-overlay-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setTopSearchOpen(false);
          }}
        >
          <div className="shiru-search-modal" role="dialog" aria-label="Search SHIRU">
            <form onSubmit={handleSearchSubmit} className="shiru-search-modal-header">
              <Search size={18} color="#a1a1aa" />
              <input
                ref={topSearchInputRef}
                type="text"
                value={topSearchText}
                onChange={(e) => handleTopSearchChange(e.target.value)}
                placeholder="Search members, relations, favourites, or pages..."
                className="shiru-search-modal-input"
              />
              {topSearchText && (
                <button
                  type="button"
                  onClick={() => handleTopSearchChange('')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#a1a1aa',
                    cursor: 'pointer',
                    fontSize: '12px',
                    padding: '2px 6px'
                  }}
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setTopSearchOpen(false)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.06)',
                  color: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                <X size={15} />
              </button>
            </form>

            <div className="shiru-search-body">
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#a1a1aa' }}>
                    Recent Searches
                  </span>
                  {recentSearches.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllRecentSearches}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#a1a1aa',
                        fontSize: '11.5px',
                        cursor: 'pointer'
                      }}
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {recentSearches.length > 0 ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {recentSearches.map((item) => (
                      <div key={item} className="shiru-search-chip">
                        <span
                          onClick={() => {
                            handleTopSearchChange(item);
                            saveRecentSearchTerm(item);
                            if (activeSection !== 'home' && activeSection !== 'enter_family') {
                              setActiveSection('home');
                              setViewMode('list');
                            }
                            setTopSearchOpen(false);
                          }}
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Clock size={12} color="#a1a1aa" />
                          <span>{item}</span>
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${item}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            removeRecentSearchTerm(item);
                          }}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            background: 'transparent',
                            border: 'none',
                            color: '#a1a1aa',
                            cursor: 'pointer',
                            padding: 0,
                            marginLeft: '2px'
                          }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '12.5px', color: '#71717a' }}>
                    No recent searches yet.
                  </div>
                )}
              </div>

              <div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#a1a1aa', marginBottom: '8px' }}>
                  {normalizedQuery ? 'Related Profiles & Members' : 'Suggested Profiles'}
                </div>

                {relatedMembers.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {relatedMembers.map((member) => (
                      <button
                        key={member.id}
                        type="button"
                        className="shiru-search-result-row"
                        onClick={async () => {
                          saveRecentSearchTerm(topSearchText || member.full_name);
                          setTopSearchOpen(false);
                          await handleOpenMemberProfile(member);
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          {member.avatar_url ? (
                            <img
                              src={member.avatar_url}
                              alt={member.full_name}
                              style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '50%',
                                background: '#27272a',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '13px',
                                fontWeight: 700,
                                flexShrink: 0
                              }}
                            >
                              {String(member.full_name || 'M').charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {member.full_name}
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#a1a1aa' }}>
                              {member.relation} · {member._sourceLabel}
                            </div>
                          </div>
                        </div>
                        <ArrowUpRight size={15} color="#a1a1aa" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '12.5px', color: '#71717a' }}>
                    No matching profiles found.
                  </div>
                )}
              </div>

              {relatedPages.length > 0 && (
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: '#a1a1aa', marginBottom: '8px' }}>
                    {normalizedQuery ? 'Related Options' : 'Quick Navigation'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {relatedPages.map((opt) => {
                      const OptIcon = opt.icon;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className="shiru-search-result-row"
                          onClick={() => {
                            if (topSearchText.trim()) saveRecentSearchTerm(topSearchText.trim());
                            setTopSearchOpen(false);
                            handleSelectNavSection(opt.id);
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <OptIcon size={16} color="#e4e4e7" />
                            <span style={{ fontSize: '13.5px', fontWeight: 500 }}>{opt.label}</span>
                          </div>
                          <ArrowUpRight size={15} color="#a1a1aa" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {drawerOpen && (
        <div
          className="shiru-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`shiru-slide-drawer ${drawerOpen ? 'open' : ''}`}
        aria-label="SHIRU Menu"
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, letterSpacing: '0.06em', color: '#ffffff' }}>
              SHIRU
            </h2>
            <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#ffffff', fontWeight: 600 }}>
              {resolvedDisplayName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.05)',
              color: '#ffffff',
              cursor: 'pointer'
            }}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ marginTop: '12px' }}>
          <button
            type="button"
            onClick={handleSignOutAction}
            className="shiru-drawer-nav-btn"
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '8px 10px',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#ffffff'
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>

        <hr style={{ border: 0, borderTop: '1px solid rgba(255,255,255,0.12)', margin: '14px 0' }} />

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {primaryDrawerItems.map((item) => {
            const IconComp = item.icon;
            const isSelected = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNavSection(item.id)}
                className={`shiru-drawer-nav-btn ${isSelected ? 'active' : ''}`}
              >
                <IconComp size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <hr style={{ border: 0, borderTop: '1px solid rgba(255,255,255,0.12)', margin: '14px 0' }} />

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {secondaryDrawerItems.map((item) => {
            const IconComp = item.icon;
            const isSelected = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNavSection(item.id)}
                className={`shiru-drawer-nav-btn ${isSelected ? 'active' : ''}`}
              >
                <IconComp size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
          <button
            type="button"
            onClick={async () => {
              setDrawerOpen(false);
              if (canGoBack) {
                await handleGlobalBack();
              }
            }}
            className="shiru-drawer-nav-btn"
            style={{
              width: '100%',
              justifyContent: 'center',
              padding: '9px 12px',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#ffffff'
            }}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>
        </div>
      </aside>

      <div
        className="fv-shell"
        style={{
          '--lamp-accent': lampAccentColor,
          '--lamp-glow': lampGlowColor,
          display: 'flex',
          minHeight: '100vh',
          background: dynamicShellBackground,
          borderColor: dynamicBorderColor,
          color: '#ffffff',
          fontFamily: 'system-ui, sans-serif',
          transition: 'background 0.7s ease, border-color 0.7s ease'
        }}
      >
        <main
          className="fv-main"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            padding: '106px 32px 32px',
            maxWidth: '1100px',
            margin: '0 auto',
            width: '100%',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ flex: 1 }}>
            {/* Messenger-like Family Chat Box + Back Button Outside at Bottom-Left of Card */}
            {isAuthorized && familyChatOpen && (
              <div style={{ width: '100%', maxWidth: '820px', margin: '22px auto 0' }}>
                <div className="shiru-messenger-box" role="dialog" aria-label={`${familyName} Chat`}>
                  {/* Top Header: Family Name */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      paddingBottom: '14px',
                      borderBottom: `1px solid ${lampAccentColor}`
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      {familyAvatarUrl ? (
                        <img
                          src={familyAvatarUrl}
                          alt={familyName}
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: `2px solid ${lampAccentColor}`,
                            boxShadow: `0 0 12px ${lampGlowColor}`,
                            flexShrink: 0
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '50%',
                            background: '#161920',
                            border: `2px solid ${lampAccentColor}`,
                            boxShadow: `0 0 12px ${lampGlowColor}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <MessageCircle size={20} color={lampAccentColor} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <h2
                          style={{
                            margin: 0,
                            fontSize: '20px',
                            fontWeight: 800,
                            color: '#ffffff',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {familyName}
                        </h2>
                        <div style={{ fontSize: '12px', color: lampAccentColor, fontWeight: 600 }}>
                          Family Chat · {activeFamilyMembers.length} Member(s)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Messages Scroll Area */}
                  <div
                    style={{
                      flex: 1,
                      overflowY: 'auto',
                      padding: '16px 4px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    {chatMessages.length === 0 ? (
                      <div
                        style={{
                          margin: 'auto',
                          textAlign: 'center',
                          color: '#a1a1aa',
                          fontSize: '13.5px',
                          padding: '24px'
                        }}
                      >
                        No messages in <strong>{familyName}</strong> yet. Start the conversation below.
                      </div>
                    ) : (
                      chatMessages.map((msg) => {
                        const isMine =
                          msg.senderId === (loggedInMemberId || currentUser?.id || currentUser?.username);
                        return (
                          <div
                            key={msg.id}
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: isMine ? 'flex-end' : 'flex-start'
                            }}
                          >
                            <div
                              style={{
                                fontSize: '11px',
                                color: '#a1a1aa',
                                marginBottom: '4px',
                                padding: '0 4px'
                              }}
                            >
                              {msg.senderName} · {msg.time}
                            </div>
                            <div
                              style={{
                                maxWidth: '75%',
                                padding: '10px 14px',
                                borderRadius: '14px',
                                background: isMine ? '#1f2430' : '#13161c',
                                border: `1.5px solid ${lampAccentColor}`,
                                boxShadow: isMine ? `0 0 12px ${lampGlowColor}` : 'none',
                                color: '#ffffff',
                                fontSize: '13.5px',
                                lineHeight: 1.5,
                                wordBreak: 'break-word'
                              }}
                            >
                              {msg.text}
                            </div>
                          </div>
                        );
                      })
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Lower Section inside Card: Borderless Write message input + Send icon */}
                  <form onSubmit={handleSendChatMessage} className="shiru-msg-input-wrap">
                    <input
                      ref={chatInputRef}
                      type="text"
                      value={chatMessageInput}
                      onChange={(e) => setChatMessageInput(e.target.value)}
                      placeholder="Write message"
                      className="shiru-msg-input"
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '38px',
                        height: '38px',
                        borderRadius: '11px',
                        background: '#1a1e26',
                        border: `1.5px solid ${lampAccentColor}`,
                        boxShadow: `0 0 12px ${lampGlowColor}`,
                        color: '#ffffff',
                        cursor: 'pointer',
                        flexShrink: 0
                      }}
                    >
                      <Send size={17} color={lampAccentColor} />
                    </button>
                  </form>
                </div>

                {/* Back Button Outside at the Bottom-Left of the Family Chat Card */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    marginTop: '16px'
                  }}
                >
                  <button
                    type="button"
                    className="shiru-lamp-btn"
                    onClick={() => setFamilyChatOpen(false)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '11px',
                      background: 'linear-gradient(180deg, #1b1e23 0%, #0b0d10 100%)',
                      color: '#ffffff',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer'
                    }}
                  >
                    <ArrowLeft size={16} color={lampAccentColor} />
                    <span>Back</span>
                  </button>
                </div>
              </div>
            )}

            {!familyChatOpen && activeSection === 'family_registration' && viewMode === 'list' && famRegSuccess && (
              <div
                style={{
                  maxWidth: '640px',
                  margin: '0 auto 18px auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  background: 'linear-gradient(180deg, #1b1e26 0%, #111318 100%)',
                  border: `1.5px solid ${lampAccentColor}`,
                  boxShadow: `0 0 18px ${lampGlowColor}`,
                  color: '#ffffff',
                  padding: '15px 20px',
                  borderRadius: '14px'
                }}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    backgroundColor: 'rgba(255, 255, 255, 0.06)',
                    border: `1px solid ${lampAccentColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <Crown size={20} color={lampAccentColor} />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: lampAccentColor,
                      marginBottom: '2px'
                    }}
                  >
                    Family Admin
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#ffffff' }}>
                    {famRegSuccess}
                  </div>
                </div>
              </div>
            )}

            {!familyChatOpen && reminders.length > 0 && activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (
              <div style={{ backgroundColor: '#1c1c21', border: `1px solid ${dynamicBorderColor}`, borderRadius: '12px', padding: '14px 18px', marginBottom: '22px', transition: 'border-color 0.7s ease' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff', fontWeight: '700', fontSize: '14px', marginBottom: '6px' }}>
                  <Bell size={16} color="var(--accent, #ffffff)" /> Upcoming Reminders (Next 7 Days)
                </div>
                {reminders.map((r) => (
                  <div key={r.id} style={{ fontSize: '13px', color: '#e4e4e7' }}>
                    - <strong>{r.name}</strong> — {r.type} ({r.daysLeft === 0 ? 'Today!' : `In ${r.daysLeft} day(s)`})
                  </div>
                ))}
              </div>
            )}

            {!familyChatOpen && isAuthorized && isFamilyCreator && showKeyModal && (
              <div style={{ backgroundColor: '#1c1c21', border: `1px solid ${dynamicBorderColor}`, borderRadius: '12px', padding: '18px', marginBottom: '22px', transition: 'border-color 0.7s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <KeyRound size={17} color="var(--accent, #ffffff)" /> Change 10-Character Family Secret Key
                  </h4>
                  <button onClick={() => setShowKeyModal(false)} style={{ background: 'none', border: 'none', color: '#d4d4d8', cursor: 'pointer' }}><X size={18} /></button>
                </div>
                <form onSubmit={handleUpdateSecretKey} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input maxLength={10} type="password" autoComplete="new-password" placeholder="New 10-char key..." value={newSecretKey} onChange={(e) => setNewSecretKey(e.target.value)} style={{ padding: '9px 14px', borderRadius: '8px', border: 'none', outline: 'none', backgroundColor: '#111114', color: '#ffffff' }} />
                  <button type="submit" style={{ backgroundColor: '#27272a', color: '#ffffff', border: '1px solid var(--accent, #ffffff)', padding: '9px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Save</button>
                  {keySavedMsg && <span style={{ color: 'var(--accent, #ffffff)', fontSize: '13px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={16} color="var(--accent, #ffffff)" /> Updated!</span>}
                </form>
              </div>
            )}

            {!familyChatOpen && activeSection === 'home' && viewMode === 'list' && (
              <HomeFeedPage
                members={publicDirectoryMembers}
                onFollowToggle={handleFollowToggle}
                onLoveToggle={handleLoveToggle}
                followedIds={followedIds}
                lovedIds={lovedIds}
                onSelectPublicMember={handleOpenMemberProfile}
              />
            )}

            {!familyChatOpen && activeSection === 'family_registration' && viewMode === 'list' && (
              <FamilyRegistrationPage
                famRegName={famRegName}
                setFamRegName={setFamRegName}
                famRegSecretKey={famRegSecretKey}
                setFamRegSecretKey={setFamRegSecretKey}
                famRegError={famRegError}
                famRegSuccess={famRegSuccess}
                famAvatarFile={famAvatarFile}
                setFamAvatarFile={setFamAvatarFile}
                onSubmit={handleFamilyRegistrationSubmit}
                onBackHome={() => handleSelectNavSection('home')}
                onNextMember={() => handleSelectNavSection('member_registration')}
              />
            )}

            {!familyChatOpen && activeSection === 'member_registration' && viewMode === 'list' && (
              <MemberRegistrationPage
                congratsData={congratsData}
                copied={copied}
                setCopied={setCopied}
                onResetCongrats={() => {
                  const nextTag = congratsData?.familyTag || activeFamilyTag;
                  if (nextTag) setActiveFamilyTag(nextTag);
                  setCongratsData(null);
                  setMemberIdInput('');
                  setSecretKeyInput('');
                  setActiveSection('enter_family');
                }}
                regError={regError}
                onSubmit={handleMemberRegistrationSubmit}
                regForm={regForm}
                setRegForm={setRegForm}
                regAvatarFile={regAvatarFile}
                setRegAvatarFile={setRegAvatarFile}
                registering={registering}
                onBackFamilyReg={() => handleSelectNavSection('family_registration')}
                onNextEnterFamily={() => handleSelectNavSection('enter_family')}
              />
            )}

            {!familyChatOpen && activeSection === 'enter_family' && !isAuthorized && viewMode === 'list' && (() => {
              const savedCreds = loadUserVaultCredentials(currentUser);
              const hasSavedCredentials = Boolean(savedCreds.memberId && savedCreds.secretKey);
              return (
                <EnterFamilyGatePage
                  hasSavedCredentials={hasSavedCredentials}
                  onApplySavedCredentials={() => {
                    const latestCreds = loadUserVaultCredentials(currentUser);
                    if (latestCreds.memberId && latestCreds.secretKey) {
                      setMemberIdInput(latestCreds.memberId);
                      setSecretKeyInput(latestCreds.secretKey);
                    }
                  }}
                  memberIdInput={memberIdInput}
                  setMemberIdInput={setMemberIdInput}
                  secretKeyInput={secretKeyInput}
                  setSecretKeyInput={setSecretKeyInput}
                  vaultError={vaultError}
                  onClearError={() => setVaultError('')}
                  onSubmit={handleEnterFamilySubmit}
                  onBackMemberReg={() => handleSelectNavSection('member_registration')}
                />
              );
            })()}

            {!familyChatOpen && activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (() => {
              const currentFamObj = registeredFamilies.find((f) => f.tag === activeFamilyTag);
              return (
                <FamilyVaultDashboardPage
                  familyName={familyName}
                  familyAvatarUrl={familyAvatarUrl}
                  onUpdateFamilyName={handleUpdateFamilyName}
                  onUpdateFamilyProfile={handleUpdateFamilyProfile}
                  isFamilyCreator={isFamilyCreator}
                  familyCreatorUserId={currentFamObj?.creatorUserId || ''}
                  loggedInMemberId={loggedInMemberId}
                  members={activeFamilyMembers}
                  memories={activeFamilyMemories}
                  onSelectMember={handleOpenMemberProfile}
                  onOpenAddGrandparent={openAddGrandparentPage}
                  onOpenEditOwnProfile={(m) => openEditOwnProfilePage(m, 'list')}
                  showAddMemory={showAddMemory}
                  setShowAddMemory={setShowAddMemory}
                  memoryForm={memoryForm}
                  setMemoryForm={setMemoryForm}
                  setMediaFile={setMediaFile}
                  handleUploadMemory={handleUploadMemory}
                  uploading={uploading}
                  onOpenKeyModal={() => setShowKeyModal(!showKeyModal)}
                  onBackToGate={() => {
                    setIsAuthorized(false);
                    setLoggedInMemberId(null);
                    setIsFamilyCreator(false);
                    setActiveFamilyTag('');
                    setSecretKeyInput('');
                    setSelectedMemberId(null);
                    setSelectedMemberFallback(null);
                    setViewMode('list');
                  }}
                />
              );
            })()}

            {!familyChatOpen && isAuthorized && isFamilyCreator && viewMode === 'add_grandparent' && (() => {
              const isGrandmother = grandparentRolePreset === 'Grandmother';
              const roleBadgeLabel = isGrandmother ? 'Grandmother Profile' : 'Grandfather Profile';
              const lampVars = {
                '--lamp-accent': lampAccentColor,
                '--lamp-glow': lampGlowColor
              };

              return (
                <div style={{ maxWidth: '720px', margin: '0 auto', ...lampVars }}>
                  <div
                    className="shiru-lamp-card"
                    style={{
                      background: 'linear-gradient(180deg, #16181d 0%, #0d0f13 100%)',
                      borderRadius: '16px',
                      padding: '26px',
                      transition: 'border-color 0.4s ease, box-shadow 0.4s ease'
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '11px',
                        fontWeight: 700,
                        letterSpacing: '0.08em',
                        textTransform: 'uppercase',
                        color: lampAccentColor,
                        marginBottom: '6px'
                      }}
                    >
                      <span>{roleBadgeLabel}</span>
                    </div>

                    <h2
                      style={{
                        margin: '0 0 16px 0',
                        fontSize: '22px',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                      }}
                    >
                      <Crown size={22} color={lampAccentColor} /> Add {grandparentRolePreset} Profile
                    </h2>

                    <form onSubmit={handleCreateGrandparent} style={{ display: 'grid', gap: '14px' }}>
                      <div
                        className="shiru-lamp-subbox"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '14px',
                          backgroundColor: '#111114',
                          padding: '12px',
                          borderRadius: '10px',
                          transition: 'border-color 0.4s ease, box-shadow 0.4s ease'
                        }}
                      >
                        {avatarFile ? (
                          <img
                            src={URL.createObjectURL(avatarFile)}
                            alt="Preview"
                            className="shiru-lamp-subbox"
                            style={{
                              width: '58px',
                              height: '58px',
                              borderRadius: '50%',
                              objectFit: 'cover'
                            }}
                          />
                        ) : (
                          <div
                            className="shiru-lamp-subbox"
                            style={{
                              width: '58px',
                              height: '58px',
                              borderRadius: '50%',
                              backgroundColor: '#26262c',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                          >
                            <Camera size={24} color={lampAccentColor} />
                          </div>
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setAvatarFile(e.target.files[0])}
                          style={{ fontSize: '12px', color: '#e4e4e7', border: 'none' }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <input
                          required
                          placeholder={`${grandparentRolePreset} Name`}
                          value={memberForm.full_name}
                          onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: '#111114',
                            color: '#ffffff'
                          }}
                        />
                        <input
                          type="date"
                          value={memberForm.birth_date}
                          onChange={(e) => setMemberForm({ ...memberForm, birth_date: e.target.value })}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: '#111114',
                            color: '#ffffff'
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <input
                          placeholder="Father's Name"
                          value={memberForm.father_name}
                          onChange={(e) => setMemberForm({ ...memberForm, father_name: e.target.value })}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: '#111114',
                            color: '#ffffff'
                          }}
                        />
                        <input
                          placeholder="Mother's Name"
                          value={memberForm.mother_name}
                          onChange={(e) => setMemberForm({ ...memberForm, mother_name: e.target.value })}
                          style={{
                            padding: '10px 12px',
                            borderRadius: '8px',
                            border: 'none',
                            outline: 'none',
                            backgroundColor: '#111114',
                            color: '#ffffff'
                          }}
                        />
                      </div>

                      <button
                        disabled={savingMember}
                        type="submit"
                        className="shiru-lamp-btn"
                        style={{
                          backgroundColor: '#27272a',
                          color: '#ffffff',
                          padding: '12px',
                          borderRadius: '10px',
                          fontSize: '15px',
                          fontWeight: '800',
                          cursor: 'pointer'
                        }}
                      >
                        {savingMember ? 'Saving...' : `Save ${grandparentRolePreset} Profile`}
                      </button>
                    </form>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                      marginTop: '16px'
                    }}
                  >
                    <button
                      type="button"
                      className="shiru-lamp-btn"
                      onClick={() => {
                        setAvatarFile(null);
                        setViewMode('list');
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '10px 18px',
                        borderRadius: '11px',
                        background: 'linear-gradient(180deg, #1b1e23 0%, #0b0d10 100%)',
                        color: '#ffffff',
                        fontSize: '13.5px',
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
            })()}

            {!familyChatOpen && viewMode === 'details' && selectedMember && (
              <div
                className="shiru-lamp-card"
                style={{
                  '--lamp-accent': lampAccentColor,
                  '--lamp-glow': lampGlowColor,
                  maxWidth: '920px',
                  margin: '0 auto',
                  background: 'linear-gradient(180deg, #16181d 0%, #0d0f13 100%)',
                  borderRadius: '18px',
                  padding: '22px',
                  transition: 'border-color 0.4s ease, box-shadow 0.4s ease'
                }}
              >
                <MemberProfilePage
                  selectedMember={selectedMember}
                  selectedIsGolden={selectedIsGolden}
                  isAuthorized={isAuthorized}
                  canEditMember={canEditMember}
                  onEditMember={(m) => openEditOwnProfilePage(m, 'details')}
                  showPicturesPanel={showPicturesPanel}
                  setShowPicturesPanel={setShowPicturesPanel}
                  memberPhotos={memberPhotos}
                  selectedMemberDates={selectedMemberDates}
                />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <button
                    type="button"
                    className="shiru-lamp-btn"
                    onClick={() => {
                      setSelectedMemberId(null);
                      setSelectedMemberFallback(null);
                      setViewMode('list');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '11px',
                      background: 'linear-gradient(180deg, #1b1e23 0%, #0b0d10 100%)',
                      color: '#ffffff',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'border-color 0.4s ease, box-shadow 0.4s ease, transform 0.15s ease'
                    }}
                  >
                    <ArrowLeft size={16} color={lampAccentColor} />
                    <span>Back</span>
                  </button>
                </div>
              </div>
            )}

            {!familyChatOpen && isAuthorized && viewMode === 'edit_profile' && selectedMember && canEditMember(selectedMember) && (
              <div
                className="shiru-lamp-card"
                style={{
                  '--lamp-accent': lampAccentColor,
                  '--lamp-glow': lampGlowColor,
                  maxWidth: '820px',
                  margin: '0 auto',
                  background: 'linear-gradient(180deg, #16181d 0%, #0d0f13 100%)',
                  borderRadius: '18px',
                  padding: '22px',
                  transition: 'border-color 0.4s ease, box-shadow 0.4s ease'
                }}
              >
                <EditProfilePage
                  selectedMember={selectedMember}
                  selectedIsGolden={selectedIsGolden}
                  editSavedNotice={editSavedNotice}
                  onSaveOwnProfile={handleSaveOwnProfile}
                  memberForm={memberForm}
                  setMemberForm={setMemberForm}
                  avatarFile={avatarFile}
                  setAvatarFile={setAvatarFile}
                  specialDatesList={specialDatesList}
                  setSpecialDatesList={setSpecialDatesList}
                  toggleChoiceValue={toggleChoiceValue}
                  colourChoices={COLOUR_CHOICES}
                  foodChoices={FOOD_CHOICES}
                  dressChoices={DRESS_CHOICES}
                  savingMember={savingMember}
                  memberPhotos={memberPhotos}
                  showAddMemory={showAddMemory}
                  setShowAddMemory={setShowAddMemory}
                  onUploadMemory={handleUploadMemory}
                  memoryForm={memoryForm}
                  setMemoryForm={setMemoryForm}
                  setMediaFile={setMediaFile}
                  uploading={uploading}
                />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    marginTop: '20px',
                    paddingTop: '14px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
                  }}
                >
                  <button
                    type="button"
                    className="shiru-lamp-btn"
                    onClick={async () => {
                      setEditSavedNotice('');
                      await fetchData();
                      setViewMode('details');
                    }}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 18px',
                      borderRadius: '11px',
                      background: 'linear-gradient(180deg, #1b1e23 0%, #0b0d10 100%)',
                      color: '#ffffff',
                      fontSize: '13.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'border-color 0.4s ease, box-shadow 0.4s ease, transform 0.15s ease'
                    }}
                  >
                    <ArrowLeft size={16} color={lampAccentColor} />
                    <span>Back</span>
                  </button>
                </div>
              </div>
            )}

            {!familyChatOpen && activeSection === 'settings' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff' }}>SHIRU Settings</h2>
                <p>
                  <strong>Account:</strong> {resolvedDisplayName} (@{currentUser.username})
                </p>
                <p>
                  <strong>Active Family:</strong> {isAuthorized ? familyName : 'Not entered'}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '18px' }}>
                  {isAuthorized && isFamilyCreator && (
                    <button
                      type="button"
                      onClick={() => setShowKeyModal((prev) => !prev)}
                      style={{
                        backgroundColor: '#27272a',
                        color: '#ffffff',
                        border: '1px solid var(--accent, #ffffff)',
                        padding: '10px 16px',
                        borderRadius: '10px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Change Family Secret Key
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOutAction}
                    style={{
                      backgroundColor: '#18181b',
                      color: '#ffffff',
                      border: '1px solid #52525b',
                      padding: '10px 16px',
                      borderRadius: '10px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {!familyChatOpen && activeSection === 'about' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff' }}>About SHIRU</h2>
                <p>
                  <strong>SHIRU</strong> (&quot;Keep your family in your heart&quot;) preserves family details, special dates, favourites, and pictures with secret-key access control and strict family isolation.
                </p>
              </div>
            )}

            {!familyChatOpen && activeSection === 'mission' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff' }}>Our Mission</h2>
                <p>
                  Our mission in <strong>SHIRU</strong> is to give families a calm, private, and reliable space to keep family stories and milestones together without public social clutter.
                </p>
              </div>
            )}

            {!familyChatOpen && activeSection === 'privacy' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff', marginBottom: '6px' }}>Privacy Policy</h2>
                <div style={{ fontSize: '12.5px', color: '#a1a1aa', marginBottom: '18px' }}>
                  Last updated: December 16, 2026 &nbsp;|&nbsp; Contact: support@shiru.app
                </div>

                <h3 style={{ color: '#ffffff', fontSize: '16px', marginTop: '12px' }}>1. Information We Collect</h3>
                <ul>
                  <li><strong>Account &amp; Profile Details:</strong> Full name, username/identifier, relation, birth or special dates, favourite colour/food/dress, and profile or family photos you add (encrypted client-side before database storage).</li>
                  <li><strong>Vault &amp; Memory Content:</strong> Family names, generated member IDs, and photos or videos uploaded to memories.</li>
                  <li><strong>Local Browser Data:</strong> Session state and saved vault login details stored locally in your browser.</li>
                </ul>

                <h3 style={{ color: '#ffffff', fontSize: '16px', marginTop: '14px' }}>2. Why We Collect It</h3>
                <ul>
                  <li>To run private family spaces on SHIRU, verify family access, display profiles to authorized family members (or public directory entries only when marked public), and show upcoming reminders.</li>
                </ul>

                <h3 style={{ color: '#ffffff', fontSize: '16px', marginTop: '14px' }}>3. Where Data Is Stored &amp; Who Can See It</h3>
                <ul>
                  <li><strong>Database &amp; Media Storage (Supabase):</strong> Records are end-to-end encrypted in the browser and stored on Supabase with Row Level Security (RLS) enabled.</li>
                  <li><strong>Access Scope:</strong> Private family data is restricted to members of that family; only profiles explicitly toggled as public appear in the public feed.</li>
                </ul>

                <h3 style={{ color: '#ffffff', fontSize: '16px', marginTop: '14px' }}>4. Data Deletion &amp; Contact</h3>
                <ul>
                  <li>You can edit your profile details or email <strong>support@shiru.app</strong> to request data deletion or raise a privacy concern.</li>
                </ul>
              </div>
            )}

            {!familyChatOpen && activeSection === 'terms' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff', marginBottom: '6px' }}>Terms and Conditions</h2>
                <div style={{ fontSize: '12.5px', color: '#a1a1aa', marginBottom: '18px' }}>
                  Last updated: December 16, 2026 &nbsp;|&nbsp; Contact: support@shiru.app
                </div>

                <ul>
                  <li><strong>No Secret Key Recovery Warning:</strong> Family Secret Keys are hashed in the browser using PBKDF2-SHA256 and used to encrypt profile details before storage. <strong>No administrator or developer can view or recover a lost Secret Key.</strong> If you lose your Secret Key, vault access cannot be restored—please save a backup safely.</li>
                  <li><strong>Single Creator Ownership:</strong> Each family on SHIRU is created once by its creator account; members register with the shared Secret Key to receive a Member ID.</li>
                  <li><strong>User Responsibility:</strong> You must only upload photos, dates, and information you have the right to share.</li>
                </ul>
              </div>
            )}

            {!familyChatOpen && activeSection === 'concern' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff' }}>SHIRU Family Concern &amp; Safety Promise</h2>
                <p>
                  Your family data and Secret Keys remain protected on <strong>SHIRU</strong>—secret keys are hashed and personal fields are encrypted before storage so they cannot be read or recovered by administrators. Keep a backup of your key and contact <strong>support@shiru.app</strong> if you need assistance.
                </p>
              </div>
            )}

            {!familyChatOpen && activeSection === 'cookie_policy' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#ffffff', marginBottom: '6px' }}>Cookie Policy</h2>
                <div style={{ fontSize: '12.5px', color: '#a1a1aa', marginBottom: '18px' }}>
                  Last updated: December 16, 2026 &nbsp;|&nbsp; Contact: support@shiru.app
                </div>
                <p>
                  <strong>SHIRU</strong> uses essential browser storage (such as <code>localStorage</code>) to keep your session active, preserve your active view state across page refreshes, and remember saved vault credentials for convenience.
                </p>
                <ul>
                  <li><strong>Essential Session Storage:</strong> Stores your active login session and navigation state across refreshes.</li>
                  <li><strong>Vault Profile Convenience:</strong> Remembers your Member ID, family tag, and vault profile shortcuts per account on your device.</li>
                  <li><strong>No Ads or Third-Party Trackers:</strong> We do not use advertising cookies or cross-site tracking pixels.</li>
                  <li><strong>Managing Browser Storage:</strong> You can clear browser storage anytime in your browser settings or sign out from the menu.</li>
                </ul>
              </div>
            )}
          </div>

          <div className="shiru-footer-clean">
            <Footer
              onNavigateSection={(sec) => {
                setFamilyChatOpen(false);
                setActiveSection(sec);
                setSelectedMemberId(null);
                setSelectedMemberFallback(null);
                setViewMode('list');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </div>
        </main>
      </div>
    </>
  );
}