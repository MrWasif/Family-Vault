import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Sidebar from './Sidebar';
import Footer from './Footer';
import LoginPage from './pages/LoginPage';
import HomeFeedPage from './pages/HomeFeedPage';
import FamilyRegistrationPage from './pages/FamilyRegistrationPage';
import MemberRegistrationPage from './pages/MemberRegistrationPage';
import EnterFamilyGatePage from './pages/EnterFamilyGatePage';
import FamilyVaultDashboardPage from './pages/FamilyVaultDashboardPage';
import MemberProfilePage from './pages/MemberProfilePage';
import EditProfilePage from './pages/EditProfilePage';
import { Bell, X, Camera, Check, KeyRound, Crown } from 'lucide-react';

const SESSION_KEY = 'fv_app_session_v3';
const SAVED_CREDENTIALS_PREFIX = 'fv_saved_vault_credentials_v4';
const SAVED_PROFILES_PREFIX = 'fv_saved_vault_profiles_v4';

const COLOUR_CHOICES = ['Black', 'White', 'Blue', 'Red', 'Green', 'Purple', 'Silver', 'Yellow'];
const FOOD_CHOICES = ['Kacchi Biryani', 'Hilsha Fish', 'Beef Tehari', 'Polao & Chicken', 'Burger', 'Pizza', 'Pitha', 'Ice Cream'];
const DRESS_CHOICES = ['Panjabi', 'Saree', 'Shirt & Pant', 'T-Shirt & Jeans', 'Salwar Kameez', 'Suit'];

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

