'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import playlistData from '../../playlist.json';
import AestheticQRCode from '@/components/AestheticQRCode';
import { themes } from '@/lib/themes';
import { resolveMapLocation } from '@/lib/mapLocation';
import { isVideoMedia } from '@/lib/videoValidation';
import LdrStudioPanel from '@/components/LdrStudioPanel';

const TABS = ['Theme', 'Opening', 'Hero', 'Time', 'Letter', 'LDR', 'Reasons', 'Seasons', 'Circle Wishes', 'Gallery', 'Invitation', 'Music', 'Closing'];

// ── Styles ────────────────────────────────────────────────────────
const S = {
  sideHeader: { padding: '1.25rem', borderBottom: '1px solid #1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  brand: { fontFamily: 'Playfair Display, Georgia, serif', fontStyle: 'italic', fontSize: '1rem', fontWeight: 400 },
  dot: { color: '#E11D48' },
  backBtn: { background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '0.75rem', padding: '0.3rem 0.6rem', borderRadius: '4px', border: '1px solid #262626' },
  saveBtn: (saving) => ({
    width: '100%', padding: '0.6rem', border: 'none', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 500, cursor: saving ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
    background: saving ? '#333' : 'linear-gradient(135deg, #E11D48, #9D174D)', color: '#fff',
  }),
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1.5rem', borderBottom: '1px solid #1a1a1a', flexShrink: 0 },
  topTitle: { fontSize: '0.9rem', fontWeight: 600 },
  statusPill: (color) => ({
    fontSize: '0.65rem', padding: '0.2rem 0.6rem', borderRadius: '100px', background: `${color}15`, color, border: `1px solid ${color}30`,
  }),
  previewHeader: { padding: '0.5rem 1rem', borderBottom: '1px solid #1a1a1a', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  previewLabel: { fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: '#555' },
  iframe: { flex: 1, border: 'none', width: '100%' },
  label: { display: 'block', fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.12em', color: '#666', marginBottom: '0.4rem', marginTop: '1rem' },
  input: { width: '100%', padding: '0.6rem 0.75rem', background: '#0f0f0f', border: '1px solid #222', borderRadius: '6px', color: '#f5f5f5', fontSize: '0.8rem', outline: 'none', boxSizing: 'border-box' },
  textarea: { width: '100%', padding: '0.6rem 0.75rem', background: '#0f0f0f', border: '1px solid #222', borderRadius: '6px', color: '#f5f5f5', fontSize: '0.8rem', outline: 'none', minHeight: '80px', resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' },
  sectionTitle: { fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.25rem', marginTop: '0.5rem' },
  sectionDesc: { fontSize: '0.7rem', color: '#555', marginBottom: '1rem' },
  smallBtn: (color = '#888') => ({
    background: 'none', border: `1px solid ${color}30`, borderRadius: '6px', color, fontSize: '0.7rem', padding: '0.3rem 0.7rem', cursor: 'pointer', transition: 'all 0.15s',
  }),
  uploadBox: { border: '2px dashed #262626', borderRadius: '8px', padding: '1.5rem', textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.2s', marginTop: '0.5rem' },
  uploadThumb: { width: '60px', height: '60px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #333' },
  cardWrap: { background: '#0f0f0f', border: '1px solid #1a1a1a', borderRadius: '10px', padding: '1rem', marginBottom: '0.75rem' },
};

// ── Theme Tab ───────────────────────────────────────────────────────
function TabTheme({ data, set }) {
  const currentTheme = data.theme || 'classic-light';

  return (<>
    <div style={S.sectionTitle}>Visual Theme</div>
    <div style={S.sectionDesc}>Choose the color palette and atmosphere for this gift.</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
      {Object.entries(themes).map(([id, info]) => {
        const isActive = currentTheme === id;
        const previewColors = info.previewColors || [info.bg, info.surface, info.accent, info.particle];
        return (
          <button
            key={id}
            type="button"
            onClick={() => set('theme', id)}
            style={{
              background: `linear-gradient(145deg, ${info.bg}, ${info.surface})`,
              border: isActive ? `2px solid ${info.accent}` : '1px solid #303030',
              borderRadius: '10px',
              padding: '0.85rem 0.65rem',
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.55rem',
              cursor: 'pointer',
              transition: 'transform 0.2s, border-color 0.2s',
              boxShadow: isActive ? `0 0 0 2px #080808, 0 0 0 3px ${info.accent}` : '0 8px 20px rgba(0,0,0,0.18)',
              color: info.text,
            }}
          >
            {info.special && (
              <span style={{
                padding: '0.18rem 0.45rem', borderRadius: '999px',
                background: info.accent, color: info.bg, fontSize: '0.52rem',
                fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
              }}>Special</span>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '4px' }}>
              {previewColors.map((color, index) => (
                <span key={`${color}-${index}`} style={{
                  width: '16px', height: '16px', borderRadius: '50%', background: color,
                  border: `1px solid ${info.text}35`, boxShadow: '0 2px 5px rgba(0,0,0,0.16)',
                }} />
              ))}
            </div>
            <span style={{
              color: info.text, fontSize: '0.7rem', lineHeight: 1.25,
              textAlign: 'center', fontWeight: isActive ? 700 : 500,
            }}>
              {info.name}
            </span>
            {info.description && (
              <span style={{ color: info.textMuted, fontSize: '0.58rem', lineHeight: 1.35, textAlign: 'center' }}>
                {info.description}
              </span>
            )}
          </button>
        );
      })}
    </div>
  </>);
}

// ── Field Components ──────────────────────────────────────────────
function Field({ label, value, onChange, multiline, placeholder, type = 'text', help }) {
  return (
    <>
      <label style={S.label}>{label}</label>
      {multiline ? (
        <textarea style={S.textarea} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input type={type} style={S.input} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
      {help && <p style={{ margin: '0.35rem 0 0', color: '#666', fontSize: '0.67rem', lineHeight: 1.45 }}>{help}</p>}
    </>
  );
}

function Toggle({ label, desc, value, onChange }) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: '12px', cursor: 'pointer', padding: '12px 14px',
        background: value ? 'rgba(139,92,246,0.08)' : '#111',
        border: `1px solid ${value ? '#8B5CF6' : '#1f1f1f'}`,
        borderRadius: '10px', marginBottom: '10px', userSelect: 'none',
        transition: 'all 0.2s'
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '12px', fontWeight: 600, color: value ? '#a78bfa' : '#aaa', marginBottom: '2px' }}>{label}</div>
        {desc && <div style={{ fontSize: '11px', color: '#555', lineHeight: 1.4 }}>{desc}</div>}
      </div>
      <div style={{
        width: '40px', height: '22px', borderRadius: '11px', flexShrink: 0,
        background: value ? '#8B5CF6' : '#2a2a2a',
        border: `1px solid ${value ? '#8B5CF6' : '#333'}`,
        position: 'relative', transition: 'background 0.2s'
      }}>
        <div style={{
          position: 'absolute', top: '3px',
          left: value ? '20px' : '3px',
          width: '14px', height: '14px', borderRadius: '50%',
          background: value ? '#fff' : '#555',
          transition: 'left 0.2s, background 0.2s'
        }} />
      </div>
    </div>
  );
}

function FileUpload({ label, slug, currentUrl, onUploaded, onRemove, accept = 'image/*,video/*,audio/*' }) {
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // Reset input to allow re-selecting the same file if needed
    if (!file) return;
    setUploading(true);
    setSuccess(false);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('slug', slug);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (data.url) {
        onUploaded(data.url);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch { /* ignore */ }
    setUploading(false);
  };

  return (
    <div>
      <label style={S.label}>{label}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {currentUrl ? (
          <div style={{ position: 'relative' }}>
            {/\.(mp4|webm|mov)$/i.test(currentUrl) ? (
              <video src={currentUrl} style={{ ...S.uploadThumb, objectFit: 'cover' }} muted playsInline preload="metadata" />
            ) : /\.(mp3|wav|ogg|m4a)$/i.test(currentUrl) ? (
              <div style={{ ...S.uploadThumb, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#262626', fontSize: '1.2rem' }}>🎵</div>
            ) : (
              <img src={currentUrl} alt="" style={S.uploadThumb} onError={(e) => e.target.style.display='none'} />
            )}
            {onRemove && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onRemove();
                }}
                style={{
                  position: 'absolute', top: '-6px', right: '-6px', width: '20px', height: '20px',
                  borderRadius: '50%', background: '#EF4444', color: 'white', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', fontSize: '12px', border: 'none',
                  cursor: 'pointer', boxShadow: '0 2px 4px rgba(0,0,0,0.3)', zIndex: 10
                }}
              >
                ✕
              </button>
            )}
          </div>
        ) : null}
        <label style={{ 
          ...S.uploadBox, 
          flex: 1, 
          fontSize: '0.75rem', 
          color: success ? '#22c55e' : '#555', 
          borderColor: success ? '#22c55e' : '#262626',
          position: 'relative' 
        }}>
          {uploading ? 'Uploading...' : success ? '✓ Upload Successful!' : 'Click to upload'}
          <input type="file" style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }} onChange={handleFile} accept={accept} />
        </label>
      </div>
    </div>
  );
}

// ── Tab Panels ────────────────────────────────────────────────────

// ── Preset UI Helper ─────────────────────────────────────────────
function PresetGrid({ presets, currentId, onApply }) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-6">
      {presets.map((preset) => {
        const isActive = currentId === preset.id;
        return (
          <button
            key={preset.id}
            onClick={() => onApply(preset)}
            className={`rounded-xl p-4 text-left transition-all border-2 ${
              isActive
                ? 'border-[#E11D48] bg-[#E11D48]/10 shadow-[0_0_20px_rgba(225,29,72,0.15)]'
                : 'border-[#222] bg-[#111] hover:border-[#444]'
            }`}
          >
            <div className="text-base mb-1">{preset.name}</div>
            <div className={`text-[0.65rem] ${isActive ? 'text-[#F472B6]' : 'text-[#666]'}`}>{preset.desc}</div>
          </button>
        );
      })}
    </div>
  );
}

// ── Opening Presets ──────────────────────────────────────────────
const OPENING_PRESETS = [
  { id: 'romantic', name: '💌 Romantic', desc: 'A gift for someone special', subtitle: 'something made just for you' },
  { id: 'birthday', name: '🎂 Birthday', desc: 'Happy birthday surprise', subtitle: 'happy birthday, my love' },
  { id: 'anniversary', name: '💍 Anniversary', desc: 'Celebrating your love', subtitle: 'for the love of my life' },
  { id: 'justbecause', name: '✨ Just Because', desc: 'No occasion needed', subtitle: 'because you deserve this' },
];

function TabOpening({ data, set }) {
  const currentPreset = OPENING_PRESETS.find(p => p.subtitle === data.gateSubtitle)?.id || null;

  return (<>
    <div style={S.sectionTitle}>Choose a Preset</div>
    <div style={S.sectionDesc}>Quick-start with a subtitle template.</div>
    <PresetGrid
      presets={OPENING_PRESETS}
      currentId={currentPreset}
      onApply={(preset) => set('gateSubtitle', preset.subtitle)}
    />
    <div className="w-full h-px bg-[#1a1a1a] mb-4" />
    <div style={S.sectionTitle}>Gate Screen</div>
    <div style={S.sectionDesc}>The first thing visitors see before entering.</div>
    <Field label="Gate Subtitle" value={data.gateSubtitle} onChange={(v) => set('gateSubtitle', v)} placeholder="a gift for someone special" />
    <div className="mt-3">
      <Toggle
        label="🌸 Matikan Animasi Kelopak Bunga (Opening Fountain)"
        desc="Lewati animasi letupan 300 kelopak bunga saat amplop dibuka, langsung masuk ke isi kado."
        value={data.disableFountain ?? false}
        onChange={(v) => set('disableFountain', v)}
      />
    </div>
    <div className="w-full h-px bg-[#1a1a1a] my-4" />
    <div style={S.sectionTitle}>🔒 Secret PIN Protection (Optional)</div>
    <div style={S.sectionDesc}>Lindungi gift dengan 4 - 6 digit PIN rahasia sebelum penerima bisa membukanya.</div>
    <Toggle
      label="🔒 Aktifkan Security PIN Gate"
      desc="Penerima wajib memasukkan PIN rahasia terlebih dahulu."
      value={data.pinEnabled ?? false}
      onChange={(v) => set('pinEnabled', v)}
    />
    {data.pinEnabled && (
      <div className="mt-3 space-y-3 pl-3 border-l-2 border-accent/30">
        <Field
          label="Secret PIN Code (Max 6 Digit)"
          value={data.pinCode || ''}
          onChange={(v) => set('pinCode', v.replace(/\D/g, '').slice(0, 6))}
          placeholder="contoh: 240722 atau 1234"
        />
        <Field
          label="PIN Hint / Clue (Opsional)"
          value={data.pinHint || ''}
          onChange={(v) => set('pinHint', v)}
          placeholder="contoh: Tanggal jadian kita ✨"
        />
      </div>
    )}
  </>);
}

// ── Hero Presets ─────────────────────────────────────────────────
const HERO_PRESETS = [
  { id: 'bloom', name: '🌸 In Bloom', desc: 'A love letter in bloom', preTitle: 'a love letter in bloom', line1: 'For You,', line2: 'My Everything', subtitle: 'Every petal holds a whisper of how much you mean to me.' },
  { id: 'stars', name: '🌙 Starlit', desc: 'Written under the stars', preTitle: 'written under the stars', line1: 'To The One', line2: 'Who Holds My Heart', subtitle: 'Every star in the sky reminds me of a reason I love you.' },
  { id: 'ocean', name: '🌊 Deep as the Ocean', desc: 'An ocean of feelings', preTitle: 'an ocean of feelings', line1: 'My Love,', line2: 'My Safe Harbor', subtitle: 'In the vastness of everything, you are my calm and my depth.' },
  { id: 'timeless', name: '⏳ Timeless', desc: 'Beyond time itself', preTitle: 'beyond time itself', line1: 'Forever,', line2: 'Begins With You', subtitle: 'Time stands still whenever I look into your eyes.' },
];

