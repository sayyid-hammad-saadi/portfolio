import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

const PRAYER_TIMES = [
  { id: 'fajr', name: 'Fajr', time: '5:30 AM', minutes: 5 * 60 + 30, icon: 'partly-sunny-outline' },
  { id: 'dhuhr', name: 'Dhuhr', time: '12:45 PM', minutes: 12 * 60 + 45, icon: 'sunny-outline' },
  { id: 'asr', name: 'Asr', time: '4:15 PM', minutes: 16 * 60 + 15, icon: 'cloudy-outline' },
  { id: 'maghrib', name: 'Maghrib', time: '6:45 PM', minutes: 18 * 60 + 45, icon: 'partly-sunny-outline' },
  { id: 'isha', name: 'Isha', time: '8:00 PM', minutes: 20 * 60, icon: 'moon-outline' },
];

const LOCATION = 'Dhaka, Bangladesh';
const HIJRI_DATE = '20 Muharram 1445 AH';

function getNextPrayer(now) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return PRAYER_TIMES.find((p) => p.minutes > currentMinutes) ?? PRAYER_TIMES[0];
}

function formatCountdown(now, nextPrayer) {
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  let diffMinutes = nextPrayer.minutes - currentMinutes;
  if (diffMinutes < 0) diffMinutes += 24 * 60;

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  const seconds = 59 - now.getSeconds();

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export default function HomeScreen({ navigation }) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const nextPrayer = useMemo(() => getNextPrayer(now), [now]);
  const countdown = useMemo(() => formatCountdown(now, nextPrayer), [now, nextPrayer]);

  const gregorianDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
        <SafeAreaView edges={['top']}>
          <View style={styles.headerTop}>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={16} color="#fff" />
              <Text style={styles.locationText}>{LOCATION}</Text>
            </View>
            <TouchableOpacity
              hitSlop={8}
              onPress={() => navigation.navigate('Settings')}
            >
              <Ionicons name="settings-outline" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.dateText}>{gregorianDate}</Text>
          <Text style={styles.hijriText}>{HIJRI_DATE}</Text>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.countdownCard}>
          <Text style={styles.countdownLabel}>TIME UNTIL</Text>
          <Text style={styles.prayerName}>{nextPrayer.name}</Text>
          <Text style={styles.countdownTimer}>{countdown}</Text>
          <Text style={styles.countdownSubtext}>at {nextPrayer.time}</Text>
        </View>

        <View style={styles.prayerTimesSection}>
          <Text style={styles.sectionLabel}>TODAY'S PRAYER TIMES</Text>
          <View style={styles.prayerGrid}>
            {PRAYER_TIMES.map((prayer) => {
              const isNext = prayer.id === nextPrayer.id;
              return (
                <View
                  key={prayer.id}
                  style={[styles.prayerItem, isNext && styles.prayerItemNext]}
                >
                  <Ionicons
                    name={prayer.icon}
                    size={28}
                    color={isNext ? '#fff' : colors.primaryDark}
                    style={styles.prayerIcon}
                  />
                  <Text style={[styles.prayerItemName, isNext && styles.prayerItemNameNext]}>
                    {prayer.name}
                  </Text>
                  <Text style={[styles.prayerTime, isNext && styles.prayerTimeNext]}>
                    {prayer.time}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        <View style={styles.infoSection}>
          <View style={styles.infoCard}>
            <Text style={styles.infoCardTitle}>Tip</Text>
            <Text style={styles.infoCardBody}>
              Remember to perform Wudhu 10 minutes before each prayer time.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: 14,
  },
  dateText: {
    color: '#fff',
    fontSize: 12,
    opacity: 0.9,
    lineHeight: 18,
  },
  hijriText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 18,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  countdownCard: {
    backgroundColor: colors.card,
    margin: 20,
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  countdownLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.mutedLight,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  prayerName: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: 16,
  },
  countdownTimer: {
    fontSize: 44,
    fontWeight: '700',
    color: colors.gold,
    fontVariant: ['tabular-nums'],
    marginBottom: 16,
  },
  countdownSubtext: {
    fontSize: 13,
    color: colors.muted,
  },
  prayerTimesSection: {
    paddingHorizontal: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.mutedLight,
    letterSpacing: 0.5,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  prayerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  prayerItem: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  prayerItemNext: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  prayerIcon: {
    marginBottom: 8,
  },
  prayerItemName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    opacity: 0.7,
    marginBottom: 6,
  },
  prayerItemNameNext: {
    color: '#fff',
    opacity: 0.9,
  },
  prayerTime: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  prayerTimeNext: {
    color: '#fff',
  },
  infoSection: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  infoCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: colors.gold,
  },
  infoCardTitle: {
    color: colors.primaryDark,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 6,
  },
  infoCardBody: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