function generateUniqueMemberId() {
  const randomPart = Math.floor(100000 + Math.random() * 900000);
  return `FV-${randomPart}`;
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
  const rawDesc = member.special_date_description || '';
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
  const initialSession = loadSavedSession();

  const [currentUser, setCurrentUser] = useState(initialSession.currentUser || null);
  const [activeSection, setActiveSection] = useState(initialSession.activeSection || 'home');
  const [allRows, setAllRows] = useState([]);
  const [memories, setMemories] = useState([]);

  const [isAuthorized, setIsAuthorized] = useState(Boolean(initialSession.isAuthorized));
  const [loggedInMemberId, setLoggedInMemberId] = useState(initialSession.loggedInMemberId || null);
  const [isFamilyCreator, setIsFamilyCreator] = useState(Boolean(initialSession.isFamilyCreator));
  const [vaultError, setVaultError] = useState('');
  const [familyName, setFamilyName] = useState(initialSession.familyName || 'Our Beloved Family');
  const [familyAvatarUrl, setFamilyAvatarUrl] = useState(initialSession.familyAvatarUrl || '');
  const [activeFamilyTag, setActiveFamilyTag] = useState(initialSession.activeFamilyTag || '');

  const [savedVaultProfiles, setSavedVaultProfiles] = useState([]);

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

  const [secretKeyInput, setSecretKeyInput] = useState('');
  const [memberIdInput, setMemberIdInput] = useState('');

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

  const registeredFamilies = allRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);
  const members = allRows.filter((r) => !isFamilyRegistryRow(r));

  const hydrateForUser = (userObj, keepSessionState = false) => {
    if (!userObj) {
      setSavedVaultProfiles([]);
      setMemberIdInput('');
      setSecretKeyInput('');
      setActiveFamilyTag('');
      setFamilyAvatarUrl('');
      setFamilyName('Our Beloved Family');
      setIsAuthorized(false);
      setLoggedInMemberId(null);
      setIsFamilyCreator(false);
      return;
    }

    const userProfiles = loadUserVaultProfiles(userObj);
    const userCreds = loadUserVaultCredentials(userObj);
    setSavedVaultProfiles(userProfiles);

    if (!keepSessionState) {
      setMemberIdInput(userCreds.memberId || '');
      setSecretKeyInput(userCreds.secretKey || '');
      setActiveFamilyTag(userCreds.familyTag || '');
      setFamilyName('Our Beloved Family');
      setFamilyAvatarUrl(userCreds.avatarUrl || '');
      setIsAuthorized(false);
      setLoggedInMemberId(null);
      setIsFamilyCreator(false);
      setSelectedMemberId(null);
      setSelectedMemberFallback(null);
      setCongratsData(null);
      setViewMode('list');
      setActiveSection('home');
    } else {
      setMemberIdInput(userCreds.memberId || '');
      setSecretKeyInput(userCreds.secretKey || '');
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
            viewMode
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
    viewMode
  ]);

  useEffect(() => {
    if (currentUser) {
      const sameAsInitialUser =
        initialSession.currentUser &&
        getUserScopeKey(initialSession.currentUser) === getUserScopeKey(currentUser);
      hydrateForUser(currentUser, Boolean(sameAsInitialUser));
      fetchData();
    }
  }, [currentUser?.id, currentUser?.username]);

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

  const fetchData = async () => {
    try {
      const { data: rowsData } = await supabase
        .from('family_members')
        .select('*')
        .order('created_at', { ascending: false });
      if (rowsData) setAllRows(rowsData);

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
        ? { ...selectedMemberFallback, relation: getCleanRelation(selectedMemberFallback) }
        : null)
    : null;

  const canEditMember = (member) => {
    if (!isAuthorized || !member) return false;
    if (isGrandparentRole(member.relation)) return isFamilyCreator;
    return member.id === loggedInMemberId;
  };

  const handleGlobalBack = async () => {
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

  const handleFamilyRegistrationSubmit = async (e) => {
    e.preventDefault();
    setFamRegError('');
    setFamRegSuccess('');

    const cleanName = famRegName.trim();
    const cleanKey = famRegSecretKey.trim();

    if (!cleanName) return setFamRegError('Please enter a Family Name.');
    if (cleanKey.length !== 5) return setFamRegError('Family Secret Key must be exactly 5 characters.');

    const latestRows = await fetchData();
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
      return setFamRegError('This Secret Key is already in use. Every family must have its own unique Secret Key.');
    }

    let uploadedAvatarUrl = '';
    if (famAvatarFile) {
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

    await fetchData();
    setSecretKeyInput(cleanKey);
    persistVaultCredentials(memberIdInput, cleanKey, cleanName, newTag, uploadedAvatarUrl);

    setFamilyName(cleanName);
    setFamilyAvatarUrl(uploadedAvatarUrl);
    setActiveFamilyTag(newTag);
    setIsFamilyCreator(true);
    setRegForm((prev) => ({ ...prev, family_tag: newTag, family_secret_key: cleanKey }));
    setFamRegName('');
    setFamRegSecretKey('');
    setFamAvatarFile(null);
    setFamRegSuccess(
      `Family "${cleanName}" registered! Now go to Member Registration to create your Member ID.`
    );
  };

  const handleMemberRegistrationSubmit = async (e) => {
    e.preventDefault();
    setRegError('');
    setRegistering(true);

    const latestRows = await fetchData();
    const latestFamilies = latestRows.filter(isFamilyRegistryRow).map(parseFamilyRegistryRow);

    const chosenTag = normalizeTag(regForm.family_tag || activeFamilyTag || latestFamilies[0]?.tag || '');
    const matchedFamilyObj = latestFamilies.find((f) => f.tag === chosenTag);

    if (!matchedFamilyObj) {
      setRegistering(false);
      return setRegError('Family not found. Only the family creator can register the family first.');
    }

    const enteredKey = (regForm.family_secret_key || '').trim();
    if (enteredKey.length !== 5) {
      setRegistering(false);
      return setRegError('Please enter the 5-character Family Secret Key shared by your family creator.');
    }

    const enteredHash = await hashSecretKeyPBKDF2(enteredKey, matchedFamilyObj.tag);
    if (enteredHash !== matchedFamilyObj.secretHash) {
      setRegistering(false);
      return setRegError('Invalid Family Secret Key! You must provide the exact Secret Key of this family.');
    }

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
    const displayWithUsername = cleanUsername ? `${cleanName} (@${cleanUsername})` : cleanName;

    const payload = {
      full_name: displayWithUsername,
      relation: `Family Member::${chosenTag}`,
      gender: 'Male',
      father_name: regForm.father_name.trim(),
      mother_name: regForm.mother_name.trim(),
      birth_date: regForm.birth_date || null,
      member_code: generatedCode,
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await supabase.from('family_members').insert([payload]);
    setRegistering(false);
    if (error) return setRegError('Registration failed: ' + error.message);

    await fetchData();
    setActiveFamilyTag(chosenTag);
    setMemberIdInput(generatedCode);
    setSecretKeyInput(enteredKey);
    persistVaultCredentials(generatedCode, enteredKey, cleanName, chosenTag, matchedFamilyObj.avatarUrl || '');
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

    const latestRows = await fetchData();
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

    persistVaultCredentials(cleanedCode, cleanedKey, matchedMember.full_name, memberFamTag, matchedFamObj.avatarUrl || '');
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
    if (cleanNewKey.length !== 5) return alert('Secret key must be exactly 5 characters.');

    const newVaultHash = await hashSecretKeyPBKDF2(cleanNewKey, activeFamilyTag);
    const newUniquenessHash = await computeKeyUniquenessFingerprint(cleanNewKey);

    const duplicateKey = registeredFamilies.some(
      (f) => f.tag !== activeFamilyTag && (f.uniquenessHash === newUniquenessHash || f.secretHash === newVaultHash)
    );
    if (duplicateKey) {
      return alert('This Secret Key is already used by another family. Please choose a unique 5-character key.');
    }

    const regRow = allRows.find((r) => isFamilyRegistryRow(r) && normalizeTag(r.relation.split('::')[1]) === activeFamilyTag);
    if (regRow) {
      await supabase
        .from('family_members')
        .update({ member_code: `${newVaultHash}||${newUniquenessHash}` })
        .eq('id', regRow.id);
      await fetchData();
    }

    persistVaultCredentials(memberIdInput, cleanNewKey, familyName, activeFamilyTag, familyAvatarUrl);
    setSecretKeyInput(cleanNewKey);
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
    setAllRows(allRows.map((m) => (m.id === rawRow.id ? updatedObj : m)));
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
    const payload = {
      full_name: memberForm.full_name,
      relation: `${grandparentRolePreset}::${activeFamilyTag}`,
      gender: grandparentRolePreset === 'Grandmother' ? 'Female' : 'Male',
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || null,
      special_date: cleanedDates[0]?.date || null,
      special_date_description: cleanedDates.length > 0 ? `JSON_DATES:${JSON.stringify(cleanedDates)}` : null,
      favourite_colour: memberForm.favourite_colour || null,
      favourite_food: memberForm.favourite_food || null,
      favourite_dress: memberForm.favourite_dress || null,
      member_code: generateUniqueMemberId(),
      is_public: false,
      avatar_url: finalAvatarUrl
    };

    const { error } = await supabase.from('family_members').insert([payload]);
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
    const primaryDate = cleanedDates[0]?.date || null;
    const encodedDates = cleanedDates.length > 0 ? `JSON_DATES:${JSON.stringify(cleanedDates)}` : null;
    const nextPublicState = isGrandparentRole(rawSelected.relation) ? false : Boolean(memberForm.is_public);

    const payload = {
      full_name: memberForm.full_name,
      father_name: memberForm.father_name,
      mother_name: memberForm.mother_name,
      birth_date: memberForm.birth_date || null,
      special_date: primaryDate,
      special_date_description: encodedDates,
      favourite_colour: memberForm.favourite_colour || null,
      favourite_food: memberForm.favourite_food || null,
      favourite_dress: memberForm.favourite_dress || null,
      is_public: nextPublicState,
      avatar_url: finalAvatarUrl
    };

    const { data: updatedRows, error } = await supabase
      .from('family_members')
      .update(payload)
      .eq('id', rawSelected.id)
      .select();

    setSavingMember(false);

    const mergedRecord = {
      ...rawSelected,
      ...(updatedRows?.[0] || {}),
      ...payload,
      avatar_url: finalAvatarUrl
    };

    setMemberForm((prev) => ({ ...prev, ...payload, avatar_url: finalAvatarUrl }));
    setSelectedMemberFallback(mergedRecord);
    setAllRows((prev) => prev.map((m) => (m.id === rawSelected.id ? mergedRecord : m)));
    setAvatarFile(null);
    setEditSavedNotice(error ? `Saved locally (DB note: ${error.message})` : 'Successfully updated!');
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

  const resolvedBackLabel =
    viewMode === 'edit_profile'
      ? 'Profile'
      : viewMode === 'details' || viewMode === 'add_grandparent'
        ? 'Vault'
        : activeSection === 'enter_family' && isAuthorized
          ? 'Gate'
          : 'Home';

  return (
    <>
      <style>{`
        .fv-legal-card {
          background-color: #1e293b;
          border: 1px solid #334155;
          border-radius: 16px;
          padding: 28px 32px;
          line-height: 1.7;
          text-align: left;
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
          color: #cbd5e1;
        }
        @media (max-width: 768px) {
          .fv-shell {
            flex-direction: column !important;
          }
          .fv-sidebar {
            width: 100% !important;
            min-width: 100% !important;
            border-right: none !important;
            border-bottom: 1px solid #1e293b !important;
            padding: 16px !important;
          }
          .fv-main {
            padding: 20px 16px !important;
            max-width: 100% !important;
          }
          .fv-legal-card {
            padding: 20px 18px !important;
          }
        }
      `}</style>

      <div
        className="fv-shell"
        style={{
          display: 'flex',
          minHeight: '100vh',
          backgroundColor: '#0b0f19',
          color: '#f1f5f9',
          fontFamily: 'system-ui, sans-serif'
        }}
      >
        <Sidebar
          activeSection={activeSection}
          setActiveSection={(sec) => {
            setActiveSection(sec);
            setSelectedMemberId(null);
            setSelectedMemberFallback(null);
            setViewMode('list');
            setFamRegSuccess('');
            setFamRegError('');
            setRegError('');
            setVaultError('');
            fetchData();
          }}
          isAuthorized={isAuthorized}
          onLockVault={() => {
            setIsAuthorized(false);
            setLoggedInMemberId(null);
            setIsFamilyCreator(false);
            setActiveFamilyTag('');
            setSelectedMemberId(null);
            setSelectedMemberFallback(null);
            setViewMode('list');
            setActiveSection('home');
          }}
          onSignOut={() => {
            setCurrentUser(null);
            setIsAuthorized(false);
            setLoggedInMemberId(null);
            setIsFamilyCreator(false);
            setActiveFamilyTag('');
            setSelectedMemberId(null);
            setSelectedMemberFallback(null);
            setViewMode('list');
            localStorage.removeItem(SESSION_KEY);
          }}
          onBack={handleGlobalBack}
          displayName={resolvedDisplayName}
          username={currentUser.username}
          backLabel={resolvedBackLabel}
          backTitle={`Back to ${resolvedBackLabel}`}
        />

        <main
          className="fv-main"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            padding: '28px 32px',
            maxWidth: '1100px',
            boxSizing: 'border-box'
          }}
        >
          <div style={{ flex: 1 }}>
            {reminders.length > 0 && activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (
              <div style={{ backgroundColor: '#172554', border: '1px solid #2563eb', borderRadius: '12px', padding: '14px 18px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#60a5fa', fontWeight: '700', fontSize: '14px', marginBottom: '6px' }}>
                  <Bell size={16} /> Upcoming Reminders (Next 7 Days)
                </div>
                {reminders.map((r) => (
                  <div key={r.id} style={{ fontSize: '13px', color: '#e2e8f0' }}>
                    • <strong>{r.name}</strong> — {r.type} ({r.daysLeft === 0 ? 'Today!' : `In ${r.daysLeft} day(s)`})
                  </div>
                ))}
              </div>
            )}

            {isAuthorized && isFamilyCreator && showKeyModal && (
              <div style={{ backgroundColor: '#1e293b', border: '1px solid #fbbf24', borderRadius: '12px', padding: '18px', marginBottom: '22px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <KeyRound size={17} /> Change 5-Character Family Secret Key
                  </h4>
                  <button onClick={() => setShowKeyModal(false)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={18} /></button>
                </div>
                <form onSubmit={handleUpdateSecretKey} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input maxLength={5} type="password" autoComplete="new-password" placeholder="New 5-char key..." value={newSecretKey} onChange={(e) => setNewSecretKey(e.target.value)} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#0f172a', color: '#fff' }} />
                  <button type="submit" style={{ backgroundColor: '#f59e0b', color: '#0f172a', border: 'none', padding: '9px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer' }}>Save</button>
                  {keySavedMsg && <span style={{ color: '#34d399', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={16} /> Updated!</span>}
                </form>
              </div>
            )}

            {activeSection === 'home' && viewMode === 'list' && (
              <HomeFeedPage
                members={publicDirectoryMembers}
                onFollowToggle={handleFollowToggle}
                onLoveToggle={handleLoveToggle}
                followedIds={followedIds}
                lovedIds={lovedIds}
                onSelectPublicMember={handleOpenMemberProfile}
              />
            )}

            {activeSection === 'family_registration' && viewMode === 'list' && (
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
              />
            )}

            {activeSection === 'member_registration' && viewMode === 'list' && (
              <MemberRegistrationPage
                congratsData={congratsData}
                copied={copied}
                setCopied={setCopied}
                onResetCongrats={() => {
                  const nextTag = congratsData?.familyTag || activeFamilyTag;
                  if (nextTag) setActiveFamilyTag(nextTag);
                  setCongratsData(null);
                  setActiveSection('enter_family');
                }}
                regError={regError}
                onSubmit={handleMemberRegistrationSubmit}
                registeredFamilies={registeredFamilies}
                regForm={regForm}
                setRegForm={setRegForm}
                activeFamilyTag={activeFamilyTag}
                regAvatarFile={regAvatarFile}
                setRegAvatarFile={setRegAvatarFile}
                registering={registering}
              />
            )}

            {activeSection === 'enter_family' && !isAuthorized && viewMode === 'list' && (
              <EnterFamilyGatePage
                savedVaultProfiles={savedVaultProfiles}
                memberIdInput={memberIdInput}
                setMemberIdInput={setMemberIdInput}
                secretKeyInput={secretKeyInput}
                setSecretKeyInput={setSecretKeyInput}
                vaultError={vaultError}
                onClearError={() => setVaultError('')}
                onSubmit={handleEnterFamilySubmit}
              />
            )}

            {activeSection === 'enter_family' && isAuthorized && viewMode === 'list' && (
              <FamilyVaultDashboardPage
                familyName={familyName}
                familyAvatarUrl={familyAvatarUrl}
                onUpdateFamilyName={handleUpdateFamilyName}
                onUpdateFamilyProfile={handleUpdateFamilyProfile}
                isFamilyCreator={isFamilyCreator}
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
                  setSelectedMemberId(null);
                  setSelectedMemberFallback(null);
                  setViewMode('list');
                }}
              />
            )}

            {isAuthorized && isFamilyCreator && viewMode === 'add_grandparent' && (
              <div style={{ maxWidth: '720px', margin: '0 auto' }}>
                <div style={{ background: 'linear-gradient(145deg, #291d06 0%, #1e293b 100%)', border: '2px solid #fbbf24', borderRadius: '16px', padding: '26px' }}>
                  <h2 style={{ margin: '0 0 16px 0', fontSize: '22px', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Crown size={22} /> Add {grandparentRolePreset} Profile
                  </h2>

                  <form onSubmit={handleCreateGrandparent} style={{ display: 'grid', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', backgroundColor: '#0f172a', padding: '12px', borderRadius: '10px', border: '1px solid #d97706' }}>
                      {avatarFile ? (
                        <img src={URL.createObjectURL(avatarFile)} alt="Preview" style={{ width: '58px', height: '58px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }} />
                      ) : (
                        <div style={{ width: '58px', height: '58px', borderRadius: '50%', backgroundColor: '#451a03', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={24} color="#fbbf24" /></div>
                      )}
                      <input type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files[0])} style={{ fontSize: '12px', color: '#fde68a' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <input required placeholder={`${grandparentRolePreset} Name`} value={memberForm.full_name} onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
                      <input type="date" value={memberForm.birth_date} onChange={(e) => setMemberForm({ ...memberForm, birth_date: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <input placeholder="Father's Name" value={memberForm.father_name} onChange={(e) => setMemberForm({ ...memberForm, father_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
                      <input placeholder="Mother's Name" value={memberForm.mother_name} onChange={(e) => setMemberForm({ ...memberForm, mother_name: e.target.value })} style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#0f172a', border: '1px solid #d97706', color: '#fff' }} />
                    </div>

                    <button disabled={savingMember} type="submit" style={{ backgroundColor: '#fbbf24', color: '#291d06', border: 'none', padding: '12px', borderRadius: '10px', fontSize: '15px', fontWeight: '800', cursor: 'pointer' }}>
                      {savingMember ? 'Saving...' : `Save ${grandparentRolePreset} Profile`}
                    </button>
                  </form>
                </div>
              </div>
            )}

            {viewMode === 'details' && selectedMember && (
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
            )}

            {isAuthorized && viewMode === 'edit_profile' && selectedMember && canEditMember(selectedMember) && (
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
            )}

            {activeSection === 'about' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8' }}>About Family Vault</h2>
                <p>
                  <strong>Family Vault</strong> (&quot;Keep your family in your heart&quot;) preserves family details, special dates, favourites, and pictures with secret-key access control and strict family isolation.
                </p>
              </div>
            )}

            {activeSection === 'mission' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Our Mission</h2>
                <p>
                  Our mission is to give families a calm, private, and reliable space to keep family stories and milestones together without public social clutter.
                </p>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8', marginBottom: '6px' }}>Privacy Policy</h2>
                <div style={{ fontSize: '12.5px', color: '#94a3b8', marginBottom: '18px' }}>
                  Last updated: December 11, 2026 &nbsp;|&nbsp; Contact: support@familyvault.app
                </div>

                <h3 style={{ color: '#f8fafc', fontSize: '16px', marginTop: '12px' }}>1. Information We Collect</h3>
                <ul>
                  <li><strong>Account &amp; Profile Details:</strong> Full name, username/identifier, relation, birth or special dates, favourite colour/food/dress, and profile or family photos you add.</li>
                  <li><strong>Vault &amp; Memory Content:</strong> Family names, generated member IDs, and photos or videos uploaded to memories.</li>
                  <li><strong>Local Browser Data:</strong> Session state and saved vault login details stored locally in your browser.</li>
                </ul>

                <h3 style={{ color: '#f8fafc', fontSize: '16px', marginTop: '14px' }}>2. Why We Collect It</h3>
                <ul>
                  <li>To run family vaults, verify family access, display profiles to authorized family members (or public directory entries only when marked public), and show upcoming reminders.</li>
                </ul>

                <h3 style={{ color: '#f8fafc', fontSize: '16px', marginTop: '14px' }}>3. Where Data Is Stored &amp; Who Can See It</h3>
                <ul>
                  <li><strong>Database &amp; Media Storage (Supabase):</strong> Records and uploaded media are stored on Supabase with Row Level Security (RLS) enabled.</li>
                  <li><strong>Access Scope:</strong> Private family data is restricted to members of that family; only profiles explicitly toggled as public appear in the public feed.</li>
                </ul>

                <h3 style={{ color: '#f8fafc', fontSize: '16px', marginTop: '14px' }}>4. Data Deletion &amp; Contact</h3>
                <ul>
                  <li>You can edit your profile details or email <strong>support@familyvault.app</strong> to request data deletion or raise a privacy concern.</li>
                </ul>
              </div>
            )}

            {activeSection === 'terms' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8', marginBottom: '6px' }}>Terms and Conditions</h2>
                <div style={{ fontSize: '12.5px', color: '#94a3b8', marginBottom: '18px' }}>
                  Last updated: December 11, 2026 &nbsp;|&nbsp; Contact: support@familyvault.app
                </div>

                <ul>
                  <li><strong>No Secret Key Recovery Warning:</strong> Family Secret Keys are hashed in the browser using PBKDF2-SHA256 before storage. <strong>No administrator or developer can view or recover a lost Secret Key.</strong> If you lose your Secret Key, vault access cannot be restored—please save a backup safely.</li>
                  <li><strong>Single Creator Ownership:</strong> Each family is created once by its creator account; members register with the shared Secret Key to receive a Member ID.</li>
                  <li><strong>User Responsibility:</strong> You must only upload photos, dates, and information you have the right to share.</li>
                </ul>
              </div>
            )}

            {activeSection === 'concern' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8' }}>Our Family Concern &amp; Safety Promise</h2>
                <p>
                  Your family data and Secret Keys remain protected—secret keys are hashed before storage and cannot be recovered by administrators, so keep a backup of your key and contact <strong>support@familyvault.app</strong> if you need assistance.
                </p>
              </div>
            )}

            {activeSection === 'cookie_policy' && (
              <div className="fv-legal-card">
                <h2 style={{ marginTop: 0, color: '#38bdf8', marginBottom: '6px' }}>Cookie Policy</h2>
                <div style={{ fontSize: '12.5px', color: '#94a3b8', marginBottom: '18px' }}>
                  Last updated: December 11, 2026 &nbsp;|&nbsp; Contact: support@familyvault.app
                </div>
                <p>
                  <strong>Family Vault</strong> uses essential browser storage (such as <code>localStorage</code>) to keep your session active, preserve your active view state across page refreshes, and remember saved vault credentials for convenience.
                </p>
                <ul>
                  <li><strong>Essential Session Storage:</strong> Stores your active login session and navigation state across refreshes.</li>
                  <li><strong>Vault Profile Convenience:</strong> Remembers your Member ID, family tag, and vault profile shortcuts per account on your device.</li>
                  <li><strong>No Ads or Third-Party Trackers:</strong> We do not use advertising cookies or cross-site tracking pixels.</li>
                  <li><strong>Managing Browser Storage:</strong> You can clear browser storage anytime in your browser settings or sign out from the sidebar.</li>
                </ul>
              </div>
            )}
          </div>

          <Footer
            onNavigateSection={(sec) => {
              setActiveSection(sec);
              setSelectedMemberId(null);
              setSelectedMemberFallback(null);
              setViewMode('list');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </main>
      </div>
    </>
  );
}