function TabHero({ data, set }) {
  const currentPreset = HERO_PRESETS.find(p => p.preTitle === data.heroPreTitle)?.id || null;

  const applyPreset = (preset) => {
    set('heroPreTitle', preset.preTitle);
    set('heroLine1', preset.line1);
    set('heroLine2', preset.line2);
    set('heroLine3', preset.line3 || '');
    set('heroSubtitle', preset.subtitle);
  };

  return (<>
    <div style={S.sectionTitle}>Choose a Preset</div>
    <div style={S.sectionDesc}>Pick a hero theme to start.</div>
    <PresetGrid presets={HERO_PRESETS} currentId={currentPreset} onApply={applyPreset} />
    <div className="w-full h-px bg-[#1a1a1a] mb-4" />
    <div style={S.sectionTitle}>Hero Section</div>
    <div style={S.sectionDesc}>The big opening moment after the gate.</div>
    <Field label="Pre-title" value={data.heroPreTitle} onChange={(v) => set('heroPreTitle', v)} placeholder="to my dearest" />
    <Field label="Hero Line 1" value={data.heroLine1} onChange={(v) => set('heroLine1', v)} placeholder="Name," />
    <Field label="Hero Line 2" value={data.heroLine2} onChange={(v) => set('heroLine2', v)} placeholder="you are my everything." />
    <Field label="Hero Line 3 (Opsional)" value={data.heroLine3} onChange={(v) => set('heroLine3', v)} placeholder="Baris tambahan / nama lengkap (opsional)" />
    <Field label="Subtitle" value={data.heroSubtitle} onChange={(v) => set('heroSubtitle', v)} placeholder="scroll to unwrap your gift" />
  </>);
}

// ── Time Presets ─────────────────────────────────────────────────
const TIME_PRESETS = [
  { id: 'met', name: '🤝 First Met', desc: 'Since the day we met', subtitle: 'time since', title: 'We First Met' },
  { id: 'dating', name: '💘 Started Dating', desc: 'Since we became us', subtitle: 'days of', title: 'Loving You' },
  { id: 'wedding', name: '💍 Wedding Day', desc: 'Since we tied the knot', subtitle: 'happily', title: 'Ever After' },
  { id: 'together', name: '⏳ Time Together', desc: 'General time tracker', subtitle: 'time spent', title: 'Together' },
];

function TabTime({ data, set }) {
  const currentPreset = TIME_PRESETS.find(p => p.title === data.timeTitle)?.id || null;

  const applyPreset = (preset) => {
    set('timeTitle', preset.title);
    set('timeSubtitle', preset.subtitle);
    if (!data.timeEnabled) set('timeEnabled', true);
  };

  return (<>
    <div style={S.sectionTitle}>Time Counter</div>
    <div style={S.sectionDesc}>An aesthetic timer showing how long you've been together.</div>
    
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>Enable Section</div>
        <div style={{ fontSize: '0.75rem', color: '#888' }}>Show or hide this section on the live page</div>
      </div>
      <button 
        onClick={() => set('timeEnabled', !data.timeEnabled)}
        style={{
          width: '48px', height: '24px', borderRadius: '12px',
          background: data.timeEnabled ? '#22C55E' : '#333',
          position: 'relative', transition: 'all 0.2s'
        }}
      >
        <div style={{
          width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
          position: 'absolute', top: '2px', left: data.timeEnabled ? '26px' : '2px',
          transition: 'all 0.2s'
        }} />
      </button>
    </div>

    <div className="w-full h-px bg-[#1a1a1a] mb-4" />

    <div style={{ opacity: data.timeEnabled ? 1 : 0.5, pointerEvents: data.timeEnabled ? 'auto' : 'none' }}>
      <div style={S.sectionTitle}>Choose a Preset</div>
      <PresetGrid presets={TIME_PRESETS} currentId={currentPreset} onApply={applyPreset} />
      
      <Field label="Start Date" value={data.timeStartDate || ''} onChange={(v) => set('timeStartDate', v)} placeholder="YYYY-MM-DD" />
      <div style={{ fontSize: '0.7rem', color: '#666', marginTop: '-0.5rem', marginBottom: '1rem' }}>Format: YYYY-MM-DD (e.g. 2022-02-14)</div>
      
      <div style={{ marginBottom: '12px' }}>
        <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', fontWeight: 600 }}>Timezone</div>
        <select 
          style={{ ...S.input, appearance: 'auto', marginBottom: 0 }}
          value={data.timeZone || 'Asia/Jakarta'}
          onChange={(e) => set('timeZone', e.target.value)}
        >
          <option value="Asia/Jakarta">WIB (Asia/Jakarta)</option>
          <option value="Asia/Makassar">WITA (Asia/Makassar)</option>
          <option value="Asia/Jayapura">WIT (Asia/Jayapura)</option>
          <option value="UTC">UTC</option>
          <option value="Europe/Berlin">Waktu Jerman (Europe/Berlin)</option>
        </select>
      </div>
      
      <Field label="Pre-title" value={data.timeSubtitle} onChange={(v) => set('timeSubtitle', v)} placeholder="days of" />
      <Field label="Main Title" value={data.timeTitle} onChange={(v) => set('timeTitle', v)} placeholder="Loving You" />
    </div>
  </>);
}

// ── Letter Presets ───────────────────────────────────────────────
const LETTER_PRESETS = [
  {
    id: 'classic', name: '💐 Classic Romance', desc: 'Traditional love letter',
    preTitle: 'from my heart', h1: 'You are my', h2: 'wildest dream', h3: 'come true.',
    text: [
      'In a world full of ordinary moments, you are the extraordinary one. The way you laugh, the way you care, the way you simply exist, it fills every corner of my world with something I never knew I needed.',
      'These flowers are not enough. No words ever could be. But they carry every unspoken feeling I hold for you, pressed between their petals like tiny love letters waiting to be found.'
    ],
    signOff: '- Always yours 🌹',
  },
  {
    id: 'poetic', name: '🖋️ Poetic Soul', desc: 'Lyrical and dreamy',
    preTitle: 'a poem for your soul', h1: 'In every', h2: 'quiet moment', h3: 'I find you.',
    text: [
      'If my love were a poem, it would have no ending, just verses that keep unfolding, each line softer than the last, each word a little closer to the truth of what you mean to me.',
      'You are not a chapter in my story. You are the space between every line, the pause that makes everything else make sense.'
    ],
    signOff: '- Written in starlight ✦',
  },
  {
    id: 'heartfelt', name: '🤍 Heartfelt & Honest', desc: 'Simple and sincere',
    preTitle: 'honestly, from me to you', h1: 'I just', h2: 'love you', h3: 'that\'s all.',
    text: [
      'I\'m not great with words, and maybe I don\'t always say it right. But you should know, every single day, in ways I can\'t always explain, you make my world better just by being in it.',
      'This is my way of telling you what I sometimes forget to say out loud: you are enough, you are loved, and you are the best thing that ever happened to me.'
    ],
    signOff: '- With all of me ❤️',
  },
  {
    id: 'nostalgic', name: '📷 Nostalgic Memory', desc: 'Looking back at your love story',
    preTitle: 'a letter through time', h1: 'Remember when', h2: 'it all began', h3: ', I do.',
    text: [
      'Do you remember the first time our eyes met? I didn\'t know it then, but that was the moment everything changed. The world didn\'t get louder, it got quieter, like it was making room for you.',
      'Every memory with you feels like a photograph I never want to lose. The laughter, the quiet moments, even the storms, they all led us here, and I wouldn\'t trade a single one.'
    ],
    signOff: '- From the beginning, until forever 🕰️',
  },
];

function TabLetter({ data, set }) {
  const paragraphs = Array.isArray(data.introText) ? data.introText : [data.introText || ''];
  const setPara = (idx, val) => {
    const next = [...paragraphs];
    next[idx] = val;
    set('introText', next);
  };
  const addPara = () => set('introText', [...paragraphs, '']);
  const removePara = (idx) => set('introText', paragraphs.filter((_, i) => i !== idx));

  const currentPreset = LETTER_PRESETS.find(p => p.preTitle === data.introPreTitle)?.id || null;

  const applyPreset = (preset) => {
    set('introPreTitle', preset.preTitle);
    set('introHeadline1', preset.h1);
    set('introHeadline2', preset.h2);
    set('introHeadline3', preset.h3);
    set('introText', [...preset.text]);
    set('introSignOff', preset.signOff);
  };

  return (<>
    <div style={S.sectionTitle}>Choose a Preset</div>
    <div style={S.sectionDesc}>Pick a writing style for the love letter.</div>
    <PresetGrid presets={LETTER_PRESETS} currentId={currentPreset} onApply={applyPreset} />
    <div className="w-full h-px bg-[#1a1a1a] mb-4" />
    <div style={S.sectionTitle}>Love Letter</div>
    <div style={S.sectionDesc}>The heartfelt letter section, styled like a candlelight note.</div>
    <Field label="Pre-title" value={data.introPreTitle} onChange={(v) => set('introPreTitle', v)} placeholder="from my heart" />
    <Field label="Headline 1" value={data.introHeadline1} onChange={(v) => set('introHeadline1', v)} placeholder="You are my" />
    <Field label="Headline 2 (accent)" value={data.introHeadline2} onChange={(v) => set('introHeadline2', v)} placeholder="wildest dream" />
    <Field label="Headline 3" value={data.introHeadline3} onChange={(v) => set('introHeadline3', v)} placeholder="come true." />
    <label style={S.label}>Body Paragraphs</label>
    {paragraphs.map((p, i) => (
      <div key={i} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        <textarea style={{ ...S.textarea, flex: 1, minHeight: '60px' }} value={p} onChange={(e) => setPara(i, e.target.value)} />
        {paragraphs.length > 1 && <button style={S.smallBtn('#EF4444')} onClick={() => removePara(i)}>×</button>}
      </div>
    ))}
    <button style={S.smallBtn('#22C55E')} onClick={addPara}>+ Add Paragraph</button>
    <Field label="Sign-off" value={data.introSignOff} onChange={(v) => set('introSignOff', v)} placeholder="with all my love" />
  </>);
}

// ── Reasons Presets ──────────────────────────────────────────────
const REASONS_PRESETS = [
  {
    id: 'qualities', name: '✦ Beautiful Qualities', desc: 'What makes them special',
    title1: 'The Reasons', title2: 'I Love You',
    cards: [
      { title: 'Your Laugh', desc: 'The sound that makes every room feel like home.' },
      { title: 'Your Patience', desc: 'How you wait for me even when I take too long.' },
      { title: 'Your Kindness', desc: 'The way you care without ever being asked.' },
      { title: 'Your Courage', desc: 'How you face the world even on the hardest days.' },
      { title: 'Your Warmth', desc: 'The feeling of being next to you on a quiet night.' },
      { title: 'Your Presence', desc: 'Just being with you is more than enough.' },
    ],
  },
  {
    id: 'moments', name: '📸 Precious Moments', desc: 'Memories that define your love',
    title1: 'Moments That', title2: 'Made Me Yours',
    cards: [
      { title: 'Our First Talk', desc: 'The conversation that changed everything.' },
      { title: 'Late Night Calls', desc: 'Hours of silence that somehow said everything.' },
      { title: 'The First Trip', desc: 'Getting lost together and finding ourselves.' },
      { title: 'That Rainy Day', desc: 'When we chose to stay instead of running.' },
      { title: 'Your Birthday', desc: 'Seeing you happy made the world make sense.' },
      { title: 'Right Now', desc: 'Because every moment with you is a reason.' },
    ],
  },
  {
    id: 'promises', name: '🤝 Promises', desc: 'Things you vow to always do',
    title1: 'I Promise', title2: 'To Always',
    cards: [
      { title: 'Listen First', desc: 'To hear your heart before I speak my mind.' },
      { title: 'Choose You', desc: 'Every morning, every argument, every time.' },
      { title: 'Make You Laugh', desc: 'Even when the world tries to make you cry.' },
      { title: 'Hold You Close', desc: 'On the good days, the bad days, and the quiet ones.' },
      { title: 'Be Honest', desc: 'Even when the truth is hard to say out loud.' },
      { title: 'Never Give Up', desc: 'On us, on you, on everything we\'ve built.' },
    ],
  },
  {
    id: 'gratitude', name: '🙏 Gratitude', desc: 'Things you\'re thankful for',
    title1: 'Thank You', title2: 'For Everything',
    cards: [
      { title: 'Your Trust', desc: 'For letting me into the parts of you no one sees.' },
      { title: 'Your Forgiveness', desc: 'For loving me through my worst days.' },
      { title: 'Your Dreams', desc: 'For sharing your future with me in it.' },
      { title: 'Your Effort', desc: 'For never giving up on what we have.' },
      { title: 'Your Love', desc: 'For choosing me when you could choose anyone.' },
      { title: 'Being You', desc: 'For being exactly who you are, nothing more, nothing less.' },
    ],
  },
];

