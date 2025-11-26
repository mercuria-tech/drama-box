import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {contentService} from '../../services/api/contentService';

const SeriesDetailScreen: React.FC = ({route, navigation}: any) => {
  const {t, i18n} = useTranslation();
  const {seriesId} = route.params;
  const [series, setSeries] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        const data = await contentService.getSeriesById(seriesId, i18n.language);
        setSeries(data);
      } catch (error) {
        console.error('Error fetching series:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSeries();
  }, [seriesId, i18n.language]);

  if (isLoading || !series) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Image source={{uri: series.thumbnailUrl}} style={styles.thumbnail} />
      <View style={styles.content}>
        <Text style={styles.title}>{series.title}</Text>
        <Text style={styles.description}>{series.description}</Text>

        <Text style={styles.sectionTitle}>Episodes</Text>
        <FlatList
          data={series.episodes}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.episodeItem}
              onPress={() =>
                navigation.navigate('EpisodeDetail', {episodeId: item.id})
              }>
              <Text style={styles.episodeTitle}>
                Episode {item.episodeNumber}
              </Text>
              {!item.isFree && !item.isUnlocked && (
                <Text style={styles.locked}>🔒 {item.coinCost} coins</Text>
              )}
            </TouchableOpacity>
          )}
          scrollEnabled={false}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  thumbnail: {
    width: '100%',
    height: 300,
    backgroundColor: '#333',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 15,
  },
  episodeItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  episodeTitle: {
    color: '#fff',
    fontSize: 16,
  },
  locked: {
    color: '#ff9500',
    fontSize: 14,
  },
  loading: {
    color: '#666',
    textAlign: 'center',
    marginTop: 50,
  },
});

export default SeriesDetailScreen;

