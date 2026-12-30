'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import GateScreen from '@/components/GateScreen';
import PinGateScreen from '@/components/PinGateScreen';

import AmbientParticles from '@/components/AmbientParticles';
import HeroSection from '@/components/HeroSection';
import TimeSection from '@/components/TimeSection';
import IntroSection from '@/components/IntroSection';
import LdrSection from '@/components/LdrSection';
import ReasonCards from '@/components/ReasonCards';
import SeasonsSection from '@/components/SeasonsSection';
import CircleWishesSection from '@/components/CircleWishesSection';
import MusicPlayer from '@/components/MusicPlayer';
import Gallery from '@/components/Gallery';
import InvitationSection from '@/components/InvitationSection';
import ClosingSection from '@/components/ClosingSection';
import PreviewOnlyBadge from '@/components/PreviewOnlyBadge';
import LockedSection from '@/components/LockedSection';
import { themes, defaultTheme } from '@/lib/themes';
import { getLdrLocale } from '@/lib/ldr';
import { isSecretVideoUrl } from '@/lib/secretMedia';

// Runtime normalization: fix audio wishes and ensure photo wishes aren't wrongly treated as audio
function normalizeCircleWishes(wishes) {
  if (!wishes || !Array.isArray(wishes)) return wishes;
  return wishes.map((w) => {
    const rawAudio = (w.audioUrl || '').trim();
    const rawMedia = (w.mediaUrl || '').trim();
    const rawPhoto = (w.photoUrl || '').trim();
    
    // Check if URL points to an actual audio file (.mp3, .m4a, .webm, .wav, etc.)
    const isAudioFile = (url) => /\.(mp3|m4a|ogg|aac|wav|opus|flac)(\?.*)?$/i.test(url);
    const audioUrl = rawAudio || (isAudioFile(rawMedia) ? rawMedia : '');
    
    // Resolve actual photo URL
    let photoUrl = rawPhoto;
    if (!photoUrl && rawMedia && !isAudioFile(rawMedia)) {
      photoUrl = rawMedia;
    }
    // If photoUrl was accidentally set to audio file, clear it
    if (photoUrl && isAudioFile(photoUrl)) {
      photoUrl = '';
    }

    const hasAudio = Boolean(audioUrl);
    const resolvedMediaType = hasAudio ? 'audio' : (photoUrl ? 'photo' : w.mediaType);

    return {
      ...w,
      mediaType: resolvedMediaType,
      audioUrl,
      photoUrl: photoUrl || '',
      mediaUrl: audioUrl || photoUrl || rawMedia,
      audioDuration: hasAudio ? w.audioDuration : null,
    };
  });
}