function TabReasons({ data, set }) {
  const reasons = data.reasons || [];
  const reasonsEnabled = data.reasonsEnabled !== undefined
    ? Boolean(data.reasonsEnabled)
    : Boolean(data.reasons && data.reasons.length > 0);

  const setReason = (idx, key, val) => {
    const next = [...reasons];
    next[idx] = { ...next[idx], [key]: val };
    set('reasons', next);
  };
  const addReason = () => {
    set('reasons', [...reasons, { title: '', desc: '' }]);
    if (!reasonsEnabled) set('reasonsEnabled', true);
  };
  const removeReason = (idx) => set('reasons', reasons.filter((_, i) => i !== idx));

  const currentPreset = REASONS_PRESETS.find(p => p.title1 === data.reasonsTitle1 && p.title2 === data.reasonsTitle2)?.id || null;

  const applyPreset = (preset) => {
    set('reasonsTitle1', preset.title1);
    set('reasonsTitle2', preset.title2);
    set('reasons', preset.cards.map(c => ({ ...c })));
    if (!reasonsEnabled) set('reasonsEnabled', true);
  };

  return (<>
    <div style={S.sectionTitle}>Reasons Section</div>
    <div style={S.sectionDesc}>Tap-to-reveal cards detailing reasons why you love or appreciate them.</div>

    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>Enable Section</div>
        <div style={{ fontSize: '0.75rem', color: '#888' }}>Show or hide this section on the live page</div>
      </div>
      <button 
        type="button"
        onClick={() => {
          const next = !reasonsEnabled;
          set('reasonsEnabled', next);
          if (next && (!data.reasons || data.reasons.length === 0)) {
            applyPreset(REASONS_PRESETS[0]);
          }
        }}
        style={{
          width: '48px', height: '24px', borderRadius: '12px',
          background: reasonsEnabled ? '#22C55E' : '#333',
          position: 'relative', transition: 'all 0.2s',
          cursor: 'pointer', border: 'none', padding: 0
        }}
        aria-label="Toggle Reasons Section"
      >
        <div style={{
          width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
          position: 'absolute', top: '2px', left: reasonsEnabled ? '26px' : '2px',
          transition: 'all 0.2s'
        }} />
      </button>
    </div>

    <div className="w-full h-px bg-[#1a1a1a] mb-4" />

    <div style={{ opacity: reasonsEnabled ? 1 : 0.5, pointerEvents: reasonsEnabled ? 'auto' : 'none' }}>
      <div style={S.sectionTitle}>Choose a Preset</div>
      <div style={S.sectionDesc}>Pick a theme for the reason cards.</div>
      <PresetGrid presets={REASONS_PRESETS} currentId={currentPreset} onApply={applyPreset} />
      <div className="w-full h-px bg-[#1a1a1a] mb-4" />
      <div style={S.sectionTitle}>Reason Cards Details</div>
      <div style={S.sectionDesc}>Tap-to-reveal cards. Each has a title and description.</div>
      <Field label="Section Title 1" value={data.reasonsTitle1} onChange={(v) => set('reasonsTitle1', v)} placeholder="The Reasons" />
      <Field label="Section Title 2" value={data.reasonsTitle2} onChange={(v) => set('reasonsTitle2', v)} placeholder="I Love You" />
      {reasons.map((r, i) => (
        <div key={i} style={S.cardWrap}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.7rem', color: '#555' }}>Reason {i + 1}</span>
            <button style={S.smallBtn('#EF4444')} onClick={() => removeReason(i)}>Remove</button>
          </div>
          <Field label="Title" value={r.title} onChange={(v) => setReason(i, 'title', v)} placeholder="Your Smile" />
          <Field label="Description" value={r.desc} onChange={(v) => setReason(i, 'desc', v)} placeholder="It lights up my world." />
        </div>
      ))}
      <button style={S.smallBtn('#22C55E')} onClick={addReason}>+ Add Reason</button>
    </div>
  </>);
}


// ── Seasons Presets ───────────────────────────────────────────────
const SEASON_PRESETS = [
  {
    id: 'seasons',
    name: '🍂 Seasons',
    desc: 'Classic four seasons metaphor',
    title1: 'A Love For',
    title2: 'Every Season',
    hint: 'tap each season to discover its meaning',
    cards: [
      { icon: 'spring', name: 'Spring', teaser: 'where it all began', message: 'Like the first bloom after a long winter, you arrived when I least expected, and everything grew.' },
      { icon: 'summer', name: 'Summer', teaser: 'when love was loudest', message: 'In the fullness of us, I felt the sun from the inside. No distance, no doubt, just warmth.' },
      { icon: 'autumn', name: 'Autumn', teaser: 'beautiful even as things changed', message: 'Loving you through change taught me that some things don\'t need to stay the same to stay beautiful.' },
      { icon: 'winter', name: 'Winter', teaser: 'I stayed, and I\'d stay again', message: 'In the quiet and the cold, I chose you still. I will always choose you still.' },
    ],
  },
  {
    id: 'flowers',
    name: '🌹 Flowers',
    desc: 'Each bloom tells a love story',
    title1: 'A Garden of',
    title2: 'Love Letters',
    hint: 'tap each flower to read its message',
    cards: [
      { icon: 'rose', name: 'Rose', teaser: 'passion that never fades', message: 'You are the red that burns through gray days, bold, unwavering, a love that refuses to be quiet.' },
      { icon: 'tulip', name: 'Tulip', teaser: 'a perfect declaration', message: 'If I could only say it once, I\'d say it with you. You are my favorite first and my favorite always.' },
      { icon: 'lily', name: 'Lily', teaser: 'devotion without condition', message: 'You didn\'t ask me to be more, and somehow that made me want to give you everything.' },
      { icon: 'sunflower', name: 'Sunflower', teaser: 'always turning toward you', message: 'No matter where I stand, I find myself facing you. You are the light I follow home.' },
    ],
  },
  {
    id: 'timeofday',
    name: '🌅 Time of Day',
    desc: 'From dawn to midnight',
    title1: 'Every Hour',
    title2: 'Is Yours',
    hint: 'tap each moment to unfold its story',
    cards: [
      { icon: 'sunrise', name: 'Sunrise', teaser: 'the promise of beginning', message: 'Every morning I wake up choosing you. Not because I have to, because every dawn feels incomplete without the thought of you.' },
      { icon: 'noon', name: 'Noon', teaser: 'love at its brightest', message: 'In the loudest, busiest parts of my day, you are the stillness I carry. The calm center in all the noise.' },
      { icon: 'dusk', name: 'Dusk', teaser: 'when the world softens', message: 'There\'s a golden hour that only exists when I\'m near you, when everything slows, and the light paints us just right.' },
      { icon: 'midnight', name: 'Midnight', teaser: 'secrets only we know', message: 'In the quiet dark, with nothing left but honesty, that\'s where I love you most. Where pretending is impossible.' },
    ],
  },
  {
    id: 'keepsakes',
    name: '🕯️ Keepsakes',
    desc: 'Treasured mementos of love',
    title1: 'The Things',
    title2: 'I Keep Close',
    hint: 'tap each keepsake to reveal its meaning',
    cards: [
      { icon: 'candle', name: 'The Flame', teaser: 'a light that never dims', message: 'Even in the darkest corners of doubt, your love is the candle I hold, small but unwavering, enough to find my way.' },
      { icon: 'letter', name: 'The Letter', teaser: 'words folded with care', message: 'If I wrote you a letter every day, they would all say the same thing in different ways: I am better because of you.' },
      { icon: 'ring', name: 'The Promise', teaser: 'unbroken and unending', message: 'Not a promise of perfection, but of presence. I will stay, I will try, I will choose you over and over again.' },
      { icon: 'key', name: 'The Key', teaser: 'you unlocked everything', message: 'Before you, there were rooms in my heart I didn\'t know existed. You didn\'t just open them, you filled them.' },
    ],
  },
];

function TabSeasons({ data, set }) {
  const seasons = data.seasons || [];
  const setSeason = (idx, key, val) => {
    const next = [...seasons];
    next[idx] = { ...next[idx], [key]: val };
    set('seasons', next);
  };

  // Detect current preset
  const detectPreset = () => {
    for (const preset of SEASON_PRESETS) {
      if (data.seasonsTitle1 === preset.title1 && data.seasonsTitle2 === preset.title2) return preset.id;
    }
    return null;
  };

  const seasonsEnabled = data.seasonsEnabled !== undefined
    ? Boolean(data.seasonsEnabled)
    : Boolean(data.seasons && data.seasons.length > 0);

  const applyPreset = (preset) => {
    set('seasonsTitle1', preset.title1);
    set('seasonsTitle2', preset.title2);
    set('seasonsHint', preset.hint);
    set('seasons', preset.cards.map(c => ({ ...c })));
    if (!seasonsEnabled) set('seasonsEnabled', true);
  };

  const currentPreset = detectPreset();

  // All icon keys for the dropdown
  const allIcons = [
    { value: 'spring', label: 'Spring (Leaf)' }, { value: 'summer', label: 'Summer (Sun)' },
    { value: 'autumn', label: 'Autumn (Tree)' }, { value: 'winter', label: 'Winter (Snowflake)' },
    { value: 'rose', label: 'Rose' }, { value: 'tulip', label: 'Tulip' },
    { value: 'lily', label: 'Lily' }, { value: 'sunflower', label: 'Sunflower' },
    { value: 'sunrise', label: 'Sunrise' }, { value: 'noon', label: 'Noon' },
    { value: 'dusk', label: 'Dusk' }, { value: 'midnight', label: 'Midnight' },
    { value: 'ocean', label: 'Ocean' }, { value: 'mountain', label: 'Mountain' },
    { value: 'forest', label: 'Forest' }, { value: 'desert', label: 'Desert' },
    { value: 'candle', label: 'Candle' }, { value: 'letter', label: 'Letter' },
    { value: 'ring', label: 'Ring' }, { value: 'key', label: 'Key' },
    { value: 'sun', label: 'Sun' }, { value: 'moon', label: 'Moon' },
    { value: 'star', label: 'Star' }, { value: 'heart', label: 'Heart' },
    { value: 'coffee', label: 'Coffee' }, { value: 'music', label: 'Music' },
    { value: 'sparkles', label: 'Sparkles' }, { value: 'clock', label: 'Clock (Time)' },
  ];

  return (<>
    <div style={S.sectionTitle}>Seasons Metaphor</div>
    <div style={S.sectionDesc}>An interactive 4-card metaphor section (Seasons, Flowers, Time, or Keepsakes).</div>

    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>Enable Section</div>
        <div style={{ fontSize: '0.75rem', color: '#888' }}>Show or hide this section on the live page</div>
      </div>
      <button 
        type="button"
        onClick={() => {
          const next = !seasonsEnabled;
          set('seasonsEnabled', next);
          if (next && (!data.seasons || data.seasons.length === 0)) {
            applyPreset(SEASON_PRESETS[0]);
          }
        }}
        style={{
          width: '48px', height: '24px', borderRadius: '12px',
          background: seasonsEnabled ? '#22C55E' : '#333',
          position: 'relative', transition: 'all 0.2s',
          cursor: 'pointer', border: 'none', padding: 0
        }}
        aria-label="Toggle Seasons Section"
      >
        <div style={{
          width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
          position: 'absolute', top: '2px', left: seasonsEnabled ? '26px' : '2px',
          transition: 'all 0.2s'
        }} />
      </button>
    </div>

    <div className="w-full h-px bg-[#1a1a1a] mb-4" />

    <div style={{ opacity: seasonsEnabled ? 1 : 0.5, pointerEvents: seasonsEnabled ? 'auto' : 'none' }}>
      <div style={S.sectionTitle}>Choose a Preset</div>
      <div style={S.sectionDesc}>Select a metaphor theme, or customize below.</div>

    <div className="grid grid-cols-2 gap-3 mb-6">
      {SEASON_PRESETS.map((preset) => {
        const isActive = currentPreset === preset.id;
        return (
          <button
            key={preset.id}
            onClick={() => applyPreset(preset)}
            className={`rounded-xl p-4 text-left transition-all border-2 ${
              isActive
                ? 'border-[#E11D48] bg-[#E11D48]/10 shadow-[0_0_20px_rgba(225,29,72,0.15)]'
                : 'border-[#222] bg-[#111] hover:border-[#444]'
            }`}
          >
            <div className="text-base mb-1">{preset.name}</div>
            <div className={`text-[0.65rem] ${isActive ? 'text-[#F472B6]' : 'text-[#666]'}`}>{preset.desc}</div>
            <div className="flex gap-2 mt-3">
              {preset.cards.map((c, ci) => (
                <div key={ci} className={`w-6 h-6 rounded-full flex items-center justify-center text-[0.5rem] ${isActive ? 'bg-[#E11D48]/20 text-[#F472B6]' : 'bg-[#222] text-[#888]'}`}>
                  {ci + 1}
                </div>
              ))}
            </div>
          </button>
        );
      })}
    </div>

    <div className="w-full h-px bg-[#1a1a1a] mb-4" />

    <div style={S.sectionTitle}>Section Titles</div>
    <div style={S.sectionDesc}>Customize the heading and hint text.</div>
    <Field label="Section Title 1" value={data.seasonsTitle1} onChange={(v) => set('seasonsTitle1', v)} placeholder="A Love For" />
    <Field label="Section Title 2" value={data.seasonsTitle2} onChange={(v) => set('seasonsTitle2', v)} placeholder="Every Season" />
    <Field label="Hint Text" value={data.seasonsHint} onChange={(v) => set('seasonsHint', v)} placeholder="tap each season to discover its meaning" />

    <div className="w-full h-px bg-[#1a1a1a] my-4" />

    <div style={S.sectionTitle}>Cards</div>
    <div style={S.sectionDesc}>Edit each card individually.</div>
    {seasons.map((s, i) => {
      const fallbackIcons = ['spring', 'summer', 'autumn', 'winter'];
      const currentIcon = s.icon || fallbackIcons[i % 4];
      return (
        <div key={i} style={S.cardWrap}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '0.75rem', color: '#666', marginBottom: '4px', fontWeight: 600 }}>Card Icon</div>
            <select 
              style={{ ...S.input, appearance: 'auto', marginBottom: 0 }}
              value={currentIcon}
              onChange={(e) => setSeason(i, 'icon', e.target.value)}
            >
              {allIcons.map(ic => (
                <option key={ic.value} value={ic.value}>{ic.label}</option>
              ))}
            </select>
          </div>
          <Field label={`Card ${i + 1} Name`} value={s.name} onChange={(v) => setSeason(i, 'name', v)} placeholder="e.g. Morning / Spring" />
          <Field label="Teaser" value={s.teaser} onChange={(v) => setSeason(i, 'teaser', v)} placeholder="short teaser" />
          <Field label="Full Message" value={s.message} onChange={(v) => setSeason(i, 'message', v)} placeholder="expanded message" multiline />
        </div>
      );
    })}
    </div>
  </>);
}

