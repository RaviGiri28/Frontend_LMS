import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { widthPercentageToDP as wp } from 'react-native-responsive-screen';
import {
  getLeadById,
  saveLeadChanges,
} from '../data/apiFunctions';

const STATUSES = ['New', 'Contacted', 'Follow-up', 'Converted', 'Rejected'];

const STATUS_COLORS = {
  New: { bg: COLORS.statusNew, text: COLORS.statusNewText },
  Contacted: { bg: COLORS.statusContacted, text: COLORS.statusContactedText },
  'Follow-up': { bg: COLORS.statusFollowUp, text: COLORS.statusFollowUpText },
  Converted: { bg: COLORS.statusConverted, text: COLORS.statusConvertedText },
  Rejected: { bg: COLORS.statusRejected, text: COLORS.statusRejectedText },
};

const SOURCE_COLORS = {
  Meta: { bg: COLORS.metaLight, text: COLORS.meta },
  Google: { bg: COLORS.googleLight, text: COLORS.google },
  Website: { bg: COLORS.websiteLight, text: COLORS.website },
};

const TEAM = ['Rahul Sharma', 'Neha Patel', 'Arjun Mehta', 'Sneha Rao'];
const AVATAR_INITIALS = name => name.split(' ').map(n => n[0]).join('');

