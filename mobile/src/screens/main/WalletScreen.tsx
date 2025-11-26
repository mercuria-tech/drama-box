import React, {useEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {RootState, AppDispatch} from '../../store';
import {fetchWalletBalance} from '../../store/slices/walletSlice';

const WalletScreen: React.FC = ({navigation}: any) => {
  const {t} = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const {coinsBalance, cryptoBalance, isLoading} = useSelector(
    (state: RootState) => state.wallet,
  );
  const {user} = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchWalletBalance(user.id));
    }
  }, [dispatch, user?.id]);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{t('wallet.coins')}</Text>
        <Text style={styles.balanceValue}>{coinsBalance}</Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{t('wallet.crypto')}</Text>
        <Text style={styles.balanceValue}>
          {cryptoBalance.toFixed(4)} USDT
        </Text>
      </View>

      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>{t('wallet.buyCoins')}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.button}
        onPress={() => {
          // Navigate to claim screen
        }}>
        <Text style={styles.buttonText}>{t('wallet.claim')}</Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>{t('wallet.transactions')}</Text>
      {/* Transaction list would go here */}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  balanceCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
  },
  balanceLabel: {
    color: '#666',
    fontSize: 14,
    marginBottom: 5,
  },
  balanceValue: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 20,
    marginBottom: 15,
  },
});

export default WalletScreen;

