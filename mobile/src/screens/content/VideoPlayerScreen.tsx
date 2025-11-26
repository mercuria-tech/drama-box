import React, {useState, useRef, useEffect, useCallback} from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Video, {TextTrackType} from 'react-native-video';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {PanGestureHandler} from 'react-native-gesture-handler';
import {RootState} from '../../store';
import {watchService} from '../../services/api/watchService';
import {contentService} from '../../services/api/contentService';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];
const ACCUMULATION_THRESHOLD = 30; // seconds

const VideoPlayerScreen: React.FC = ({route, navigation}: any) => {
  const {episodeId} = route.params;
  const {user} = useSelector((state: RootState) => state.auth);
  const {t} = useTranslation();

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [episodeDetail, setEpisodeDetail] = useState<any>(null);
  const [prevEpisodeId, setPrevEpisodeId] = useState<string | null>(null);
  const [nextEpisodeId, setNextEpisodeId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [subtitlesEnabled, setSubtitlesEnabled] = useState(true);
  const [initialPosition, setInitialPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionEarnings, setSessionEarnings] = useState(0);
  const [displayEarnings, setDisplayEarnings] = useState(0);
  const [perSecondRate, setPerSecondRate] = useState(0);

  const accumulatorRef = useRef(0);
  const lastProgressRef = useRef(0);
  const earningsTimerRef = useRef<NodeJS.Timeout | null>(null);
  const videoRef = useRef<Video>(null);

  const cleanupEarningsTimer = () => {
    if (earningsTimerRef.current) {
      clearInterval(earningsTimerRef.current);
      earningsTimerRef.current = null;
    }
  };

  const sendWatchPing = useCallback(
    async (watchedSeconds: number) => {
      if (!user?.id || watchedSeconds <= 0) {
        return;
      }
      try {
        const result = await watchService.trackWatch({
          userId: user.id,
          episodeId,
          watchSeconds: Math.floor(watchedSeconds),
          currentPosition: Math.floor(currentTime),
        });
        if (result?.cryptoEarned) {
          setSessionEarnings(prev => {
            const updated = prev + result.cryptoEarned;
            setDisplayEarnings(updated);
            return updated;
          });
          const rate = result.cryptoEarned / watchedSeconds;
          setPerSecondRate(rate);
        }
      } catch (error) {
        console.warn('Error tracking watch:', error);
      }
    },
    [episodeId, currentTime, user?.id],
  );

  useEffect(() => {
    cleanupEarningsTimer();
    if (perSecondRate > 0) {
      earningsTimerRef.current = setInterval(() => {
        setDisplayEarnings(prev => prev + perSecondRate);
      }, 1000);
    }
    return cleanupEarningsTimer;
  }, [perSecondRate]);

  const loadEpisode = useCallback(async () => {
    if (!user?.id) {
      return;
    }
    setIsLoading(true);
    try {
      const language = user.language || 'en';
      const [playUrl, detail] = await Promise.all([
        watchService.getPlayUrl(episodeId, user.id),
        contentService.getEpisodeById(episodeId, language, user.id),
      ]);

      const resume = await AsyncStorage.getItem(`resume_${episodeId}`);

      setVideoUrl(playUrl);
      setEpisodeDetail(detail);
      setInitialPosition(resume ? parseFloat(resume) : 0);
      accumulatorRef.current = 0;
      lastProgressRef.current = 0;

      const episodes = await contentService.getSeriesEpisodes(detail.seriesId, language);
      const currentIndex = episodes.findIndex(ep => ep.id === episodeId);

      setPrevEpisodeId(currentIndex > 0 ? episodes[currentIndex - 1].id : null);
      setNextEpisodeId(
        currentIndex >= 0 && currentIndex < episodes.length - 1
          ? episodes[currentIndex + 1].id
          : detail.nextEpisodeId || null,
      );
    } catch (error) {
      console.error('Error loading episode:', error);
    } finally {
      setIsLoading(false);
    }
  }, [episodeId, user?.id, user?.language]);

  useEffect(() => {
    loadEpisode();
    return () => {
      cleanupEarningsTimer();
      if (accumulatorRef.current > 0) {
        sendWatchPing(accumulatorRef.current);
      }
    };
  }, [loadEpisode, sendWatchPing]);

  const handleProgress = (data: any) => {
    if (!isPlaying) {
      return;
    }
    const delta = data.currentTime - lastProgressRef.current;
    if (delta > 0) {
      accumulatorRef.current += delta;
      lastProgressRef.current = data.currentTime;
      if (accumulatorRef.current >= ACCUMULATION_THRESHOLD) {
        sendWatchPing(accumulatorRef.current);
        accumulatorRef.current = 0;
      }
    }
    setCurrentTime(data.currentTime);
    AsyncStorage.setItem(`resume_${episodeId}`, data.currentTime.toFixed(2)).catch(() => undefined);
  };

  const handleEnd = () => {
    if (accumulatorRef.current > 0) {
      sendWatchPing(accumulatorRef.current);
      accumulatorRef.current = 0;
    }
    navigation.goBack();
  };

  const handleLoad = () => {
    if (initialPosition > 3) {
      videoRef.current?.seek(initialPosition);
    }
  };

  const handleSwipe = (nativeEvent: any) => {
    const {translationX} = nativeEvent;
    if (Math.abs(translationX) < 60) {
      return;
    }
    if (translationX < 0 && nextEpisodeId) {
      navigation.replace('VideoPlayer', {episodeId: nextEpisodeId});
    } else if (translationX > 0 && prevEpisodeId) {
      navigation.replace('VideoPlayer', {episodeId: prevEpisodeId});
    }
  };

  const togglePlay = () => setIsPlaying(prev => !prev);

  const toggleSubtitles = () => setSubtitlesEnabled(prev => !prev);

  const changeSpeed = (speed: number) => setPlaybackRate(speed);

  if (isLoading || !videoUrl) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator color="#fff" />
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <PanGestureHandler onEnded={event => handleSwipe(event.nativeEvent)}>
      <View style={styles.container}>
        <Video
          ref={videoRef}
          source={{uri: videoUrl}}
          style={styles.video}
          controls={false}
          paused={!isPlaying}
          onProgress={handleProgress}
          onEnd={handleEnd}
          onLoad={handleLoad}
          resizeMode="contain"
          rate={playbackRate}
          textTracks={
            episodeDetail?.subtitleUrl
              ? [
                  {
                    title: 'Subtitles',
                    language: user?.language || 'en',
                    type: TextTrackType.SRT,
                    uri: episodeDetail.subtitleUrl,
                  },
                ]
              : undefined
          }
          selectedTextTrack={
            subtitlesEnabled && episodeDetail?.subtitleUrl
              ? {type: 'title', value: 'Subtitles'}
              : {type: 'disabled'}
          }
        />

        <View style={styles.overlay}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.headerAction}>{'‹ ' + t('common.cancel')}</Text>
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.titleText}>{episodeDetail?.title}</Text>
              <Text style={styles.metaText}>
                {episodeDetail?.seriesTitle} · Ep {episodeDetail?.episodeNumber}
              </Text>
            </View>
            <View style={{width: 80}} />
          </View>

          <View style={styles.earningsBadge}>
            <Text style={styles.earningsLabel}>{t('video.earnings')}</Text>
            <Text style={styles.earningsValue}>{displayEarnings.toFixed(4)} USDT</Text>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity style={styles.controlButton} onPress={togglePlay}>
              <Text style={styles.controlText}>
                {isPlaying ? t('video.pause') : t('video.play')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.controlButton} onPress={toggleSubtitles}>
              <Text style={styles.controlText}>
                {subtitlesEnabled ? t('video.subtitles') : t('video.subtitles') + ' ✕'}
              </Text>
            </TouchableOpacity>
            <View style={styles.speedContainer}>
              {SPEED_OPTIONS.map(speed => (
                <TouchableOpacity
                  key={speed}
                  style={[
                    styles.speedButton,
                    playbackRate === speed && styles.speedButtonActive,
                  ]}
                  onPress={() => changeSpeed(speed)}>
                  <Text
                    style={[
                      styles.speedText,
                      playbackRate === speed && styles.speedTextActive,
                    ]}>
                    {speed}x
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.navigationRow}>
            <TouchableOpacity
              style={[styles.navButton, !prevEpisodeId && styles.navButtonDisabled]}
              disabled={!prevEpisodeId}
              onPress={() =>
                prevEpisodeId && navigation.replace('VideoPlayer', {episodeId: prevEpisodeId})
              }>
              <Text style={styles.navText}>{t('video.previous')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navButton, !nextEpisodeId && styles.navButtonDisabled]}
              disabled={!nextEpisodeId}
              onPress={() =>
                nextEpisodeId && navigation.replace('VideoPlayer', {episodeId: nextEpisodeId})
              }>
              <Text style={styles.navText}>{t('video.next')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </PanGestureHandler>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  video: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerAction: {
    color: '#fff',
    fontSize: 16,
  },
  headerInfo: {
    alignItems: 'center',
  },
  titleText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  metaText: {
    color: '#ccc',
    fontSize: 12,
  },
  earningsBadge: {
    backgroundColor: 'rgba(10,132,255,0.2)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  earningsLabel: {
    color: '#A6B1C2',
    fontSize: 12,
  },
  earningsValue: {
    color: '#0A84FF',
    fontSize: 20,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  controlText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  speedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speedButton: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginLeft: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  speedButtonActive: {
    backgroundColor: '#0A84FF',
  },
  speedText: {
    color: '#ccc',
    fontSize: 12,
  },
  speedTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
  navigationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  navButton: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.4,
  },
  navText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default VideoPlayerScreen;