const LeadDetailScreen = ({ route, navigation }) => {
  const insets = useSafeAreaInsets();
  const { leadId } = route.params;
  const [lead, setLead] = useState(null);
  const [status, setStatus] = useState('New');
  const [remarks, setRemarks] = useState('');
  const [assignedTo, setAssignedTo] = useState(TEAM[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchLead = async () => {
      try {
        const data = await getLeadById(leadId);
        setLead(data?.data || data);
        setStatus(data?.data?.status || data?.status || 'New');
        setRemarks(data?.data?.remarks || data?.remarks || '');
        setAssignedTo(data?.data?.assignedTo || data?.assignedTo || TEAM[0]);
      } catch (error) {
        Alert.alert('Error', 'Unable to load lead details.');
      } finally {
        setLoading(false);
      }
    };

    fetchLead();
  }, [leadId]);

  const sourceColor = SOURCE_COLORS[lead?.source] || { bg: '#F3F4F6', text: '#374151' };

  const handleSave = async () => {
    try {
      setSaving(true);
      await saveLeadChanges({
        leadId,
        status,
        assignedTo,
        remarks,
      });
      Alert.alert('Saved!', 'Lead updated successfully.', [{ text: 'OK' }]);
    } catch (error) {
      Alert.alert('Error', 'Unable to save lead changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}> 
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.white} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lead detail</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Lead Profile */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.profileRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{lead.avatar}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.leadName}>{lead.name}</Text>
            <View style={styles.badgeRow}>
              <View style={[styles.badge, { backgroundColor: sourceColor.bg }]}>
                <Text style={[styles.badgeText, { color: sourceColor.text }]}>{lead.source} Ads</Text>
              </View>
              <View style={styles.badgeCampaign}>
                <Text style={styles.campaignText}>{lead.campaign}</Text>
              </View>
            </View>
          </View>
        </Animated.View>

        {/* Contact Info */}
        <Animated.View entering={FadeInDown.duration(400).delay(100)} style={styles.card}>
          <Text style={styles.sectionLabel}>Contact info</Text>
          <View style={styles.infoRow}>
            <Ionicons
              name="call"
              size={20}
              color="#000"
            />
            <Text style={styles.infoText}>{lead.phone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="mail"
              size={24}
              color="#000"
            />
            <Text style={styles.infoText}>{lead.email}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="briefcase"
              size={24}
              color="brown"
            />
            <Text style={styles.infoText}>{lead.inquiry}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="time-outline"
              size={24}
              color="#000"
            />
            <Text style={styles.infoText}>{lead.time}</Text>
          </View>
        </Animated.View>

        {/* Status */}
        <Animated.View entering={FadeInDown.duration(400).delay(200)} style={styles.card}>
          <Text style={styles.sectionLabel}>Update status</Text>
          <View style={styles.statusGrid}>
            {STATUSES.map(s => {
              const sc = STATUS_COLORS[s];
              const isActive = status === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.statusChip,
                    isActive
                      ? { backgroundColor: sc.bg, borderColor: sc.text }
                      : { backgroundColor: COLORS.background, borderColor: COLORS.border },
                  ]}
                  onPress={() => setStatus(s)}>
                  <Text
                    style={[
                      styles.statusChipText,
                      { color: isActive ? sc.text : COLORS.textSecondary },
                    ]}>
                    {s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Animated.View>

        {/* Assign To */}
        <Animated.View entering={FadeInDown.duration(400).delay(300)} style={styles.card}>
          <Text style={styles.sectionLabel}>Assign to</Text>
          <View style={styles.teamList}>
            {TEAM.map(member => (
              <TouchableOpacity
                key={member}
                style={[
                  styles.teamChip,
                  assignedTo === member && styles.teamChipActive,
                ]}
                onPress={() => setAssignedTo(member)}>
                <View
                  style={[
                    styles.teamAvatar,
                    { backgroundColor: assignedTo === member ? COLORS.primary : COLORS.primaryLight },
                  ]}>
                  <Text
                    style={[
                      styles.teamAvatarText,
                      { color: assignedTo === member ? COLORS.white : COLORS.primary },
                    ]}>
                    {AVATAR_INITIALS(member)}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.teamName,
                    { color: assignedTo === member ? COLORS.primary : COLORS.textSecondary },
                  ]}>
                  {member}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Animated.View>

        {/* Remarks */}
        <Animated.View entering={FadeInDown.duration(400).delay(400)} style={styles.card}>
          <Text style={styles.sectionLabel}>Remarks</Text>
          <TextInput
            style={styles.remarksInput}
            value={remarks}
            onChangeText={setRemarks}
            multiline
            numberOfLines={4}
            placeholder="Add notes about this lead..."
            placeholderTextColor={COLORS.textTertiary}
            textAlignVertical="top"
          />
        </Animated.View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}>
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save changes'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

export default LeadDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: wp(4),
    paddingVertical: wp(3.5),
  },
  backBtn: {
    width: wp(9),
    height: wp(9),
    borderRadius: wp(2.5),
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: wp(4),
    color: COLORS.white,
  },
  headerTitle: {
    fontSize: wp(4.5),
    fontWeight: '600',
    color: COLORS.white,
  },
  scroll: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: wp(6),
    borderTopRightRadius: wp(6),
    paddingTop: wp(4),
    paddingHorizontal: wp(4),
    paddingBottom: wp(5),
    flexGrow: 1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: wp(4),
  },
  avatar: {
    width: wp(14),
    height: wp(14),
    borderRadius: wp(7),
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: wp(3.5),
  },
  avatarText: {
    fontSize: wp(4),
    fontWeight: '700',
    color: COLORS.primary,
  },
  profileInfo: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  leadName: {
    fontSize: wp(4.5),
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: wp(2),
  },
  badgeRow: {
    flexDirection: 'row',
    gap: wp(2),
  },
  badge: {
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
  },
  badgeText: {
    fontSize: wp(2.5),
    fontWeight: '600',
  },
  badgeCampaign: {
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
    backgroundColor: '#F3F4F6',
  },
  campaignText: {
    fontSize: wp(2.5),
    color: COLORS.textSecondary,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: wp(4),
    padding: wp(4),
    marginBottom: wp(3),
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    fontSize: wp(2.5),
    fontWeight: '600',
    color: COLORS.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: wp(3),
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: wp(2),
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border,
    gap: 3
  },
  infoIcon: {
    fontSize: wp(2.5),
    marginRight: wp(3),
    width: wp(6),
  },
  infoText: {
    fontSize: wp(3),
    color: COLORS.textPrimary,
    flex: 1,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(2),
  },
  statusChip: {
    borderRadius: wp(3),
    paddingHorizontal: wp(3.5),
    paddingVertical: wp(2.5),
    borderWidth: 1.5,
  },
  statusChipText: {
    fontSize: wp(2.5),
    fontWeight: '600',
  },
  teamList: {
    gap: wp(2),
  },
  teamChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
    paddingVertical: wp(2),
  },
  teamAvatar: {
    width: wp(8.5),
    height: wp(8.5),
    borderRadius: wp(4.25),
    alignItems: 'center',
    justifyContent: 'center',
  },
  teamAvatarText: {
    fontSize: wp(2.5),
    fontWeight: '700',
  },
  teamName: {
    fontSize: wp(2.5),
    fontWeight: '500',
  },
  teamChipActive: {},
  remarksInput: {
    fontSize: wp(3),
    color: COLORS.textPrimary,
    lineHeight: wp(5.5),
    minHeight: wp(22.5),
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: wp(2.5),
    padding: wp(3),
    backgroundColor: '#FAFAFA',
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: wp(4),
    paddingVertical: wp(4),
    alignItems: 'center',
    marginTop: wp(2),
    marginBottom: wp(5),
  },
  saveBtnText: {
    color: COLORS.white,
    fontSize: wp(3),
    fontWeight: '600',
  },
});
