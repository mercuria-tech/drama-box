import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import {useTranslation} from 'react-i18next';
import {contentService} from '../../services/api/contentService';
import {watchService} from '../../services/api/watchService';

const EpisodeDetailScreen: React.FC = ({route, navigation}: any) => {
  const {t, i18n} = useTranslation();
  const {episodeId} = route.params;
  const [episode, setEpisode] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEpisode = async () => {
      try {
        const data = await contentService.getEpisodeById(
          episodeId,
          i18n.language,
        );
        setEpisode(data);
      } catch (error) {
        console.error('Error fetching episode:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEpisode();
  }, [episodeId, i18n.language]);

  const handlePlay = () => {
    navigation.navigate('VideoPlayer', {episodeId: episode.id});
  };

  const handleUnlock = async () => {
    // TODO: Implement unlock logic
    console.log('Unlock episode');
  };

  if (isLoading || !episode) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{episode.title || 'Episode'}</Text>
        <Text style={styles.seriesTitle}>{episode.seriesTitle}</Text>
        <Text style={styles.duration}>
          Duration: {Math.floor(episode.durationSecs / 60)} min
        </Text>

        {!episode.isUnlocked && !episode.isFree ? (
          <TouchableOpacity style={styles.unlockButton} onPress={handleUnlock}>
            <Text style={styles.unlockText}>
              Unlock for {episode.coinCost} coins
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.playButton} onPress={handlePlay}>
            <Text style={styles.playText}>Play</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  seriesTitle: {
    fontSize: 18,
    color: '#666',
    marginBottom: 5,
  },
  duration: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  playButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  playText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  unlockButton: {
    backgroundColor: '#ff9500',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  unlockText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loading: {
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default EpisodeDetailScreen;

