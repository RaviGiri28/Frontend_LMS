import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { MOCK_LEADS } from '../data/mockData';
import LeadCard from '../components/leadCard';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import { getAnalytics, getLeads, getLeadsBySource, searchLeads } from '../data/apiFunctions';

const SOURCE_FILTERS = ['All', 'Meta Ads', 'Google Ads', 'Website'];

const DashboardScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [allLeads, setAllLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const rawSource = (lead.source || '').toString().toLowerCase();
      const source = rawSource.includes('meta')
        ? 'Meta'
        : rawSource.includes('google')
          ? 'Google'
          : 'Website';

      const canonicalActive = (activeFilter || '').toString().toLowerCase().includes('meta')
        ? 'Meta'
        : (activeFilter || '').toString().toLowerCase().includes('google')
          ? 'Google'
          : (activeFilter || '').toString().toLowerCase().includes('website')
            ? 'Website'
            : 'All';

      const matchSource = canonicalActive === 'All' || source === canonicalActive;

      return matchSource;
    });
  }, [leads, activeFilter]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const analyticsResponse = await getAnalytics();
      const leadsResponse = await getLeads();
      setAnalytics(analyticsResponse.data);
      setLeads(leadsResponse.data);
      setAllLeads(leadsResponse.data);
    } catch (error) {
      console.log(
        'Dashboard Error',
        error?.response?.data || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchLeadsBySource = async (source) => {
    try {
      setLoading(true);
      const response = await getLeadsBySource(source);
      const list = Array.isArray(response)
        ? response
        : response?.data?.data ?? response?.data ?? [];
        console.log('leads mile click pr', leads);
        
      setLeads(list);
      return list;
    } catch (error) {
      console.log('Source Filter Error', error?.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      const query = search.trim();

      if (!query) {
        setLeads(allLeads);
        setSearching(false);
        return;
      }

      try {
        setSearching(true);
        const response = await searchLeads(query);
        setLeads(Array.isArray(response) ? response : response.data || []);
      } catch (error) {
        console.log('Search Error', error?.response?.data || error.message);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, allLeads]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning,</Text>
          <Text style={styles.userName}>Rahul Sharma 👋</Text>
        </View>
        <TouchableOpacity style={styles.notifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons
            name="notifications"
            size={wp(6)}
            color="#fff"
          />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>
            {analytics?.totalLeads || 0}
          </Text>
          <Text style={styles.statLabel}>Total leads</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>
            {analytics?.statusWise?.newLeads || 0}
          </Text>
          <Text style={styles.statLabel}>New Leads</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>
            {analytics?.statusWise?.convertedLeads || 0}
          </Text>
          <Text style={styles.statLabel}>Converted</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={22}
          color="#666"
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search leads by name, email or phone"
          placeholderTextColor={COLORS.textTertiary}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {searching ? (
          <ActivityIndicator size="small" color={COLORS.primary} style={styles.searchingIndicator} />
        ) : null}
      </View>

      {/* Filters */}
      <View style={styles.filterScroll}>
        {SOURCE_FILTERS.map(filter => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterChip, activeFilter === filter && styles.filterChipActive]}
            onPress={async () => {
              setActiveFilter(filter);

              if (filter === 'All') {
                setLeads(allLeads);
                return;
              }

             await fetchLeadsBySource(filter);
              
            }}>
            <Text
              style={[
                styles.filterChipText,
                activeFilter === filter && styles.filterChipTextActive,
              ]}>
              {filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lead List */}
      <FlatList
        data={filteredLeads}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item, index }) => (
          <LeadCard
            lead={item}
            index={index}
            onPress={lead => navigation.navigate('LeadDetail', { leadId: lead.id })}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No leads found</Text>
          </View>
        }
      />
    </View>
  );
}

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(5),
    paddingTop: wp(3),
    paddingBottom: wp(4),
  },

  greeting: {
    fontSize: wp(3.2),
    color: 'rgba(255,255,255,0.7)',
  },

  userName: {
    fontSize: wp(4.8),
    fontWeight: '600',
    color: COLORS.white,
    marginTop: wp(0.5),
  },
  notifBtn: {
    position: 'relative',
  },
  notifIcon: {
    fontSize: 24,
  },
  notifDot: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: wp(2.2),
    height: wp(2.2),
    borderRadius: wp(1.1),
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: wp(4),
    marginBottom: wp(4),
  },

  statBox: {
    width: '31%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp(3.5),
    paddingVertical: wp(3),
    alignItems: 'center',
  },

  statNum: {
    fontSize: wp(5.5),
    fontWeight: '700',
    color: COLORS.white,
  },

  statLabel: {
    fontSize: wp(2.7),
    color: 'rgba(255,255,255,0.7)',
    marginTop: wp(0.8),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: wp(4),
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
    marginBottom: wp(3),
  },
  searchIcon: {
    fontSize: wp(4),
    marginRight: wp(2),
  },
  searchInput: {
    flex: 1,
    fontSize: wp(3.5),
    color: COLORS.textPrimary,
  },
  filterScroll: {
    flexDirection: 'row',
    paddingHorizontal: wp(4),
    justifyContent:'space-around',
    gap: wp(2),
    marginBottom: wp(3),
  },
  filterChip: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: wp(3),
    paddingHorizontal: wp(6),
    paddingVertical: wp(2.5),
  },
  filterChipActive: {
    backgroundColor: COLORS.white,
  },
  filterChipText: {
    fontSize: wp(2.5),
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  searchingIndicator: {
    marginLeft: wp(2),
  },
  filterChipTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  listContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    paddingTop: wp(4),
    paddingHorizontal: wp(4),
    paddingBottom: wp(5),
    flexGrow: 1,
  },
  leadCard: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(3.5),
    marginBottom: wp(2.5),
    borderWidth: wp(0.2),
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: wp(2.5),
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: wp(10),
    height: wp(10),
    borderRadius: wp(5),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3),
  },
  avatarText: {
    fontSize: wp(3.5),
    fontWeight: '600',
  },
  nameBlock: {
    flex: 1,
  },
  leadName: {
    fontSize: wp(3.5),
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  leadPhone: {
    fontSize: wp(2.5),
    color: COLORS.textSecondary,
    marginTop: wp(0.5),
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leadMeta: {
    fontSize: wp(2.5),
    color: COLORS.textTertiary,
    flex: 1,
  },
  badge: {
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
    marginLeft: wp(1.5),
  },
  badgeText: {
    fontSize: wp(2.5),
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    paddingTop: wp(15),
  },
  emptyText: {
    fontSize: wp(3.5),
    color: COLORS.textTertiary,
  },
});