// ── Circle Wishes Presets ──────────────────────────────────────────
const CIRCLE_WISHES_PRESETS = [
  {
    id: 'circle',
    name: '💫 Circle of Friends',
    desc: 'Untaian pesan hangat sahabat & kerabat',
    title1: 'Circle of',
    title2: 'Heartfelt Wishes',
    subtitle: 'Untaian pesan hangat dan kenangan manis dari teman-teman tersayang untuk {recipient}.',
  },
  {
    id: 'birthday',
    name: '🎂 Birthday Wishes',
    desc: 'Ucapan ulang tahun spesial dari circle',
    title1: 'Wishes From',
    title2: 'Your Favorite People',
    subtitle: 'Doa dan ucapan tulus di hari spesialmu dari orang-orang tersayang untuk {recipient}.',
  },
  {
    id: 'farewell',
    name: '🕊️ Farewell & Journey',
    desc: 'Pesan perpisahan & kenangan terindah',
    title1: 'Memories & Wishes',
    title2: 'From All of Us',
    subtitle: 'Kenangan terindah dan doa terbaik untuk langkah barumu ke depan, {recipient}.',
  },
  {
    id: 'graduation',
    name: '🎓 Graduation & Milestone',
    desc: 'Apresiasi kelulusan & pencapaian',
    title1: 'Proud Wishes',
    title2: 'On Your Big Day',
    subtitle: 'Selamat dan sukses selalu dari sahabat dan keluarga tersayang untuk {recipient}.',
  },
];

function isAudioUrl(url) {
  if (!url || typeof url !== 'string') return false;
  return /\.(mp3|m4a|wav|ogg|aac|webm)(\?.*)?$/i.test(url.trim());
}

