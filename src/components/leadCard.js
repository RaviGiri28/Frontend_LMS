import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React from 'react'
import { COLORS } from '../theme/colors';
import Animated, { FadeInDown } from 'react-native-reanimated';

const SOURCE_COLORS = {
  Meta: { bg: COLORS.metaLight, text: COLORS.meta },
  Google: { bg: COLORS.googleLight, text: COLORS.google },
  Website: { bg: COLORS.websiteLight, text: COLORS.website },
};

const STATUS_COLORS = {
  New: { bg: COLORS.statusNew, text: COLORS.statusNewText },
  Contacted: { bg: COLORS.statusContacted, text: COLORS.statusContactedText },
  'Follow-up': { bg: COLORS.statusFollowUp, text: COLORS.statusFollowUpText },
  Converted: { bg: COLORS.statusConverted, text: COLORS.statusConvertedText },
  Rejected: { bg: COLORS.statusRejected, text: COLORS.statusRejectedText },
};

const AVATAR_COLORS = ['#4F46E5', '#DC2626', '#16A34A', '#D97706', '#7C3AED', '#0891B2'];

const LeadCard = ({ lead, onPress, index }) => {
  const sourceColor = SOURCE_COLORS[lead.source] || { bg: '#F3F4F6', text: '#374151' };
  const statusColor = STATUS_COLORS[lead.status] || { bg: '#F3F4F6', text: '#374151' };
  const avatarBg = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <Animated.View entering={FadeInDown.duration(400).delay(index * 80)}>
      <TouchableOpacity style={styles.leadCard} onPress={() => onPress(lead)} activeOpacity={0.7}>
        <View style={styles.cardTop}>
          <View style={styles.avatarRow}>
            <View style={[styles.avatar, { backgroundColor: avatarBg + '22' }]}>
              <Text style={[styles.avatarText, { color: avatarBg }]}>{lead.name.charAt()}</Text>
            </View>
            <View style={styles.nameBlock}>
              <Text style={styles.leadName}>{lead.name}</Text>
              <Text style={styles.leadPhone}>{lead.phone}</Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: sourceColor.bg }]}>
            <Text style={[styles.badgeText, { color: sourceColor.text }]}>{lead.source}</Text>
          </View>
        </View>
        <View style={styles.cardBottom}>
          <Text style={styles.leadMeta}>{lead.inquiry} • {lead.time}</Text>
          <View style={[styles.badge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.badgeText, { color: statusColor.text }]}>{lead.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

export default LeadCard

const styles = StyleSheet.create({
  leadCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '600',
  },
  nameBlock: {
    flex: 1,
  },
  leadName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  leadPhone: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leadMeta: {
    fontSize: 12,
    color: COLORS.textTertiary,
    flex: 1,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginLeft: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
