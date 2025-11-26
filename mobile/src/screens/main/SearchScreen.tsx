import React, {useState} from 'react';
import {View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity} from 'react-native';
import {useTranslation} from 'react-i18next';
import {contentService} from '../../services/api/contentService';

const SearchScreen: React.FC = ({navigation}: any) => {
  const {t, i18n} = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.length < 2) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await contentService.getSeries({
        language: i18n.language,
        limit: 20,
      });
      // Filter results by query (in production, backend would handle this)
      const filtered = response.data.filter((item: any) =>
        item.title.toLowerCase().includes(query.toLowerCase()),
      );
      setResults(filtered);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder={t('search.placeholder')}
        value={searchQuery}
        onChangeText={handleSearch}
        placeholderTextColor="#666"
      />

      {isLoading ? (
        <Text style={styles.loading}>{t('common.loading')}</Text>
      ) : results.length === 0 && searchQuery.length >= 2 ? (
        <Text style={styles.noResults}>{t('search.noResults')}</Text>
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          renderItem={({item}) => (
            <TouchableOpacity
              style={styles.resultItem}
              onPress={() =>
                navigation.navigate('SeriesDetail', {seriesId: item.id})
              }>
              <Text style={styles.resultTitle}>{item.title}</Text>
            </TouchableOpacity>
          )}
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
  searchInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 15,
    color: '#fff',
    fontSize: 16,
    marginBottom: 20,
  },
  resultItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  resultTitle: {
    color: '#fff',
    fontSize: 16,
  },
  loading: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
  noResults: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default SearchScreen;