function TabCircleWishes({ data, set, slug }) {
  const wishes = data.circleWishes || [];
  const [syncing, setSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState('');
  const [copiedPortalLink, setCopiedPortalLink] = useState(false);

  const circleWishesEnabled = data.circleWishesEnabled !== undefined
    ? Boolean(data.circleWishesEnabled)
    : Boolean(data.circleWishes && data.circleWishes.length > 0);

  const currentPreset = CIRCLE_WISHES_PRESETS.find(
    p => p.title1 === data.circleTitle1 && p.title2 === data.circleTitle2
  )?.id || null;

  const applyPreset = (preset) => {
    set('circleTitle1', preset.title1);
    set('circleTitle2', preset.title2);
    set('circleSubtitle', preset.subtitle);
    if (!circleWishesEnabled) set('circleWishesEnabled', true);
  };

  const updateWish = (idx, field, value) => {
    const next = [...wishes];
    next[idx] = { ...next[idx], [field]: value };
    set('circleWishes', next);
  };

  const removeWish = (idx) => {
    const target = wishes[idx];
    const friendName = target?.name || `Ucapan #${idx + 1}`;
    if (window.confirm(`Hapus ucapan dari ${friendName}?`)) {
      set('circleWishes', wishes.filter((_, i) => i !== idx));
    }
  };

  const moveWish = (idx, direction) => {
    const next = [...wishes];
    if (direction === 'up' && idx > 0) {
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      set('circleWishes', next);
    } else if (direction === 'down' && idx < next.length - 1) {
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
      set('circleWishes', next);
    }
  };

  const autoDetectAudioDuration = (url, idx) => {
    if (!url || typeof window === 'undefined') return;
    try {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.src = url;
      audio.onloadedmetadata = () => {
        const dur = audio.duration;
        if (isFinite(dur) && dur > 0) {
          const rounded = Math.round(dur);
          const next = [...wishes];
          if (next[idx] && next[idx].audioDuration !== rounded) {
            next[idx] = { ...next[idx], audioDuration: rounded };
            set('circleWishes', next);
          }
        }
      };
    } catch (e) {
      console.warn('Could not auto-detect audio duration:', e);
    }
  };

  const addManualWish = (isVoice = false) => {
    const newWish = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      name: '',
      message: '',
      photoUrl: '',
      mediaUrl: '',
      audioUrl: '',
      audioDuration: null,
      mediaType: isVoice ? 'audio' : null,
      createdAt: new Date().toISOString(),
    };
    set('circleWishes', [...wishes, newWish]);
    if (!circleWishesEnabled) set('circleWishesEnabled', true);
  };

  const syncIncomingWishes = async () => {
    setSyncing(true);
    setSyncStatus('');
    try {
      const res = await fetch(`/api/circle-wishes/${slug}`);
      if (!res.ok) throw new Error('Gagal mengambil data ucapan');
      const resData = await res.json();
      const incoming = resData.wishes || [];

      const currentIds = new Set(wishes.map((w) => w.id));
      const newlyAdded = incoming.filter((w) => !currentIds.has(w.id));

      if (newlyAdded.length > 0) {
        const normalizedAdded = newlyAdded.map((w) => {
          const isAudioWish = w.mediaType === 'audio' || Boolean(w.audioUrl);
          const resolvedAudio = (w.audioUrl || (isAudioWish ? w.mediaUrl : '') || '').trim();
          // For audio wishes: mediaUrl = audio file URL, photoUrl = kenangan photo (kept separate)
          const resolvedMedia = isAudioWish ? resolvedAudio : (w.mediaUrl || w.photoUrl || w.photo || '').trim();
          const resolvedPhoto = isAudioWish ? (w.photoUrl || '').trim() : resolvedMedia;
          return {
            ...w,
            photoUrl: resolvedPhoto,
            mediaUrl: resolvedMedia,
            audioUrl: resolvedAudio,
            audioDuration: w.audioDuration ?? null,
            mediaType: w.mediaType || (isAudioWish ? 'audio' : resolvedMedia ? (isVideoMedia(resolvedMedia) ? 'video' : 'photo') : null),
          };
        });
        set('circleWishes', [...wishes, ...normalizedAdded]);
        setSyncStatus(`✓ Berhasil menambahkan ${newlyAdded.length} ucapan baru dari kontributor!`);
      } else {
        setSyncStatus('✓ Semua ucapan dari kontributor sudah tersinkronisasi.');
      }
    } catch (err) {
      console.error('Error syncing circle wishes:', err);
      setSyncStatus('⚠️ Gagal menyinkronkan ucapan. Silakan coba lagi.');
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncStatus(''), 5000);
    }
  };

  const portalUrl = typeof window !== 'undefined' ? `${window.location.origin}/c/${slug}` : `/c/${slug}`;

  const copyPortalLink = () => {
    navigator.clipboard.writeText(portalUrl);
    setCopiedPortalLink(true);
    setTimeout(() => setCopiedPortalLink(false), 2500);
  };

  return (
    <>
      <div style={S.sectionTitle}>Circle Wishes (Circle Edition)</div>
      <div style={S.sectionDesc}>
        Kumpulkan dan kurasi pesan ucapan serta foto kenangan dari sahabat dan kerabat.
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>Enable Section</div>
          <div style={{ fontSize: '0.75rem', color: '#888' }}>Show or hide this section on the live page</div>
        </div>
        <button 
          type="button"
          onClick={() => set('circleWishesEnabled', !circleWishesEnabled)}
          style={{
            width: '48px', height: '24px', borderRadius: '12px',
            background: circleWishesEnabled ? '#22C55E' : '#333',
            position: 'relative', transition: 'all 0.2s',
            cursor: 'pointer', border: 'none', padding: 0
          }}
          aria-label="Toggle Circle Wishes Section"
        >
          <div style={{
            width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
            position: 'absolute', top: '2px', left: circleWishesEnabled ? '26px' : '2px',
            transition: 'all 0.2s'
          }} />
        </button>
      </div>

      <div className="w-full h-px bg-[#1a1a1a] mb-4" />

      <div style={{ opacity: circleWishesEnabled ? 1 : 0.5, pointerEvents: circleWishesEnabled ? 'auto' : 'none' }}>
        <div style={S.sectionTitle}>Choose a Preset</div>
        <div style={S.sectionDesc}>Pilih tema judul dan deskripsi koleksi ucapan Circle Edition.</div>
      <PresetGrid presets={CIRCLE_WISHES_PRESETS} currentId={currentPreset} onApply={applyPreset} />
      <div className="w-full h-px bg-[#1a1a1a] mb-4" />

      <div style={S.sectionTitle}>Section Header</div>
      <div style={S.sectionDesc}>Atur judul dan deskripsi section Circle Wishes.</div>
      <Field
        label="Section Title 1"
        value={data.circleTitle1}
        onChange={(v) => set('circleTitle1', v)}
        placeholder="Circle of"
      />
      <Field
        label="Section Title 2 (Italic Accent)"
        value={data.circleTitle2}
        onChange={(v) => set('circleTitle2', v)}
        placeholder="Heartfelt Wishes"
      />
      <Field
        label="Section Description"
        value={data.circleSubtitle}
        onChange={(v) => set('circleSubtitle', v)}
        placeholder="Untaian pesan hangat dan kenangan manis dari teman-teman tersayang untuk {recipient}."
        multiline
      />
      <p style={{ fontSize: '0.7rem', color: '#888', marginTop: '-0.5rem', marginBottom: '1.25rem' }}>
        💡 Tip: Gunakan token <code style={{ color: '#F472B6', background: 'rgba(244,114,182,0.1)', padding: '2px 5px', borderRadius: '4px' }}>{`{recipient}`}</code> di dalam deskripsi agar otomatis digantikan dengan nama penerima.
      </p>
      <div className="w-full h-px bg-[#1a1a1a] mb-4" />

      {/* Contributor Portal Share Box */}
      <div style={{ ...S.cardWrap, border: '1px solid rgba(225,29,72,0.3)', background: 'rgba(225,29,72,0.04)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#F472B6' }}>
            💌 Link Contributor Portal
          </span>
          <button
            style={S.smallBtn(copiedPortalLink ? '#22C55E' : '#EC4899')}
            onClick={copyPortalLink}
          >
            {copiedPortalLink ? '✓ Tersalin!' : '📋 Salin Link Portal'}
          </button>
        </div>
        <p style={{ fontSize: '0.7rem', color: '#888', marginBottom: '0.5rem' }}>
          Bagikan tautan ini ke grup WhatsApp teman-teman agar mereka bisa mengisi ucapan dan mengunggah foto langsung dari HP:
        </p>
        <div
          style={{
            background: '#070707',
            padding: '0.5rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            fontFamily: 'monospace',
            color: '#eee',
            border: '1px solid #222',
            wordBreak: 'break-all',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <span className="truncate">{portalUrl}</span>
          <button
            onClick={() => window.open(`/c/${slug}`, '_blank')}
            style={{ ...S.smallBtn('#8B5CF6'), flexShrink: 0, padding: '0.2rem 0.5rem' }}
          >
            Buka ↗
          </button>
        </div>
      </div>

      {/* Actions Bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '1.25rem', marginTop: '1rem' }}>
        <button
          style={{
            ...S.smallBtn('#3B82F6'),
            background: 'rgba(59,130,246,0.1)',
            border: '1px solid rgba(59,130,246,0.3)',
            fontWeight: 600,
            padding: '0.45rem 0.9rem',
          }}
          onClick={syncIncomingWishes}
          disabled={syncing}
        >
          {syncing ? 'Menyinkronkan...' : '🔄 Sync Incoming Wishes'}
        </button>

        <button
          style={{
            ...S.smallBtn('#22C55E'),
            background: 'rgba(34,197,94,0.1)',
            border: '1px solid rgba(34,197,94,0.3)',
            fontWeight: 600,
            padding: '0.45rem 0.9rem',
          }}
          onClick={() => addManualWish(false)}
        >
          + Tambah Ucapan Manual
        </button>

        <button
          style={{
            ...S.smallBtn('#EC4899'),
            background: 'rgba(236,72,153,0.1)',
            border: '1px solid rgba(236,72,153,0.3)',
            fontWeight: 600,
            padding: '0.45rem 0.9rem',
          }}
          onClick={() => addManualWish(true)}
        >
          🎙️ + Tambah Voice Note (Link)
        </button>

        <span style={{ fontSize: '0.7rem', color: '#666', marginLeft: 'auto' }}>
          Total ucapan: {wishes.length}
        </span>
      </div>

      {syncStatus && (
        <div
          style={{
            padding: '0.5rem 0.75rem',
            borderRadius: '6px',
            fontSize: '0.75rem',
            marginBottom: '1rem',
            background: syncStatus.startsWith('✓') ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
            border: `1px solid ${syncStatus.startsWith('✓') ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
            color: syncStatus.startsWith('✓') ? '#4ADE80' : '#FCA5A5',
          }}
        >
          {syncStatus}
        </div>
      )}

      {/* Wishes List */}
      {wishes.length === 0 ? (
        <div
          style={{
            ...S.cardWrap,
            textAlign: 'center',
            padding: '2.5rem 1.5rem',
            border: '1px dashed #262626',
          }}
        >
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💌</div>
          <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '0.25rem' }}>
            Belum ada ucapan yang masuk
          </div>
          <p style={{ fontSize: '0.7rem', color: '#555', maxWidth: '360px', margin: '0 auto' }}>
            Bagikan link portal di atas ke teman-teman, atau klik tombol <b>Sync Incoming Wishes</b> untuk memeriksa pengiriman baru.
          </p>
        </div>
      ) : (
        wishes.map((w, i) => (
          <div key={w.id || i} style={S.cardWrap}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '0.75rem',
                borderBottom: '1px solid #1a1a1a',
                paddingBottom: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    color: '#E11D48',
                    background: 'rgba(225,29,72,0.1)',
                    padding: '0.15rem 0.45rem',
                    borderRadius: '4px',
                  }}
                >
                  #{i + 1}
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 500, color: '#ddd' }}>
                  {w.name || 'Tanpa Nama'}
                </span>
              </div>

              {/* Order Controls & Delete */}
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <button
                  style={{ ...S.smallBtn('#888'), opacity: i === 0 ? 0.3 : 1, cursor: i === 0 ? 'not-allowed' : 'pointer' }}
                  onClick={() => moveWish(i, 'up')}
                  disabled={i === 0}
                  title="Pindah ke Atas"
                >
                  ↑
                </button>
                <button
                  style={{
                    ...S.smallBtn('#888'),
                    opacity: i === wishes.length - 1 ? 0.3 : 1,
                    cursor: i === wishes.length - 1 ? 'not-allowed' : 'pointer',
                  }}
                  onClick={() => moveWish(i, 'down')}
                  disabled={i === wishes.length - 1}
                  title="Pindah ke Bawah"
                >
                  ↓
                </button>
                <button
                  style={S.smallBtn('#EF4444')}
                  onClick={() => removeWish(i)}
                  title="Hapus Ucapan"
                >
                  🗑 Hapus
                </button>
              </div>
            </div>

            {/* Media Preview (Photo, Video, or Audio) */}
            {(() => {
              const isAudio = Boolean(w.audioUrl) || w.mediaType === 'audio' || isAudioUrl(w.mediaUrl);
              const resolvedAudioUrl = (w.audioUrl || (isAudioUrl(w.mediaUrl) ? w.mediaUrl : '') || '').trim();
              const resolvedPhotoUrl = (w.photoUrl || (!isAudioUrl(w.mediaUrl) && !isVideoMedia(w.mediaUrl) ? w.mediaUrl : '') || '').trim();
              const mediaUrl = (w.mediaUrl || w.photoUrl || '').trim();
              const isVideo = !isAudio && isVideoMedia(mediaUrl);

              if (isAudio) {
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '0.75rem', background: '#0a0a0a', padding: '10px 12px', borderRadius: '8px', border: '1px solid rgba(236,72,153,0.3)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#F472B6', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        🎙️ Voice Note {w.audioDuration ? `· ${Math.round(w.audioDuration)}s (Auto)` : ''}
                      </span>
                      {resolvedAudioUrl && (
                        <a href={resolvedAudioUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.65rem', color: '#60A5FA', textDecoration: 'none' }}>
                          Buka Audio ↗
                        </a>
                      )}
                    </div>

                    {resolvedAudioUrl ? (
                      <audio
                        src={resolvedAudioUrl}
                        controls
                        style={{ width: '100%', height: '32px' }}
                        onLoadedMetadata={(e) => {
                          const dur = e.currentTarget.duration;
                          if (isFinite(dur) && dur > 0) {
                            const rounded = Math.round(dur);
                            if (w.audioDuration !== rounded) {
                              updateWish(i, 'audioDuration', rounded);
                            }
                          }
                        }}
                      />
                    ) : (
                      <div style={{ fontSize: '0.7rem', color: '#888', fontStyle: 'italic' }}>
                        Belum ada link audio. Tempelkan URL audio pada input di bawah.
                      </div>
                    )}

                    {resolvedPhotoUrl && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', paddingTop: '6px', borderTop: '1px solid #1a1a1a' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={resolvedPhotoUrl} alt="Lampiran" style={{ width: '38px', height: '38px', borderRadius: '6px', objectFit: 'cover', border: '1px solid #333', flexShrink: 0 }} />
                        <div style={{ fontSize: '0.68rem', color: '#aaa', minWidth: 0, flex: 1 }} className="truncate">
                          🖼️ Foto Kenangan: <span style={{ color: '#60A5FA' }}>{resolvedPhotoUrl}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              if (!mediaUrl) return null;

              return (
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', marginBottom: '0.75rem', background: '#0a0a0a', padding: '8px 12px', borderRadius: '8px', border: '1px solid #222' }}>
                  {isVideo ? (
                    <div style={{ width: '120px', height: '80px', flexShrink: 0, borderRadius: '6px', overflow: 'hidden', background: '#000', border: '1px solid #333' }}>
                      <video
                        src={mediaUrl}
                        controls
                        playsInline
                        preload="metadata"
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onPlay={(e) => {
                          document.querySelectorAll('video').forEach((v) => {
                            if (v !== e.target) v.pause();
                          });
                        }}
                      />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={mediaUrl}
                      alt={w.name}
                      style={{ width: '56px', height: '56px', borderRadius: '8px', objectFit: 'cover', border: '1px solid #333', flexShrink: 0 }}
                    />
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: isVideo ? '#A78BFA' : '#888' }}>
                        {isVideo ? '🎥 Video Kenangan' : '🖼️ Foto Kenangan'}
                      </span>
                      <a href={mediaUrl} target="_blank" rel="noreferrer" style={{ fontSize: '0.65rem', color: '#60A5FA', textDecoration: 'none' }}>
                        Buka Media ↗
                      </a>
                    </div>
                    <div style={{ fontSize: '0.65rem', color: '#555', wordBreak: 'break-all', marginTop: '2px' }} className="truncate">
                      {mediaUrl}
                    </div>
                    <button
                      style={{ ...S.smallBtn('#EF4444'), fontSize: '0.65rem', padding: '0.1rem 0.4rem', marginTop: '0.35rem' }}
                      onClick={() => {
                        const next = [...wishes];
                        next[i] = { ...next[i], photoUrl: '', mediaUrl: '', mediaType: null };
                        set('circleWishes', next);
                      }}
                    >
                      Hapus {isVideo ? 'Video' : 'Foto'}
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* Format Switcher: Teks / Media vs Voice Note */}
            {(() => {
              const isAudio = Boolean(w.audioUrl) || w.mediaType === 'audio' || isAudioUrl(w.mediaUrl);
              return (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '0.75rem', marginTop: '0.25rem' }}>
                  <button
                    type="button"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      background: !isAudio ? 'rgba(59,130,246,0.15)' : '#111',
                      border: `1px solid ${!isAudio ? '#3B82F6' : '#262626'}`,
                      color: !isAudio ? '#60A5FA' : '#888',
                      fontWeight: !isAudio ? 600 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onClick={() => {
                      const next = [...wishes];
                      const item = next[i];
                      const photo = item.photoUrl || (!isAudioUrl(item.mediaUrl) ? item.mediaUrl : '');
                      next[i] = {
                        ...item,
                        mediaType: photo ? (isVideoMedia(photo) ? 'video' : 'photo') : null,
                        photoUrl: photo || '',
                        mediaUrl: photo || '',
                        audioUrl: '',
                        audioDuration: null,
                      };
                      set('circleWishes', next);
                    }}
                  >
                    💬 Ucapan Teks / Media
                  </button>

                  <button
                    type="button"
                    style={{
                      fontSize: '0.7rem',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      background: isAudio ? 'rgba(236,72,153,0.15)' : '#111',
                      border: `1px solid ${isAudio ? '#EC4899' : '#262626'}`,
                      color: isAudio ? '#F472B6' : '#888',
                      fontWeight: isAudio ? 600 : 400,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onClick={() => {
                      const next = [...wishes];
                      const item = next[i];
                      const photo = item.photoUrl || (!isAudioUrl(item.mediaUrl) && !isVideoMedia(item.mediaUrl) ? item.mediaUrl : '');
                      const audio = item.audioUrl || (isAudioUrl(item.mediaUrl) ? item.mediaUrl : '');
                      next[i] = {
                        ...item,
                        mediaType: 'audio',
                        photoUrl: photo || '',
                        audioUrl: audio || '',
                        mediaUrl: audio || photo || '',
                      };
                      set('circleWishes', next);
                      if (audio) {
                        autoDetectAudioDuration(audio, i);
                      }
                    }}
                  >
                    🎙️ Voice Note (Audio)
                  </button>
                </div>
              );
            })()}

            {/* Form Fields */}
            {(() => {
              const isAudio = Boolean(w.audioUrl) || w.mediaType === 'audio' || isAudioUrl(w.mediaUrl);
              const resolvedAudioUrl = (w.audioUrl || (isAudioUrl(w.mediaUrl) ? w.mediaUrl : '') || '').trim();
              const resolvedPhotoUrl = (w.photoUrl || (!isAudioUrl(w.mediaUrl) && !isVideoMedia(w.mediaUrl) ? w.mediaUrl : '') || '').trim();

              return (
                <>
                  <Field
                    label="Nama Pengirim"
                    value={w.name}
                    onChange={(v) => updateWish(i, 'name', v)}
                    placeholder="Contoh: Sarah / Sahabat SMA"
                  />

                  {isAudio ? (
                    <>
                      <Field
                        label="Catatan / Teks Pengantar (Opsional, Maks 150 Karakter)"
                        value={w.message}
                        onChange={(v) => updateWish(i, 'message', v.slice(0, 150))}
                        placeholder="Misal: Dengerin yaa! Selamat ulang tahun! 🤍"
                        multiline
                      />

                      <Field
                        label="🎙️ URL Voice Note / Audio (.mp3, .m4a, .webm, .wav)"
                        value={resolvedAudioUrl}
                        onChange={(v) => {
                          const next = [...wishes];
                          const trimmed = v.trim();
                          const existingPhoto = next[i].photoUrl || (!isAudioUrl(next[i].mediaUrl) && !isVideoMedia(next[i].mediaUrl) ? next[i].mediaUrl : '');
                          next[i] = {
                            ...next[i],
                            audioUrl: trimmed,
                            photoUrl: existingPhoto || '',
                            mediaUrl: trimmed || existingPhoto || '',
                            mediaType: 'audio',
                          };
                          set('circleWishes', next);
                          if (trimmed) {
                            autoDetectAudioDuration(trimmed, i);
                          }
                        }}
                        placeholder="https://cdn.for-you-always.my.id/... atau link file audio"
                      />

                      <Field
                        label="🖼️ URL Foto Kenangan Lampiran (Opsional)"
                        value={resolvedPhotoUrl}
                        onChange={(v) => {
                          const next = [...wishes];
                          const trimmed = v.trim();
                          next[i] = {
                            ...next[i],
                            photoUrl: trimmed,
                            mediaUrl: next[i].audioUrl || trimmed || '',
                          };
                          set('circleWishes', next);
                        }}
                        placeholder="https://... (opsional jika pengirim menyertakan foto bersama)"
                      />
                    </>
                  ) : (
                    <>
                      <Field
                        label="Pesan Ucapan (Maks 300 Karakter)"
                        value={w.message}
                        onChange={(v) => updateWish(i, 'message', v.slice(0, 300))}
                        placeholder="Tuliskan ucapan..."
                        multiline
                      />

                      <Field
                        label="URL Foto / Video Kenangan (Opsional)"
                        value={w.mediaUrl || w.photoUrl || ''}
                        onChange={(v) => {
                          const next = [...wishes];
                          const trimmed = v.trim();
                          next[i] = {
                            ...next[i],
                            photoUrl: trimmed,
                            mediaUrl: trimmed,
                            mediaType: trimmed ? (isVideoMedia(trimmed) ? 'video' : 'photo') : null,
                          };
                          set('circleWishes', next);
                        }}
                        placeholder="https://... atau .mp4 / .mov / .jpg"
                      />
                    </>
                  )}
                </>
              );
            })()}
          </div>
        ))
      )}
      </div>
    </>
  );
}

function TabGallery({ data, set, slug }) {
  const photos = data.photos || [];
  const galleryEnabled = data.galleryEnabled !== undefined
    ? Boolean(data.galleryEnabled)
    : Boolean(data.photos && data.photos.length > 0);

  const setPhoto = (idx, key, val) => {
    const next = [...photos];
    next[idx] = { ...next[idx], [key]: val };
    set('photos', next);
  };
  
  const addPhoto = () => {
    if (photos.length >= 30) return;
    set('photos', [...photos, { url: '', caption: '' }]);
    if (!galleryEnabled) set('galleryEnabled', true);
  };
  
  const removePhoto = (idx) => {
    set('photos', photos.filter((_, i) => i !== idx));
  };

  const movePhoto = (idx, direction) => {
    const next = [...photos];
    if (direction === 'up' && idx > 0) {
      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
      set('photos', next);
    } else if (direction === 'down' && idx < next.length - 1) {
      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
      set('photos', next);
    }
  };

  const [uploadingBulk, setUploadingBulk] = useState(false);
  const [mixFlash, setMixFlash] = useState(false);

  const handleBulkUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingBulk(true);
    let currentPhotos = [...(data.photos || [])];
    for (let i = 0; i < files.length; i++) {
      if (currentPhotos.length >= 30) break;
      const file = files[i];
      const fd = new FormData();
      fd.append('file', file);
      fd.append('slug', slug);
      try {
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const resData = await res.json();
        if (resData.url) {
          currentPhotos.push({ url: resData.url, caption: '' });
          set('photos', [...currentPhotos]);
          if (!galleryEnabled) set('galleryEnabled', true);
        }
      } catch { /* ignore */ }
    }
    setUploadingBulk(false);
    e.target.value = '';
  };

  const isVid = (url) => url && /\.(mp4|webm|mov)$/i.test(url);

  const mixPhotos = () => {
    if (photos.length < 2) return;

    const getUrl = (p) => (typeof p === 'string' ? p : p.url) || '';

    // Extract URLs only — captions stay locked to their position index
    const allUrls = photos.map(getUrl);
    const photoUrls = allUrls.filter(u => u && !isVid(u));
    const videoUrls = allUrls.filter(u => isVid(u));

    let mixedUrls;

    if (photoUrls.length > 0 && videoUrls.length > 0) {
      // Checkerboard Interleave (silang): Photo, Video, Video, Photo
      mixedUrls = [];
      let pi = 0, vi = 0;
      const totalMedia = photoUrls.length + videoUrls.length;
      for (let i = 0; i < totalMedia; i++) {
        // Pattern repeats every 4 items: indices 0, 3 want Photo. Indices 1, 2 want Video.
        const wantsPhoto = (i % 4 === 0 || i % 4 === 3);
        if (wantsPhoto) {
          if (pi < photoUrls.length) mixedUrls.push(photoUrls[pi++]);
          else mixedUrls.push(videoUrls[vi++]);
        } else {
          if (vi < videoUrls.length) mixedUrls.push(videoUrls[vi++]);
          else mixedUrls.push(photoUrls[pi++]);
        }
      }
      // Append empty slots at the end
      const emptyCount = allUrls.filter(u => !u).length;
      for (let i = 0; i < emptyCount; i++) mixedUrls.push('');
    } else {
      // Fisher-Yates shuffle of URLs only
      mixedUrls = [...allUrls];
      for (let i = mixedUrls.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [mixedUrls[i], mixedUrls[j]] = [mixedUrls[j], mixedUrls[i]];
      }
    }

    // Apply shuffled URLs back — caption stays locked to its slot
    const next = photos.map((p, i) => ({
      ...(typeof p === 'string' ? { url: p, caption: '' } : p),
      url: mixedUrls[i] ?? '',
    }));
    set('photos', next);
    setMixFlash(true);
    setTimeout(() => setMixFlash(false), 2000);
  };

  const photoCount = photos.filter(p => { const u = (typeof p === 'string' ? p : p.url) || ''; return u && !isVid(u); }).length;
  const videoCount = photos.filter(p => isVid((typeof p === 'string' ? p : p.url) || '')).length;
  const hasMedia = photos.filter(p => (typeof p === 'string' ? p : p.url)).length >= 2;
  const isMixed = photoCount > 0 && videoCount > 0;

  return (<>
    <div style={S.sectionTitle}>Photo Gallery</div>
    <div style={S.sectionDesc}>Upload photos with captions. You can add up to 30 photos.</div>

    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #333' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.9rem', color: '#fff', marginBottom: '0.25rem' }}>Enable Section</div>
        <div style={{ fontSize: '0.75rem', color: '#888' }}>Show or hide this section on the live page</div>
      </div>
      <button 
        type="button"
        onClick={() => set('galleryEnabled', !galleryEnabled)}
        style={{
          width: '48px', height: '24px', borderRadius: '12px',
          background: galleryEnabled ? '#22C55E' : '#333',
          position: 'relative', transition: 'all 0.2s',
          cursor: 'pointer', border: 'none', padding: 0
        }}
        aria-label="Toggle Photo Gallery Section"
      >
        <div style={{
          width: '20px', height: '20px', borderRadius: '50%', background: '#fff',
          position: 'absolute', top: '2px', left: galleryEnabled ? '26px' : '2px',
          transition: 'all 0.2s'
        }} />
      </button>
    </div>

    <div className="w-full h-px bg-[#1a1a1a] mb-4" />

    <div style={{ opacity: galleryEnabled ? 1 : 0.5, pointerEvents: galleryEnabled ? 'auto' : 'none' }}>
      <Field label="Section Title 1" value={data.galleryTitle1} onChange={(v) => set('galleryTitle1', v)} placeholder="Our Beautiful" />
      <Field label="Section Title 2" value={data.galleryTitle2} onChange={(v) => set('galleryTitle2', v)} placeholder="Memories" />
    {photos.map((p, i) => (
      <div key={i} style={S.cardWrap}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.7rem', color: '#555', fontWeight: 'bold' }}>Photo {i + 1}</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {i > 0 && <button style={{...S.smallBtn('#4B5563'), padding: '2px 8px'}} onClick={() => movePhoto(i, 'up')} title="Move Up">↑</button>}
              {i < photos.length - 1 && <button style={{...S.smallBtn('#4B5563'), padding: '2px 8px'}} onClick={() => movePhoto(i, 'down')} title="Move Down">↓</button>}
            </div>
          </div>
          <button style={S.smallBtn('#EF4444')} onClick={() => removePhoto(i)}>Remove</button>
        </div>
        <FileUpload label="Image Upload" slug={slug} currentUrl={typeof p === 'string' ? p : p.url} onUploaded={(url) => setPhoto(i, 'url', url)} onRemove={() => setPhoto(i, 'url', '')} />
        <Field label="Or input Image/Video URL directly" value={typeof p === 'string' ? p : p.url} onChange={(v) => setPhoto(i, 'url', v)} placeholder="https://..." />
        <Field label="Caption" value={typeof p === 'string' ? '' : p.caption} onChange={(v) => setPhoto(i, 'caption', v)} placeholder="caption text" />
      </div>
    ))}
    {/* Distribution pill */}
    {photos.length > 0 && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.75rem', marginBottom: '0.25rem' }}>
        <span style={{ fontSize: '0.65rem', color: '#555' }}>
          {photoCount > 0 && `📸 ${photoCount} foto`}
          {photoCount > 0 && videoCount > 0 && ' · '}
          {videoCount > 0 && `🎬 ${videoCount} video`}
        </span>
      </div>
    )}
    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
      {photos.length < 30 && (
        <button style={S.smallBtn('#22C55E')} onClick={addPhoto}>+ Add Photo ({photos.length}/30)</button>
      )}
      <label style={{ ...S.smallBtn('#3B82F6'), cursor: uploadingBulk ? 'wait' : 'pointer', opacity: uploadingBulk ? 0.7 : 1 }}>
        {uploadingBulk ? 'Uploading...' : '📁 Bulk Upload Photos'}
        <input type="file" multiple accept="image/*,video/*" onChange={handleBulkUpload} style={{ display: 'none' }} disabled={uploadingBulk} />
      </label>
      <button
        onClick={mixPhotos}
        disabled={!hasMedia}
        title={
          !hasMedia
            ? 'Tambah minimal 2 foto/video dulu.'
            : isMixed
            ? 'Smart Interleave: foto & video akan disusun bergantian'
            : 'Shuffle: acak urutan foto secara random'
        }
        style={{
          ...S.smallBtn(hasMedia ? '#F59E0B' : '#444'),
          opacity: hasMedia ? 1 : 0.45,
          cursor: hasMedia ? 'pointer' : 'not-allowed',
          fontWeight: 500,
        }}
      >
        {mixFlash ? '✓ Gallery re-mixed!' : isMixed ? '🔀 Mix Photos & Videos' : '🔀 Shuffle Photos'}
      </button>
    </div>
    </div>
  </>);
}

