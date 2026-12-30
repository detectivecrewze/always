'use client';

import { useId, useState } from 'react';
import { LDR_DEFAULTS, getLdrDistance } from '@/lib/ldr';
import { extractMapCoordinates, safeExternalUrl } from '@/lib/mapLocation';
import LdrMap from './LdrMap';

const inputStyle = { width: '100%', background: '#0f0f0f', border: '1px solid #333', borderRadius: 6, color: '#f5f5f5', padding: '10px 12px', fontSize: 13, marginTop: 7, boxSizing: 'border-box' };

export default function LdrStudioPanel({ data, set }) {
  const formId = useId();
  const [selectedPin, setSelectedPin] = useState('origin');
  const enabled = data.ldrEnabled === true;
  const content = { ...LDR_DEFAULTS, ...data };
  const field = (key, label, multiline = false, help = '') => (
    <div style={{ fontSize: 12, color: '#bbb', marginBottom: 18 }}>
      <label htmlFor={`${formId}-${key}`}>{label}</label>
      {multiline ? (
        <textarea id={`${formId}-${key}`} rows={5} style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.7 }} value={content[key]} onChange={event => set(key, event.target.value)} />
      ) : (
        <input id={`${formId}-${key}`} aria-describedby={help ? `${formId}-${key}-help` : undefined} style={inputStyle} type={key === 'ldrDistanceKm' ? 'number' : 'text'} min={key === 'ldrDistanceKm' ? '0' : undefined} step={key === 'ldrDistanceKm' ? 'any' : undefined} value={content[key]} onChange={event => set(key, event.target.value)} />
      )}
      {help && <p id={`${formId}-${key}-help`} style={{ fontSize: 11, lineHeight: 1.6, color: '#999', marginTop: 6 }}>{help}</p>}
      {key.endsWith('Coordinates') && safeExternalUrl(content[key]) && <a href={safeExternalUrl(content[key])} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-block', fontSize: 11, marginTop: 7, color: '#c4b5fd', textDecoration: 'underline' }}>Buka lokasi {key.includes('Origin') ? 'asal' : 'tujuan'}</a>}
    </div>
  );

  return (
    <div style={{ maxWidth: 620 }}>
      <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>LDR · Ada Jarak, Ada Kita</h2>
      <p style={{ fontSize: 12, color: '#999', lineHeight: 1.7, marginBottom: 20 }}>Section opsional setelah surat utama, sebelum Reason Cards. Pin memakai koordinat yang kamu isi dan peta gift otomatis menyesuaikan kedua lokasi.</p>
      <label style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 16, border: `1px solid ${enabled ? '#a78bfa' : '#333'}`, background: enabled ? '#8b5cf614' : '#111', borderRadius: 10, cursor: 'pointer', marginBottom: 22 }}>
        <input type="checkbox" role="switch" checked={enabled} onChange={event => set('ldrEnabled', event.target.checked)} style={{ accentColor: '#a78bfa', width: 18, height: 18 }} />
        <span style={{ fontSize: 13 }}>Aktifkan section LDR</span>
      </label>
      {!enabled && <p style={{ color: '#999', fontSize: 12, lineHeight: 1.7 }}>Section LDR tidak ditampilkan. Teks dan lokasi yang sudah diisi tetap tersimpan saat toggle dimatikan.</p>}
      {enabled && <>
        <div style={{ fontSize: 12, color: '#bbb', marginBottom: 18 }}>
          <span style={{ display: 'block', marginBottom: 7 }}>Bahasa label LDR</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['id', 'Indonesia'], ['en', 'English']].map(([value, label]) => {
              const active = (content.ldrLocale === 'en' ? 'en' : 'id') === value;
              return (
                <button key={value} type="button" aria-pressed={active} onClick={() => set('ldrLocale', value)} style={{ padding: '9px 12px', color: '#eee', background: active ? '#6d28d9' : '#222', border: '1px solid #555', borderRadius: 6, fontSize: 12 }}>{label}</button>
              );
            })}
          </div>
          <p style={{ fontSize: 11, lineHeight: 1.6, color: '#999', marginTop: 6 }}>Mengubah label bawaan: A · Dari/From, B · Untuk/To, dan teks jarak (Sekitar ... di antara kita / About ... between us). Judul, pesan, dan footnote tetap mengikuti teks yang kamu isi.</p>
        </div>
        <div style={{ fontSize: 12, color: '#bbb', marginBottom: 18 }}>
          <span style={{ display: 'block', marginBottom: 7 }}>Ikon perjalanan</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['plane', 'Pesawat'], ['bus', 'Bus']].map(([value, label]) => {
              const active = (content.ldrVehicle === 'bus' ? 'bus' : 'plane') === value;
              return (
                <button key={value} type="button" aria-pressed={active} onClick={() => set('ldrVehicle', value)} style={{ padding: '9px 12px', color: '#eee', background: active ? '#6d28d9' : '#222', border: '1px solid #555', borderRadius: 6, fontSize: 12 }}>{label}</button>
              );
            })}
          </div>
          <p style={{ fontSize: 11, lineHeight: 1.6, color: '#999', marginTop: 6 }}>Pilih pesawat untuk jarak jauh atau bus untuk perjalanan darat antarkota.</p>
        </div>
        <div style={{ fontSize: 12, color: '#bbb', marginBottom: 18 }}>
          <span style={{ display: 'block', marginBottom: 7 }}>Zoom peta</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {[['normal', 'Normal'], ['closeup', 'Close-up']].map(([value, label]) => {
              const active = (content.ldrMapZoom === 'closeup' ? 'closeup' : 'normal') === value;
              return (
                <button key={value} type="button" aria-pressed={active} onClick={() => set('ldrMapZoom', value)} style={{ padding: '9px 12px', color: '#eee', background: active ? '#6d28d9' : '#222', border: '1px solid #555', borderRadius: 6, fontSize: 12 }}>{label}</button>
              );
            })}
          </div>
          <p style={{ fontSize: 11, lineHeight: 1.6, color: '#999', marginTop: 6 }}>Gunakan Close-up saat jarak kedua kota dekat (seperti Bandung - Tangsel) agar posisi pin dan animasi perjalanan lebih jelas.</p>
        </div>
        {field('ldrPreTitle', 'Pre-title')}
        {field('ldrTitle1', 'Judul baris 1')}
        {field('ldrTitle2', 'Judul baris 2')}
        <h3 style={{ fontSize: 13, margin: '24px 0 16px' }}>Dua tempat, satu cerita</h3>
        {field('ldrOriginCity', 'Kota asal')}
        {field('ldrOriginCountry', 'Negara asal')}
        {field('ldrDestinationCity', 'Kota tujuan', false, 'Boleh kosong sampai customer mengonfirmasi kota tujuan. Gift akan menampilkan negara tujuan.')}
        {field('ldrDestinationCountry', 'Negara tujuan')}
        <h3 style={{ fontSize: 13, margin: '24px 0 12px' }}>Atur pin pada peta</h3>
        <p style={{ fontSize: 11, color: '#aaa', lineHeight: 1.7, marginBottom: 12 }}>Pilih pin A atau B, lalu klik/tap peta. Untuk posisi yang presisi, tempel koordinat latitude, longitude atau link Google Maps lengkap di bawah. Nama kota tidak dicari otomatis.</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          {[['origin', 'A · Pin asal'], ['destination', 'B · Pin tujuan']].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={selectedPin === value} onClick={() => setSelectedPin(value)} style={{ padding: '9px 12px', color: '#eee', background: selectedPin === value ? '#6d28d9' : '#222', border: '1px solid #555', borderRadius: 6, fontSize: 12 }}>{label}</button>
          ))}
        </div>
        <div style={{ '--color-accent': '#c4b5fd', '--color-surface': '#14111c', marginBottom: 18 }}>
          <LdrMap data={content} selectedPin={selectedPin} onSelect={point => set(selectedPin === 'origin' ? 'ldrOriginCoordinates' : 'ldrDestinationCoordinates', `${point.latitude.toFixed(5)}, ${point.longitude.toFixed(5)}`)} />
        </div>
        {field('ldrOriginCoordinates', 'Koordinat / link Google Maps asal', false, 'Contoh format: latitude, longitude. Link pendek maps.app.goo.gl belum bisa menentukan pin; gunakan koordinat atau link lengkap yang memuat koordinat.')}
        {field('ldrDestinationCoordinates', 'Koordinat / link Google Maps tujuan', false, 'Kosongkan bila lokasi belum dikonfirmasi. Pin yang belum valid tidak ditampilkan dan pesawat muncul setelah kedua pin valid.')}
        {[['ldrOriginCoordinates', 'asal'], ['ldrDestinationCoordinates', 'tujuan']].map(([key, label]) => content[key] && !extractMapCoordinates(content[key]) && (
          <p key={key} role="status" style={{ color: '#fbbf24', fontSize: 12, marginBottom: 12 }}>Pin {label} belum valid. Isi latitude antara -90 dan 90, longitude antara -180 dan 180, atau link lengkap berisi koordinat.</p>
        ))}
        <button type="button" style={{ fontSize: 11, color: '#ddd', padding: '8px 12px', background: '#222', border: '1px solid #555', borderRadius: 6, marginBottom: 18 }} onClick={() => set(selectedPin === 'origin' ? 'ldrOriginCoordinates' : 'ldrDestinationCoordinates', '')}>Hapus pin {selectedPin === 'origin' ? 'asal' : 'tujuan'}</button>
        {field('ldrDistanceKm', 'Jarak terkonfirmasi (km)', false, 'Opsional. Isi hanya setelah kedua kota dan jarak dikonfirmasi. Tidak dihitung otomatis dan bukan jarak rute penerbangan.')}
        {content.ldrDistanceKm !== '' && getLdrDistance(content) === null && <p role="status" style={{ color: '#fbbf24', fontSize: 12, marginBottom: 18 }}>Jarak belum ditampilkan. Isi kedua kota dan angka kilometer yang lebih besar dari 0.</p>}
        {field('ldrMessage', 'Pesan LDR', true)}
        {field('ldrFootnote', 'Kalimat penutup')}
        <p style={{ fontSize: 11, color: '#aaa', lineHeight: 1.7 }}>Klik Save Changes untuk menyimpan dan memperbarui preview. Mematikan toggle hanya menyembunyikan section ini.</p>
      </>}
    </div>
  );
}
