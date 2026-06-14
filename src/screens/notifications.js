import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from '../data/apiFunctions';
import { useFocusEffect } from '@react-navigation/native';

const NOTIF_ICONS = {
  new_lead: {
    icon: 'person-add-outline',
    bg: COLORS.metaLight,
  },
  followup: {
    icon: 'time-outline',
    bg: COLORS.warningLight,
  },
  summary: {
    icon: 'document-text-outline',
    bg: COLORS.websiteLight,
  },
  converted: {
    icon: 'checkmark-done-outline',
    bg: COLORS.purpleLight,
  },
};

const SOURCE_BG = {
  Meta: COLORS.metaLight,
  Google: COLORS.googleLight,
};

const NotificationsScreen = () => {
  const insets = useSafeAreaInsets();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const loadNotifications = async () => {
    try {
      setLoading(true);

      const response = await getNotifications();

      const items =
        response?.data?.data?.notifications ||
        response?.data?.notifications ||
        response?.notifications ||
        [];

      setNotifications(items);
    } catch (error) {
      console.log(
        'Load Notifications Error',
        error?.response?.data || error?.message,
      );
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    if (updating) return;

    try {
      setUpdating(true);

      await markAllNotificationsAsRead();

      setNotifications(prev =>
        prev.map(item => ({
          ...item,
          read: true,
        })),
      );
    } catch (error) {
      console.log(
        'Mark All Read Error',
        error?.response?.data || error?.message,
      );
    } finally {
      setUpdating(false);
    }
  };

  const markRead = async id => {
    if (updating) return;

    try {
      setUpdating(true);

      await markNotificationAsRead(id);

      setNotifications(prev =>
        prev.map(item =>
          item.id === id
            ? {
              ...item,
              read: true,
            }
            : item,
        ),
      );
    } catch (error) {
      console.log(
        'Mark Read Error',
        error?.response?.data || error?.message,
      );
    } finally {
      setUpdating(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, []
    )
  );

  const todayNotifs = notifications.filter((_, index) => index < 3);
  const yesterdayNotifs = notifications.filter((_, index) => index >= 3);

  const renderItem = ({ item, index }) => {
    const iconConfig = NOTIF_ICONS[item?.type] || {
      icon: 'notifications-outline',
      bg: COLORS.primaryLight,
    };

    const bg = item?.source
      ? SOURCE_BG[item.source] || iconConfig.bg
      : iconConfig.bg;

    return (
      <Animated.View
        key={item.id || index}
        entering={FadeInDown.duration(400).delay(index * 80)}>
        <TouchableOpacity
          style={[styles.notifCard, item.read && styles.notifCardRead]}
          onPress={() => markRead(item.id)}
          activeOpacity={0.75}>
          <View style={[styles.iconBox, { backgroundColor: bg }]}>
            <Ionicons
              name={iconConfig.icon}
              size={wp(5)}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.notifBody}>
            <View style={styles.notifTop}>
              <Text style={styles.notifTitle} numberOfLines={1}>
                {item.title}
              </Text>

              {!item.read && <View style={styles.unreadDot} />}
            </View>

            <Text style={styles.notifDesc} numberOfLines={2}>
              {item.message || item.body}
            </Text>

            <Text style={styles.notifTime}>
              {item.time || item.createdAt}
            </Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.white} />
        </View>
      ) : (
        <>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>Notifications</Text>

              {unreadCount > 0 && (
                <Text style={styles.headerSub}>
                  {unreadCount} unread
                </Text>
              )}
            </View>

            {unreadCount > 0 && (
              <TouchableOpacity
                style={styles.markAllBtn}
                onPress={markAllRead}
                disabled={updating}>
                <Text style={styles.markAllText}>Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}>
            {notifications.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="notifications-off-outline"
                  size={60}
                  color={COLORS.textTertiary}
                />

                <Text style={styles.emptyText}>
                  No notifications available
                </Text>
              </View>
            ) : (
              <>
                <Text style={styles.sectionLabel}>Today</Text>

                {todayNotifs.map((item, index) =>
                  renderItem({ item, index }),
                )}

                {yesterdayNotifs.length > 0 && (
                  <>
                    <Text
                      style={[
                        styles.sectionLabel,
                        { marginTop: 16 },
                      ]}>
                      Yesterday
                    </Text>

                    {yesterdayNotifs.map((item, index) =>
                      renderItem({
                        item,
                        index: index + todayNotifs.length,
                      }),
                    )}
                  </>
                )}
              </>
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
};

export default NotificationsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: wp(3),
    paddingBottom: wp(4),
  },

  headerTitle: {
    fontSize: wp(5),
    fontWeight: '700',
    color: COLORS.white,
  },

  headerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 3,
  },

  markAllBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: wp(5),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(1.5),
  },

  markAllText: {
    color: COLORS.white,
    fontSize: wp(3),
    fontWeight: '500',
  },

  list: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  listContent: {
    padding: wp(4),
    paddingBottom: wp(25),
  },

  sectionLabel: {
    fontSize: wp(2.8),
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: wp(2.5),
  },

  notifCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: wp(3.5),
    padding: wp(3.5),
    marginBottom: wp(2.5),
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'flex-start',
    gap: wp(3),
  },

  notifCardRead: {
    opacity: 0.65,
  },

  iconBox: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5.5),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3),
  },

  notifBody: {
    flex: 1,
  },

  notifTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },

  notifTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
  },

  unreadDot: {
    width: wp(2.2),
    height: wp(2.2),
    borderRadius: wp(1.1),
    backgroundColor: COLORS.primary,
    marginLeft: wp(2),
  },

  notifDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: wp(1),
  },

  notifTime: {
    fontSize: 11,
    color: COLORS.textTertiary,
  },

  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: wp(20),
  },

  emptyText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textTertiary,
  },
});