export default function GiftPage({ data }) {
  const searchParams = useSearchParams();
  const isStudioMode = searchParams.get('studio') === '1';
  const previewParam = searchParams.get('preview');
  const isCirclePreview = previewParam === 'circle' || searchParams.get('section') === 'circle';
  const isPersonalPreview = previewParam === 'personal' || previewParam === 'solo';
  const isReasonsPreview = previewParam === 'reasons' || searchParams.get('section') === 'reasons';
  const isLetterPreview = previewParam === 'letter' || searchParams.get('section') === 'letter';
  const isGalleryPreview = previewParam === 'gallery' || searchParams.get('section') === 'gallery';
  const isPreviewBypass = isCirclePreview || isPersonalPreview || isReasonsPreview || isLetterPreview || isGalleryPreview;
  // Preview mode: partial payment — some sections are locked
  const isPreview = !isStudioMode && data.paymentStatus === 'partial';

  const [pinUnlocked, setPinUnlocked] = useState(!data.pinEnabled || isStudioMode || isPreviewBypass);
  const [gateOpen, setGateOpen] = useState(isStudioMode || isPreviewBypass);
  const [revealStarted, setRevealStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);
  const wasMusicPlayingBeforeWishVideoRef = useRef(false);

  const effectivePinUnlocked = pinUnlocked || !data.pinEnabled || isStudioMode || isPreviewBypass;
  const effectiveGateOpen = gateOpen || isStudioMode || isPreviewBypass;
  const showGiftContent = effectiveGateOpen || revealStarted;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Direct auto-scroll to Circle Wishes if preview=circle
  useEffect(() => {
    if (isCirclePreview && typeof window !== 'undefined') {
      const scrollToCircle = () => {
        const el = document.getElementById('circle-wishes-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      scrollToCircle();
      const t1 = setTimeout(scrollToCircle, 300);
      const t2 = setTimeout(scrollToCircle, 700);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [isCirclePreview]);

  // Direct auto-scroll to Reasons if preview=reasons
  useEffect(() => {
    if (isReasonsPreview && typeof window !== 'undefined') {
      const scrollToReasons = () => {
        const el = document.getElementById('reasons-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      scrollToReasons();
      const t1 = setTimeout(scrollToReasons, 300);
      const t2 = setTimeout(scrollToReasons, 700);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [isReasonsPreview]);

  // Direct auto-scroll to Letter if preview=letter
  useEffect(() => {
    if (isLetterPreview && typeof window !== 'undefined') {
      const scrollToLetter = () => {
        const el = document.getElementById('letter-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      scrollToLetter();
      const t1 = setTimeout(scrollToLetter, 300);
      const t2 = setTimeout(scrollToLetter, 700);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [isLetterPreview]);

  // Direct auto-scroll to Gallery if preview=gallery
  useEffect(() => {
    if (isGalleryPreview && typeof window !== 'undefined') {
      const scrollToGallery = () => {
        const el = document.getElementById('gallery-section');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };
      scrollToGallery();
      const t1 = setTimeout(scrollToGallery, 300);
      const t2 = setTimeout(scrollToGallery, 700);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [isGalleryPreview]);

  const handleInteraction = useCallback(() => {
    if (audioRef.current && !isPlaying) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        console.log('Autoplay blocked, user can play manually');
      });
    }
  }, [isPlaying]);

  const handleGateFinish = useCallback(() => {
    setGateOpen(true);
    if (audioRef.current && !isPlaying) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        console.log('Autoplay blocked, user can play manually');
      });
    }
  }, [isPlaying]);

  const handleTogglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
      wasMusicPlayingBeforeWishVideoRef.current = false;
    } else {
      audioRef.current.volume = 0.5;
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {});
    }
  }, [isPlaying]);

  const handleWishVideoAudioChange = useCallback((isActive) => {
    if (!audioRef.current) return;

    if (isActive) {
      // Pause background music if it was playing
      if (isPlaying || !audioRef.current.paused) {
        audioRef.current.pause();
        wasMusicPlayingBeforeWishVideoRef.current = true;
      }
    } else {
      // Resume background music only if it was playing before the wish video unmuted
      if (wasMusicPlayingBeforeWishVideoRef.current) {
        audioRef.current.play().catch(() => {});
        wasMusicPlayingBeforeWishVideoRef.current = false;
      }
    }
  }, [isPlaying]);

  const themeOverride = searchParams.get('theme');
  const currentThemeId = (themeOverride && themes[themeOverride]) ? themeOverride : (data.theme || defaultTheme);
  const t = themes[currentThemeId] || themes[defaultTheme];
  
  const themeStyles = {
    '--color-bg': t.bg,
    '--color-surface': t.surface,
    '--color-text': t.text,
    '--color-text-muted': t.textMuted,
    '--color-accent': t.accent,
    '--color-particle': t.particle,
    '--color-ornament': t.ornament || t.accent,
    backgroundColor: 'var(--color-bg)',
  };

  return (
    <main className="gift-theme relative min-h-screen text-text overflow-x-hidden selection:bg-accent/20" data-theme={currentThemeId} style={themeStyles}>
      {/* Background Music */}
      {data.music?.file && (
        <audio
          ref={(el) => {
            audioRef.current = el;
            if (el) el.volume = 0.5;
          }}
          src={data.music.file}
          loop
          preload="auto"
        />
      )}

      {/* PIN Gate Screen (Optional) */}
      <AnimatePresence mode="wait">
        {data.pinEnabled && !effectivePinUnlocked && (
          <PinGateScreen
            pinCode={data.pinCode || ''}
            pinHint={data.pinHint || ''}
            recipientName={data.recipient || ''}
            themeColors={[t.particle, t.accent, t.textMuted]}
            onUnlock={() => setPinUnlocked(true)}
          />
        )}
      </AnimatePresence>

      {/* Gate Screen */}
      <AnimatePresence mode="wait">
        {effectivePinUnlocked && !effectiveGateOpen && (
          <GateScreen
            key={currentThemeId}
            themeName={currentThemeId}
            gateSubtitle={data.gateSubtitle}
            disableFountain={data.disableFountain ?? false}
            onInteraction={handleInteraction}
            onReveal={() => setRevealStarted(true)}
            onOpen={handleGateFinish}
            themeColors={[t.particle, t.accent, t.textMuted]}
          />
        )}
      </AnimatePresence>

      {/* Main Content */}
      <AnimatePresence>
        {showGiftContent && (
          <motion.div
            initial={{ opacity: isStudioMode || isPreviewBypass ? 0 : 1 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {/* Ambient Particles */}
            <AmbientParticles active={effectiveGateOpen} themeColors={[t.particle, t.accent, t.textMuted]} />

            {/* Content Sections */}
            <HeroSection
              heroPreTitle={data.heroPreTitle}
              heroLine1={data.heroLine1}
              heroLine2={data.heroLine2}
              heroLine3={data.heroLine3}
              heroSubtitle={data.heroSubtitle}
            />

            {data.timeEnabled && (
              <TimeSection
                timeTitle={data.timeTitle}
                timeSubtitle={data.timeSubtitle}
                timeStartDate={data.timeStartDate}
                timeZone={data.timeZone}
              />
            )}

            <IntroSection 
              introIcons={data.introIcons}
              introPreTitle={data.introPreTitle}
              introHeadline1={data.introHeadline1}
              introHeadline2={data.introHeadline2}
              introHeadline3={data.introHeadline3}
              introText={data.introText} 
              introSignOff={data.introSignOff}
              isLocked={isPreview}
            />

            {data.ldrEnabled === true && <LdrSection data={data} locale={getLdrLocale(data)} />}

            {(data.reasonsEnabled !== undefined ? data.reasonsEnabled : Boolean(data.reasons && data.reasons.length > 0)) && data.reasons && data.reasons.length > 0 && (
              <ReasonCards 
                reasons={data.reasons} 
                reasonsTitle1={data.reasonsTitle1}
                reasonsTitle2={data.reasonsTitle2}
                reasonsHintTap={data.reasonsHintTap}
                reasonsHintAll={data.reasonsHintAll}
                freeCount={isPreview ? 2 : undefined}
              />
            )}

            {(data.seasonsEnabled !== undefined ? data.seasonsEnabled : Boolean(data.seasons && data.seasons.length > 0)) && data.seasons && data.seasons.length > 0 && (
              <SeasonsSection 
                seasons={data.seasons} 
                seasonsTitle1={data.seasonsTitle1}
                seasonsTitle2={data.seasonsTitle2}
                seasonsHint={data.seasonsHint}
              />
            )}

            {(data.circleWishesEnabled !== undefined ? data.circleWishesEnabled : Boolean(data.circleWishes && data.circleWishes.length > 0)) && data.circleWishes && data.circleWishes.length > 0 && (
              <CircleWishesSection
                wishes={normalizeCircleWishes(data.circleWishes)}
                recipient={data.recipient}
                moment={data.moment}
                circleTitle1={data.circleTitle1}
                circleTitle2={data.circleTitle2}
                circleSubtitle={data.circleSubtitle}
                onVideoAudioChange={handleWishVideoAudioChange}
                themeStyles={themeStyles}
                theme={currentThemeId}
              />
            )}

            {(data.galleryEnabled !== undefined ? data.galleryEnabled : Boolean(data.photos && data.photos.length > 0)) && data.photos && data.photos.length > 0 && (
              <Gallery 
                photos={data.photos} 
                galleryTitle1={data.galleryTitle1}
                galleryTitle2={data.galleryTitle2}
                singlePhotoStyle={data.gallerySinglePhotoStyle}
                freeCount={isPreview ? 2 : undefined}
              />
            )}

            {data.invitationEnabled && (
              <InvitationSection
                themeStyles={themeStyles}
                invitation={{
                  preTitle: data.invitationPreTitle,
                  title1: data.invitationTitle1,
                  title2: data.invitationTitle2,
                  message: data.invitationMessage,
                  date: data.invitationDate,
                  startTime: data.invitationStartTime,
                  endTime: data.invitationEndTime,
                  venueName: data.invitationVenueName,
                  address: data.invitationAddress,
                  venuePhotoUrl: data.invitationVenuePhotoUrl,
                  venueNote: data.invitationVenueNote,
                  mapsUrl: data.invitationMapsUrl,
                  mapsLabel: data.invitationMapsLabel,
                  dressCode: data.invitationDressCode,
                  dressCodeNote: data.invitationDressCodeNote,
                  rundownTitle: data.invitationRundownTitle,
                  rundown: data.invitationRundown,
                  notes: data.invitationNotes,
                  calendarEnabled: data.invitationCalendarEnabled,
                  calendarLabel: data.invitationCalendarLabel,
                }}
              />
            )}

            <ClosingSection
              closingLine={data.closingLine}
              sender={data.sender}
              secretPhoto={isPreview ? null : data.secretPhoto}
              secretCaption={data.secretCaption}
              secretVideoMuted={data.secretVideoMuted ?? false}
              closingPreTitle={data.closingPreTitle}
              closingTitle1={data.closingTitle1}
              closingTitle2={data.closingTitle2}
              closingParagraph={data.closingParagraph}
              celebrateBtnText={data.celebrateBtnText}
              finaleTitle={data.finaleTitle}
              finaleMessage={data.finaleMessage}
              finaleSignoff={data.finaleSignoff}
              themeName={currentThemeId}
              isLocked={isPreview}
              onCinemaToggle={(isOpen) => {
                if (!audioRef.current) return;
                const isVideo = isSecretVideoUrl(data.secretPhoto);
                if (!isVideo || data.secretVideoMuted) return;
                if (isOpen) {
                  audioRef.current.pause();
                } else if (isPlaying) {
                  audioRef.current.play().catch(()=>{});
                }
              }}
            />

            {/* Music Player */}
            {data.music?.file && (
              <MusicPlayer
                music={data.music}
                isPlaying={isPlaying}
                onToggle={handleTogglePlay}
                audioRef={audioRef}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Preview Only Badge — shown when payment is not complete */}
      {gateOpen && data.paymentStatus === 'partial' && (
        <PreviewOnlyBadge />
      )}
    </main>
  );
}
