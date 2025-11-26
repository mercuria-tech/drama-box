import React, {useEffect} from 'react';
import {View, Text, StyleSheet, FlatList, Image, TouchableOpacity} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {RootState, AppDispatch} from '../../store';
import {fetchFeaturedSeries} from '../../store/slices/contentSlice';

const HomeScreen: React.FC = ({navigation}: any) => {
  const {t, i18n} = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const {featuredSeries, isLoading} = useSelector(
    (state: RootState) => state.content,
  );

  useEffect(() => {
    dispatch(fetchFeaturedSeries(i18n.language));
  }, [dispatch, i18n.language]);

  const renderSeriesItem = ({item}: any) => (
    <TouchableOpacity
      style={styles.seriesCard}
      onPress={() => navigation.navigate('SeriesDetail', {seriesId: item.id})}>
      <Image source={{uri: item.thumbnailUrl}} style={styles.thumbnail} />
      <Text style={styles.seriesTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t('home.featured')}</Text>
      {isLoading ? (
        <Text style={styles.loading}>{t('common.loading')}</Text>
      ) : (
        <FlatList
          data={featuredSeries}
          renderItem={renderSeriesItem}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  seriesCard: {
    marginRight: 15,
    width: 150,
  },
  thumbnail: {
    width: 150,
    height: 225,
    borderRadius: 8,
    backgroundColor: '#333',
  },
  seriesTitle: {
    color: '#fff',
    marginTop: 8,
    fontSize: 14,
  },
  loading: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default HomeScreen;

