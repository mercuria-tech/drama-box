import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {useTranslation} from 'react-i18next';
import {RootState, AppDispatch} from '../../store';
import {logout} from '../../store/slices/authSlice';
import {referralService} from '../../services/api/referralService';
import Clipboard from '@react-native-clipboard/clipboard';
import Toast from 'react-native-simple-toast';

const ProfileScreen: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const {user} = useSelector((state: RootState) => state.auth);
  const [referral, setReferral] = useState<{
    code: string;
    totalReferrals: number;
    completed: number;
    pending: number;
  } | null>(null);

  const handleLogout = async () => {
    await dispatch(logout());
  };

  useEffect(() => {
    const loadReferral = async () => {
      if (!user?.id) {
        return;
      }
      try {
        const stats = await referralService.getStats(user.id);
        setReferral(stats);
      } catch (error) {
        console.warn('Referral stats fetch failed', error);
      }
    };
    loadReferral();
  }, [user?.id]);

  const copyCode = () => {
    if (referral?.code) {
      Clipboard.setString(referral.code);
      Toast.show(t('profile.referralCodeCopied') || 'Copied!');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.profileCard}>
        <Text style={styles.email}>{user?.email || 'No email'}</Text>
        <Text style={styles.tier}>
          {user?.subscriptionTier || 'free'} tier
        </Text>
      </View>

      {referral && (
        <View style={styles.referralCard}>
          <View style={styles.referralHeader}>
            <Text style={styles.referralTitle}>{t('profile.referrals')}</Text>
            <TouchableOpacity onPress={copyCode}>
              <Text style={styles.referralCode}>{referral.code}</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.referralStats}>
            <View>
              <Text style={styles.referralLabel}>{t('profile.total')}</Text>
              <Text style={styles.referralValue}>{referral.totalReferrals}</Text>
            </View>
            <View>
              <Text style={styles.referralLabel}>{t('profile.completed')}</Text>
              <Text style={styles.referralValue}>{referral.completed}</Text>
            </View>
            <View>
              <Text style={styles.referralLabel}>{t('profile.pending')}</Text>
              <Text style={styles.referralValue}>{referral.pending}</Text>
            </View>
          </View>
        </View>
      )}

      <TouchableOpacity style={styles.menuItem}>
        <Text style={styles.menuText}>{t('profile.watchHistory')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuItem}>
        <Text style={styles.menuText}>{t('profile.settings')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>{t('profile.logout')}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  profileCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  email: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
  },
  tier: {
    color: '#666',
    fontSize: 14,
  },
  menuItem: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
  },
  menuText: {
    color: '#fff',
    fontSize: 16,
  },
  logoutButton: {
    backgroundColor: '#ff3b30',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  referralCard: {
    backgroundColor: '#121212',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  referralHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  referralTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  referralCode: {
    color: '#0A84FF',
    fontSize: 16,
    fontWeight: '600',
  },
  referralStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  referralLabel: {
    color: '#666',
    fontSize: 12,
  },
  referralValue: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});

export default ProfileScreen;