// ── Invitation Presets ───────────────────────────────────────────
const INVITATION_PRESETS = [
  {
    id: 'birthday-dinner',
    name: 'Birthday Dinner',
    desc: 'An intimate dinner followed by a small surprise',
    preTitle: 'a little plan for us',
    title1: "You're Invited",
    title2: 'to Celebrate',
    message: 'Please keep this evening for us. I have planned a warm dinner, a little surprise, and time to celebrate you properly.',
    rundownTitle: 'The evening',
    dressCode: 'Earth tone',
    dressCodeNote: 'Wear something comfortable and warm.',
    notes: 'Please arrive with an empty stomach and no other plans.',
    rundown: [
      { time: '18:30', title: 'Meet at the venue', note: 'A little welcome before dinner' },
      { time: '19:00', title: 'Birthday dinner', note: 'Your favorite menu is waiting' },
      { time: '20:15', title: 'Cake and surprise', note: 'One wish and one new memory' },
      { time: '21:00', title: 'Photo together', note: 'So we can keep this night forever' },
    ],
  },
  {
    id: 'birthday-celebration',
    name: 'Birthday Celebration',
    desc: 'A cheerful plan for dinner, cake, and shared memories',
    preTitle: 'one more birthday surprise',
    title1: 'A Celebration',
    title2: 'Made for You',
    message: 'There is still one more part of your birthday waiting. Come celebrate with good food, warm conversations, and the people who love you.',
    rundownTitle: 'Celebration plan',
    dressCode: 'Smart casual',
    dressCodeNote: 'Choose an outfit you feel happiest in.',
    notes: 'You only need to bring yourself. Everything else is prepared.',
    rundown: [
      { time: '17:30', title: 'Welcome', note: 'Meet and settle in' },
      { time: '18:00', title: 'Dinner together', note: 'A table prepared for the celebration' },
      { time: '19:30', title: 'Birthday moment', note: 'Cake, wishes, and a small surprise' },
      { time: '20:30', title: 'Pictures and stories', note: 'Time to capture the evening' },
    ],
  },
  {
    id: 'romantic-date',
    name: 'Romantic Date',
    desc: 'A simple invitation for dinner and quality time',
    preTitle: 'a date to remember',
    title1: "Let's Make",
    title2: 'a Memory',
    message: 'I want to take you somewhere special, share a quiet meal, and enjoy a little more time with my favorite person.',
    rundownTitle: 'Our little plan',
    dressCode: 'Your favorite outfit',
    dressCodeNote: 'The one that always makes you feel confident.',
    notes: 'Keep the rest of the evening free for us.',
    rundown: [
      { time: '18:00', title: 'Meet up', note: 'Our evening starts here' },
      { time: '18:30', title: 'Dinner', note: 'Good food and unhurried conversation' },
      { time: '20:00', title: 'A little walk', note: 'One more quiet moment together' },
    ],
  },
  {
    id: 'simple-plan',
    name: 'Simple Plan',
    desc: 'A flexible invitation with only the essential details',
    preTitle: 'save the date',
    title1: 'A Little Plan',
    title2: 'Just for Us',
    message: 'I have prepared a little plan for us. Save the date and let me take care of everything else.',
    rundownTitle: 'The plan',
    dressCode: '',
    dressCodeNote: '',
    notes: '',
    rundown: [
      { time: '18:30', title: 'Meet', note: '' },
      { time: '19:00', title: 'Celebrate together', note: '' },
    ],
  },
];

function TabInvitation({ data, set, slug }) {
  const invitationEnabled = Boolean(data.invitationEnabled);
  const rundown = Array.isArray(data.invitationRundown) ? data.invitationRundown : [];
  const mapLocation = resolveMapLocation({
    mapsUrl: data.invitationMapsUrl,
    venueName: data.invitationVenueName,
    address: data.invitationAddress,
  });
  const currentPreset = INVITATION_PRESETS.find(
    (preset) => preset.title1 === data.invitationTitle1 && preset.title2 === data.invitationTitle2
  )?.id || null;

  const setRundownItem = (index, key, value) => {
    const next = rundown.map((item, itemIndex) => (
      itemIndex === index ? { ...item, [key]: value } : item
    ));
    set('invitationRundown', next);
  };

  const addRundownItem = () => {
    if (rundown.length >= 8) return;
    set('invitationRundown', [...rundown, { time: '', title: '', note: '' }]);
  };

  const removeRundownItem = (index) => {
    set('invitationRundown', rundown.filter((_, itemIndex) => itemIndex !== index));
  };

  const moveRundownItem = (index, direction) => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= rundown.length) return;
    const next = [...rundown];
    [next[index], next[target]] = [next[target], next[index]];
    set('invitationRundown', next);
  };

  const applyPreset = (preset) => {
    set('invitationEnabled', true);
    set('invitationPreTitle', preset.preTitle);
    set('invitationTitle1', preset.title1);
    set('invitationTitle2', preset.title2);
    set('invitationMessage', preset.message);
    set('invitationRundownTitle', preset.rundownTitle);
    set('invitationDressCode', preset.dressCode);
    set('invitationDressCodeNote', preset.dressCodeNote);
    set('invitationNotes', preset.notes);
    set('invitationRundown', preset.rundown.map((item) => ({ ...item })));
    if (data.invitationCalendarEnabled === undefined) set('invitationCalendarEnabled', true);
  };

  return (<>
    <div style={S.sectionTitle}>Invitation and Rundown</div>
    <div style={S.sectionDesc}>Add an optional celebration plan near the end of the gift. Location and Maps are optional.</div>

    <Toggle
      label="Enable Invitation Section"
      desc="Show the invitation after the Gallery and before the Closing section."
      value={invitationEnabled}
      onChange={(value) => {
        set('invitationEnabled', value);
        if (value && !data.invitationTitle1) applyPreset(INVITATION_PRESETS[0]);
      }}
    />

    <div style={{ opacity: invitationEnabled ? 1 : 0.5, pointerEvents: invitationEnabled ? 'auto' : 'none' }}>
      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Choose a Preset</div>
      <div style={S.sectionDesc}>Start with a suitable occasion, then customize every detail below.</div>
      <PresetGrid presets={INVITATION_PRESETS} currentId={currentPreset} onApply={applyPreset} />

      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Invitation Copy</div>
      <Field label="Pre-title" value={data.invitationPreTitle} onChange={(v) => set('invitationPreTitle', v)} placeholder="a little plan for us" />
      <Field label="Headline 1" value={data.invitationTitle1} onChange={(v) => set('invitationTitle1', v)} placeholder="You're Invited" />
      <Field label="Headline 2" value={data.invitationTitle2} onChange={(v) => set('invitationTitle2', v)} placeholder="to Celebrate" />
      <Field label="Invitation message" value={data.invitationMessage} onChange={(v) => set('invitationMessage', v)} placeholder="Please keep this evening for us..." multiline />

      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Jadwal Acara</div>
      <div style={S.sectionDesc}>Isi tanggal dan jam mulai. Jam selesai boleh dikosongkan jika belum ditentukan.</div>
      <div className="grid grid-cols-1 sm:grid-cols-[1.2fr_1fr_1fr] gap-3 items-start">
        <div>
          <Field label="Tanggal acara" type="date" value={data.invitationDate} onChange={(v) => set('invitationDate', v)} />
        </div>
        <div>
          <Field label="Jam mulai" type="time" value={data.invitationStartTime} onChange={(v) => set('invitationStartTime', v)} />
        </div>
        <div>
          <Field label="Jam selesai (opsional)" type="time" value={data.invitationEndTime} onChange={(v) => set('invitationEndTime', v)} />
        </div>
      </div>

      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Location and Dress Code</div>
      <div style={S.sectionDesc}>Bagian ini opsional. Isi nama tempat dan alamat, lalu tempel titik Google Maps jika ingin menampilkan peta.</div>
      <Field label="Venue name (optional)" value={data.invitationVenueName} onChange={(v) => set('invitationVenueName', v)} placeholder="Restaurant or venue name" />
      <Field label="Address (optional)" value={data.invitationAddress} onChange={(v) => set('invitationAddress', v)} placeholder="Full address" />
      <FileUpload
        label="Venue photo (optional)"
        slug={slug}
        currentUrl={data.invitationVenuePhotoUrl}
        onUploaded={(url) => set('invitationVenuePhotoUrl', url)}
        onRemove={() => set('invitationVenuePhotoUrl', '')}
        accept="image/jpeg,image/png,image/webp"
      />
      <Field
        label="Short venue description (optional)"
        value={data.invitationVenueNote}
        onChange={(v) => set('invitationVenueNote', v.slice(0, 180))}
        placeholder="A warm place for dinner, stories, and a little celebration."
        help="Ditampilkan bersama foto tempat di dalam modal lokasi. Maksimal 180 karakter."
      />
      <Field
        label="Google Maps full link or coordinates (optional)"
        value={data.invitationMapsUrl}
        onChange={(v) => set('invitationMapsUrl', v)}
        placeholder="-6.244521, 106.800763"
        help="Paste koordinat atau link lengkap dari address bar Google Maps. Studio mengambil titiknya otomatis agar hanya satu pin yang tampil."
      />
      {data.invitationMapsUrl && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: '0.55rem', marginTop: '0.55rem', padding: '0.7rem 0.8rem',
          borderRadius: '8px', border: `1px solid ${mapLocation.exact ? '#22C55E35' : '#F59E0B35'}`,
          background: mapLocation.exact ? '#22C55E0A' : '#F59E0B0A',
        }}>
          <span style={{
            width: '8px', height: '8px', marginTop: '0.2rem', flex: '0 0 auto', borderRadius: '50%',
            background: mapLocation.exact ? '#22C55E' : '#F59E0B',
          }} />
          <div style={{ minWidth: 0 }}>
            <strong style={{ display: 'block', color: mapLocation.exact ? '#86EFAC' : '#FCD34D', fontSize: '0.7rem', fontWeight: 600 }}>
              {mapLocation.exact ? 'Titik lokasi berhasil dibaca' : 'Titik lokasi belum terbaca pasti'}
            </strong>
            <span style={{ display: 'block', marginTop: '0.15rem', color: '#777', fontSize: '0.66rem', lineHeight: 1.45 }}>
              {mapLocation.exact
                ? (mapLocation.coordinateText || 'Google Maps place ID terdeteksi. Peta akan langsung berpusat pada tempat ini.')
                : 'Gunakan link lengkap dari address bar atau koordinat. Link pendek maps.app.goo.gl hanya dapat menampilkan perkiraan dari alamat.'}
            </span>
          </div>
        </div>
      )}
      {data.invitationMapsUrl && (
        <Field label="Maps button label" value={data.invitationMapsLabel} onChange={(v) => set('invitationMapsLabel', v)} placeholder="Open location" />
      )}
      <Field label="Dress code (optional)" value={data.invitationDressCode} onChange={(v) => set('invitationDressCode', v)} placeholder="Earth tone" />
      <Field label="Dress code note (optional)" value={data.invitationDressCodeNote} onChange={(v) => set('invitationDressCodeNote', v)} placeholder="Wear something comfortable and warm." />

      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Rundown</div>
      <Field label="Rundown title" value={data.invitationRundownTitle} onChange={(v) => set('invitationRundownTitle', v)} placeholder="The evening" />
      {rundown.map((item, index) => (
        <div key={index} style={S.cardWrap}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ color: '#777', fontSize: '0.7rem', fontWeight: 600 }}>Schedule {index + 1}</span>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {index > 0 && <button type="button" style={S.smallBtn('#888')} onClick={() => moveRundownItem(index, 'up')}>Move up</button>}
              {index < rundown.length - 1 && <button type="button" style={S.smallBtn('#888')} onClick={() => moveRundownItem(index, 'down')}>Move down</button>}
              <button type="button" style={S.smallBtn('#EF4444')} onClick={() => removeRundownItem(index)}>Remove</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-[130px_1fr] gap-3 items-start">
            <div>
              <Field label="Jam" type="time" value={item.time} onChange={(v) => setRundownItem(index, 'time', v)} />
            </div>
            <div>
              <Field label="Nama kegiatan" value={item.title} onChange={(v) => setRundownItem(index, 'title', v)} placeholder="Birthday dinner" />
            </div>
          </div>
          <Field label="Short note (optional)" value={item.note} onChange={(v) => setRundownItem(index, 'note', v)} placeholder="Your favorite menu is waiting" />
        </div>
      ))}
      <button type="button" style={S.smallBtn('#22C55E')} onClick={addRundownItem} disabled={rundown.length >= 8}>
        Add Schedule ({rundown.length}/8)
      </button>

      <div className="w-full h-px bg-[#1a1a1a] my-5" />
      <div style={S.sectionTitle}>Final Note and Calendar</div>
      <Field label="Final note (optional)" value={data.invitationNotes} onChange={(v) => set('invitationNotes', v)} placeholder="Please arrive with an empty stomach and no other plans." multiline />
      <Toggle
        label="Enable Add to Calendar"
        desc="Shown only when an invitation date is filled. This does not require Maps."
        value={data.invitationCalendarEnabled ?? true}
        onChange={(v) => set('invitationCalendarEnabled', v)}
      />
      <Field label="Calendar button label" value={data.invitationCalendarLabel} onChange={(v) => set('invitationCalendarLabel', v)} placeholder="Add to calendar" />
    </div>
  </>);
}

function TabMusic({ data, set, slug }) {
  const music = data.music || {};
  const setMusic = (key, val) => set('music', { ...music, [key]: val });

  const applyPreset = (song) => {
    set('music', {
      ...music,
      title: song.title,
      artist: song.artist,
      file: song.audioUrl,
      cover: song.coverUrl,
    });
  };

  return (<>
    <div style={S.sectionTitle}>Preset Playlist</div>
    <div style={S.sectionDesc}>Choose from ready-to-use songs or upload your own below.</div>
    
    <div className="flex overflow-x-auto gap-3 pb-4 mb-4 border-b border-[#1a1a1a] hide-scrollbar" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      {playlistData.map((song, i) => {
        const isSelected = music.title === song.title && music.artist === song.artist;
        return (
          <button 
            key={i} 
            onClick={() => applyPreset(song)}
            className="flex-shrink-0 w-24 flex flex-col items-start gap-1 text-left cursor-pointer group outline-none"
          >
            <div className={`w-24 h-24 rounded-md overflow-hidden border-2 transition-all relative ${isSelected ? 'border-[#E11D48] shadow-[0_0_15px_rgba(225,29,72,0.3)] scale-95' : 'border-[#222] group-hover:border-[#F472B6]'}`}>
               <img src={song.coverUrl} className="w-full h-full object-cover" alt={song.title} onError={(e) => e.target.style.display='none'} />
               {isSelected && (
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                   <div className="w-6 h-6 rounded-full bg-[#E11D48] text-white flex items-center justify-center text-xs">✓</div>
                 </div>
               )}
            </div>
            <div className={`text-xs font-medium truncate w-full mt-1 ${isSelected ? 'text-[#E11D48]' : 'text-[#ddd]'}`}>{song.title}</div>
            <div className="text-[0.65rem] text-[#888] truncate w-full">{song.artist}</div>
          </button>
        );
      })}
    </div>

    <div style={S.sectionTitle}>Custom Music Details</div>
    <div style={S.sectionDesc}>Edit details or upload a custom song.</div>
    <Field label="Song Title" value={music.title} onChange={(v) => setMusic('title', v)} placeholder="Song Title" />
    <Field label="Artist" value={music.artist} onChange={(v) => setMusic('artist', v)} placeholder="Artist Name" />
    <FileUpload label="Audio File" slug={slug} currentUrl={music.file} onUploaded={(url) => setMusic('file', url)} onRemove={() => setMusic('file', '')} />
    <Field label="Or input Audio URL directly" value={music.file || ''} onChange={(v) => setMusic('file', v)} placeholder="https://..." />
    <FileUpload label="Cover Image" slug={slug} currentUrl={music.cover} onUploaded={(url) => setMusic('cover', url)} onRemove={() => setMusic('cover', '')} />
    <Field label="Or input Cover Image URL directly" value={music.cover || ''} onChange={(v) => setMusic('cover', v)} placeholder="https://..." />
  </>);
}

// ── Closing Presets ──────────────────────────────────────────────
const CLOSING_PRESETS = [
  {
    id: 'eternal', name: '💫 Eternal Love', desc: 'A love that transcends everything',
    preTitle: 'always & forever', title1: 'You Are Loved', title2: 'Beyond Words',
    paragraph: 'No matter where life takes us, know that somewhere in the universe, there is a garden blooming with every feeling I have ever held for you. You deserve the world. You deserve all the flowers. You deserve everything.',
    closingLine: 'always yours,', celebrateBtn: 'celebrate ✨',
  },
  {
    id: 'grateful', name: '🙏 Gratefully Yours', desc: 'Thankful for every moment',
    preTitle: 'with gratitude', title1: 'Thank You For', title2: 'Being You',
    paragraph: 'You walked into my life and made everything softer, brighter, more worth living. I don\'t know what I did to deserve you, but I know I\'d do it all over again. A thousand times over.',
    closingLine: 'gratefully yours,', celebrateBtn: 'celebrate us ✨',
  },
  {
    id: 'adventure', name: '🗺️ Adventurous', desc: 'Ready for what\'s next together',
    preTitle: 'the best is yet to come', title1: 'Our Story', title2: 'Continues',
    paragraph: 'This isn\'t the end, it\'s a beginning. A new chapter written in the ink of our laughter, our tears, our inside jokes, and our silent promises. Wherever the road goes next, I want to walk it with you.',
    closingLine: 'your partner in everything,', celebrateBtn: 'to the next chapter ✨',
  },
  {
    id: 'simple', name: '🤍 Simple & True', desc: 'No frills, just love',
    preTitle: 'simply', title1: 'I Love You', title2: 'That\'s It.',
    paragraph: 'There are no fancy words left to say. Just three simple ones that carry everything I feel, everything I hope, and everything I promise: I love you.',
    closingLine: 'yours,', celebrateBtn: 'celebrate ✨',
  },
];

function TabClosing({ data, set, slug }) {
  const currentPreset = CLOSING_PRESETS.find(p => p.preTitle === data.closingPreTitle)?.id || null;

  const applyPreset = (preset) => {
    set('closingPreTitle', preset.preTitle);
    set('closingTitle1', preset.title1);
    set('closingTitle2', preset.title2);
    set('closingParagraph', preset.paragraph);
    set('closingLine', preset.closingLine);
    set('celebrateBtnText', preset.celebrateBtn);
  };

  return (<>
    <div style={S.sectionTitle}>Choose a Preset</div>
    <div style={S.sectionDesc}>Pick a closing message tone.</div>
    <PresetGrid presets={CLOSING_PRESETS} currentId={currentPreset} onApply={applyPreset} />
    <div className="w-full h-px bg-[#1a1a1a] mb-4" />
    <div style={S.sectionTitle}>Closing Section</div>
    <div style={S.sectionDesc}>The final section with the celebrate button and secret reveal.</div>
    <Field label="Pre-title" value={data.closingPreTitle} onChange={(v) => set('closingPreTitle', v)} placeholder="always & forever" />
    <Field label="Headline 1" value={data.closingTitle1} onChange={(v) => set('closingTitle1', v)} placeholder="You Are Loved" />
    <Field label="Headline 2" value={data.closingTitle2} onChange={(v) => set('closingTitle2', v)} placeholder="Beyond Words" />
    <Field label="Main Paragraph" value={data.closingParagraph} onChange={(v) => set('closingParagraph', v)} placeholder="No matter where life takes us..." multiline />
    <Field label="Closing Line" value={data.closingLine} onChange={(v) => set('closingLine', v)} placeholder="always yours," />
    <Field label="Sender Name" value={data.sender} onChange={(v) => set('sender', v)} placeholder="Your Name" />
    <Field label="Celebrate Button Text" value={data.celebrateBtnText} onChange={(v) => set('celebrateBtnText', v)} placeholder="celebrate ✨" />
    <div className="w-full h-px bg-[#1a1a1a] mb-4" />
    <div style={S.sectionTitle}>Ending Garden Card</div>
    <div style={S.sectionDesc}>Optional. Leave a field empty to follow the Closing Section content above, so existing gifts remain compatible.</div>
    <Field label="Final Card Title" value={data.finaleTitle || ''} onChange={(v) => set('finaleTitle', v)} placeholder="Uses Headline 1 + Headline 2 when empty" />
    <Field label="Final Card Message" value={data.finaleMessage || ''} onChange={(v) => set('finaleMessage', v)} placeholder="Uses Main Paragraph when empty" multiline />
    <Field label="Final Sign-off" value={data.finaleSignoff || ''} onChange={(v) => set('finaleSignoff', v)} placeholder="Uses Closing Line when empty" />
    <FileUpload label="Secret Photo/Video (Upload)" slug={slug} currentUrl={data.secretPhoto} onUploaded={(url) => set('secretPhoto', url)} onRemove={() => set('secretPhoto', '')} />
    <Field label="Atau Paste Direct Link" value={data.secretPhoto} onChange={(v) => set('secretPhoto', v)} placeholder="https://..." />
    <Field label="Secret Caption" value={data.secretCaption} onChange={(v) => set('secretCaption', v)} placeholder="a special note" />
    <Toggle
      label="🔇 Video Tanpa Suara (Muted)"
      desc="Aktifkan jika customer ingin video kejutan tanpa suara — musik background tetap playing"
      value={data.secretVideoMuted ?? false}
      onChange={(v) => set('secretVideoMuted', v)}
    />
  </>);
}

const TAB_COMPONENTS = [TabTheme, TabOpening, TabHero, TabTime, TabLetter, LdrStudioPanel, TabReasons, TabSeasons, TabCircleWishes, TabGallery, TabInvitation, TabMusic, TabClosing];

// ── Main Editor ───────────────────────────────────────────────────
export default function StudioEditor({ params: paramsPromise }) {
  const params = use(paramsPromise);
  const slug = params.slug;
  const router = useRouter();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [previewKey, setPreviewKey] = useState(0);
  const [editKey, setEditKey] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [qrTheme, setQrTheme] = useState('');
  const [copiedGiftLink, setCopiedGiftLink] = useState(false);
  const [copiedWaTemplate, setCopiedWaTemplate] = useState(false);

  useEffect(() => {
    const keyFromUrl = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('key') : null;
    if (keyFromUrl) setEditKey(keyFromUrl);

    (async () => {
      const fetchUrl = keyFromUrl ? `/api/gifts/${slug}?key=${keyFromUrl}` : `/api/gifts/${slug}`;
      const res = await fetch(fetchUrl);
      if (res.status === 401) {
        if (keyFromUrl) setAccessDenied(true);
        else router.push('/studio/login');
        return;
      }
      if (res.status === 404) {
        if (keyFromUrl) setAccessDenied(true);
        else router.push('/studio');
        return;
      }
      setData(await res.json());
    })();
  }, [slug, router]);

  const set = useCallback((key, val) => {
    setData((prev) => ({ ...prev, [key]: val }));
    setSaveStatus('');
  }, []);

  const save = async () => {
    if (!data) return;
    setSaving(true);
    setSaveStatus('');
    try {
      const saveUrl = editKey ? `/api/gifts/${slug}?key=${editKey}` : `/api/gifts/${slug}`;
      const res = await fetch(saveUrl, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setSaveStatus('saved');
        setPreviewKey((k) => k + 1);
        setTimeout(() => setSaveStatus(''), 3000);
      } else if (res.status === 401) {
        if (editKey) setSaveStatus('error');
        else router.push('/studio/login');
      } else {
        setSaveStatus('error');
      }
    } catch { setSaveStatus('error'); }
    setSaving(false);
  };

  const copySelfEditLink = () => {
    const keyToUse = editKey || data?.editKey;
    if (!keyToUse) {
      alert('Key penyuntingan belum tersedia.');
      return;
    }
    const fullUrl = `${window.location.origin}/studio/${slug}/edit?key=${keyToUse}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePublish = async () => {
    await save();
    setQrTheme(data?.theme || 'blush-pink');
    setShowPublishModal(true);
  };

  const handleDownloadQRInModal = () => {
    const svg = document.getElementById('aesthetic-qr-svg');
    if (!svg) return;
    const canvas = document.createElement('canvas');
    const size = 1000;
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const activeTheme = themes[qrTheme] || themes[data?.theme] || themes['blush-pink'];
      ctx.fillStyle = activeTheme?.bg || '#0d0d0d';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      const a = document.createElement('a');
      a.download = `${slug}-qr.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const publicGiftUrl = typeof window !== 'undefined' ? `${window.location.origin}/${slug}` : `https://anniv.for-you-always.my.id/${slug}`;

  const copyGiftLink = () => {
    navigator.clipboard.writeText(publicGiftUrl);
    setCopiedGiftLink(true);
    setTimeout(() => setCopiedGiftLink(false), 2500);
  };

  const copyWaTemplate = () => {
    const rawSender = data?.sender || '';
    const senderName = rawSender ? rawSender.split('(')[0].trim() : 'kak';
    const template = `Halo kak ${senderName}! ✨\nBoleh minta tolong di-preview dulu yaa hasilnya (ini belum final):\n👉 ${publicGiftUrl}\n\nOiya kak, kalau kakak mau request nama link kado khusus (custom URL), bisa banget yaa (misal: kado-untuk-hazel) hanya ada biaya tambahan +5k aja kak! 💖\n\nNanti kalau ada bagian yang mau direvisi, tolong di-list aja ya kak. Kalau dirasa sudah oke semua, kabarin aku biar langsung aku buatin barcode-nya! 🙏`;
    navigator.clipboard.writeText(template);
    setCopiedWaTemplate(true);
    setTimeout(() => setCopiedWaTemplate(false), 2500);
  };

  if (accessDenied) {
    return (
      <div className="flex flex-col items-center justify-center h-[100dvh] bg-[#050505] text-[#f5f5f5] p-6 text-center font-sans">
        <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 text-2xl mb-4">🔒</div>
        <h1 className="text-lg font-semibold mb-2">Akses Ditolak / Link Tidak Valid</h1>
        <p className="text-xs text-[#888] max-w-sm leading-relaxed mb-6">
          Link edit ini tidak valid atau telah kadaluwarsa. Silakan hubungi admin untuk mendapatkan link penyuntingan kado Anda.
        </p>
      </div>
    );
  }

  if (!data) return (
    <div className="flex items-center justify-center h-[100dvh] bg-[#050505]">
      <p className="text-[#555] font-sans">Loading editor...</p>
    </div>
  );

  const isSelfEditMode = data._isSelfEdit || !!editKey;
  const ActivePanel = TAB_COMPONENTS[activeTab];

  return (
    <div className="flex flex-col md:flex-row h-[100dvh] bg-[#050505] text-[#f5f5f5] font-sans overflow-hidden">
      {/* Sidebar */}
      <div className="w-full md:w-[260px] bg-[#0a0a0a] border-b md:border-b-0 md:border-r border-[#1a1a1a] flex flex-col shrink-0 z-20">
        <div style={S.sideHeader}>
          <span style={S.brand}>loves<span style={S.dot}>·</span>studio</span>
          {isSelfEditMode ? (
            <span style={{ fontSize: '0.65rem', color: '#F472B6', background: 'rgba(244,114,182,0.1)', border: '1px solid rgba(244,114,182,0.2)', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Self-Edit</span>
          ) : (
            <button style={S.backBtn} onClick={() => router.push('/studio')}>← Back</button>
          )}
        </div>

        <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-y-auto py-2 md:py-3 px-2 md:px-0 gap-1 hide-scrollbar flex-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
          {TABS.map((t, i) => {
            const active = activeTab === i;
            return (
              <button 
                key={t} 
                onClick={() => setActiveTab(i)}
                className={`whitespace-nowrap text-left px-4 py-2.5 text-xs md:text-[0.8rem] transition-all md:border-l-2 ${
                  active 
                    ? 'bg-accent/10 text-[#F472B6] border-b-2 md:border-b-0 md:border-l-[#E11D48] font-semibold' 
                    : 'text-[#888] border-b-2 md:border-b-0 border-transparent hover:bg-white/5'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="hidden md:block p-4 border-t border-[#1a1a1a] space-y-2">
          {saveStatus === 'saved' && (
            <div style={{ ...S.statusPill('#22C55E'), textAlign: 'center', marginBottom: '0.25rem' }}>✓ Saved</div>
          )}
          {saveStatus === 'error' && (
            <div style={{ ...S.statusPill('#EF4444'), textAlign: 'center', marginBottom: '0.25rem' }}>Save failed</div>
          )}
          <button 
            onClick={handlePublish}
            disabled={saving}
            className="w-full py-2.5 px-4 rounded-lg text-xs md:text-sm font-semibold text-white bg-gradient-to-r from-[#E11D48] via-[#EC4899] to-[#F472B6] hover:opacity-90 active:scale-[0.98] transition-all shadow-[0_4px_16px_rgba(225,29,72,0.35)] flex items-center justify-center gap-1.5"
          >
            <span>🚀</span> Publish & Barcode ✨
          </button>
          <button style={S.saveBtn(saving)} onClick={save} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top bar */}
        <div style={S.topBar}>
          <div>
            <div style={S.topTitle}>{data.recipient || slug}</div>
            <div style={{ fontSize: '0.65rem', color: '#555', fontFamily: 'monospace' }}>/{slug}</div>
          </div>
          <div className="flex items-center gap-2">
            {!isSelfEditMode && (
              <button 
                style={S.smallBtn(copiedLink ? '#22C55E' : '#EC4899')} 
                onClick={copySelfEditLink}
              >
                {copiedLink ? '✓ Copied Link!' : '📋 Copy Customer Edit Link'}
              </button>
            )}
            <button style={S.smallBtn('#8B5CF6')} onClick={() => window.open(`/${slug}`, '_blank')}>Open Preview ↗</button>
          </div>
        </div>

        {/* Split View */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Form */}
          <div className="flex-1 overflow-y-auto p-5 md:p-8 min-w-0 pb-24 md:pb-8">
            <ActivePanel data={data} set={set} slug={slug} />
          </div>

          {/* Live Preview (Hidden on mobile) */}
          <div className="hidden lg:flex flex-col w-[45%] border-l border-[#1a1a1a] bg-black shrink-0">
            <div style={S.previewHeader}>
              <span style={S.previewLabel}>Live Preview</span>
              <button style={S.smallBtn('#888')} onClick={() => setPreviewKey((k) => k + 1)}>Refresh</button>
            </div>
            <iframe key={previewKey} src={`/${slug}?studio=1${TABS[activeTab] === 'LDR' ? '#ldr-section' : ''}`} style={S.iframe} title="Preview" />
          </div>
        </div>

        {/* Mobile Save Button */}
        <div className="md:hidden absolute bottom-0 left-0 right-0 p-3 border-t border-[#1a1a1a] bg-[#0a0a0a] z-20 flex gap-2 items-center shadow-[0_-10px_20px_rgba(0,0,0,0.5)]">
          <button 
            onClick={handlePublish}
            disabled={saving}
            className="py-2 px-3 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#E11D48] to-[#F472B6] active:scale-95 transition-all shadow-[0_2px_10px_rgba(225,29,72,0.3)] shrink-0 flex items-center gap-1"
          >
            <span>🚀</span> Publish
          </button>
          <div className="flex-1">
            <button style={S.saveBtn(saving)} onClick={save} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
          {saveStatus === 'saved' && <span className="text-[#22C55E] text-xs font-medium">✓ Saved</span>}
          {saveStatus === 'error' && <span className="text-[#EF4444] text-xs font-medium">Failed</span>}
        </div>
      </div>

      {/* ── PUBLISH & BARCODE POPUP MODAL ───────────────────────── */}
      {showPublishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#0e0e11] border border-white/10 rounded-2xl p-6 md:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] text-[#f5f5f5] max-h-[90vh] overflow-y-auto font-sans">
            {/* Close Button */}
            <button 
              onClick={() => setShowPublishModal(false)}
              className="absolute top-4 right-4 text-[#888] hover:text-white bg-white/5 hover:bg-white/10 rounded-full w-8 h-8 flex items-center justify-center transition-all"
            >
              ✕
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-3">
                ✨ Kado Live & Ready
              </div>
              <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-white via-rose-100 to-rose-300 bg-clip-text text-transparent">
                Publish & Barcode Kado 🎉
              </h2>
              <p className="text-xs text-[#888] mt-1">
                Kado telah tersimpan dan siap dibagikan ke penerima.
              </p>
            </div>

            {/* QR Code Container */}
            <div className="flex flex-col items-center justify-center bg-[#050505] p-5 rounded-xl border border-white/5 mb-6">
              <AestheticQRCode 
                url={publicGiftUrl} 
                themeConfig={themes[qrTheme] || themes[data?.theme] || themes['blush-pink']} 
                size={220} 
              />
              
              {/* Theme Selector for QR */}
              <div className="mt-4 flex items-center gap-2 w-full max-w-xs">
                <span className="text-[0.7rem] text-[#888] whitespace-nowrap">Tema Barcode:</span>
                <select 
                  value={qrTheme} 
                  onChange={(e) => setQrTheme(e.target.value)}
                  className="flex-1 bg-[#16161a] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-[#eee] focus:outline-none focus:border-rose-500"
                >
                  {Object.entries(themes).map(([key, t]) => (
                    <option key={key} value={key}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Link Details */}
            <div className="bg-[#141418] border border-white/5 rounded-xl p-3.5 mb-6">
              <div className="text-[0.7rem] text-[#888] uppercase tracking-wider mb-1 font-mono">Link Kado Public</div>
              <div className="text-xs font-mono text-rose-300 break-all select-all">
                {publicGiftUrl}
              </div>
            </div>

            {/* Action Buttons Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                onClick={handleDownloadQRInModal}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-900/20"
              >
                <span>📥</span> Download QR (PNG)
              </button>

              <button
                onClick={copyGiftLink}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20"
              >
                <span>📋</span> {copiedGiftLink ? '✓ Link Tersalin!' : 'Copy Link Kado'}
              </button>

              <button
                onClick={copyWaTemplate}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 sm:col-span-2"
              >
                <span>💬</span> {copiedWaTemplate ? '✓ Template WA Tersalin!' : 'Copy Template Preview WhatsApp'}
              </button>
            </div>

            {/* Bottom Open Live Button */}
            <div className="mt-4 text-center">
              <button
                onClick={() => window.open(publicGiftUrl, '_blank')}
                className="text-xs text-[#aaa] hover:text-white underline underline-offset-4 transition-all inline-flex items-center gap-1"
              >
                Buka Link Kado di Tab Baru ↗
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
