import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useApp } from '../context/AppContext';
import { theme } from '../theme';
import { useResponsive } from '../utils/responsive';
import { Globe, Sparkles } from 'lucide-react-native';
import { BrandLogo } from './BrandLogo';

export const ArtisanHeader: React.FC = () => {
  const { currentUser, language, setLanguage, artisans } = useApp();
  const { horizontalPadding, contentMaxWidth, isCompact } = useResponsive();
  const artisanProfile = artisans.find((a) => a.id === currentUser.artisanId) || artisans[0];

  const logoSize = isCompact ? 32 : 36;
  const avatarSize = isCompact ? 36 : 42;

  return (
    <View style={[styles.header, { paddingHorizontal: horizontalPadding }]}>
      <View style={[styles.headerInner, { maxWidth: contentMaxWidth }]}>
        {/* Left: Artisan Profile & Brand Logo */}
        <View style={styles.leftRow}>
          <BrandLogo
            size={logoSize}
            style={[
              styles.logoEmblem,
              { width: logoSize, height: logoSize, borderRadius: logoSize / 2 },
            ]}
          />
          <Image
            source={{ uri: currentUser.avatarUrl || artisanProfile.photoUrl }}
            style={[
              styles.avatar,
              { width: avatarSize, height: avatarSize, borderRadius: avatarSize / 2 },
            ]}
          />
          <View style={styles.nameBlock}>
            <View style={styles.ngoBadge}>
              <Sparkles size={11} color={theme.colors.dustyPinkDark} />
              <Text style={styles.ngoText} numberOfLines={1}>
                {artisanProfile.ngoPartner}
              </Text>
            </View>
            <Text style={[styles.nameText, isCompact && { fontSize: 14 }]} numberOfLines={1}>
              {language === 'hi' ? currentUser.hindiName || currentUser.name : currentUser.name}
            </Text>
          </View>
        </View>

        {/* Right: Language Switcher Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setLanguage(language === 'hi' ? 'en' : 'hi')}
          style={[styles.langBtn, isCompact && { paddingHorizontal: 8 }]}
        >
          <Globe size={14} color={theme.colors.deepBrown} />
          <Text style={styles.langBtnText} numberOfLines={1} maxFontSizeMultiplier={1.2}>
            {language === 'hi' ? 'English' : 'हिंदी'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: theme.colors.white,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.lightBorder
  },
  headerInner: {
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  leftRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  nameBlock: {
    flex: 1,
    minWidth: 0
  },
  logoEmblem: {
    flexShrink: 0,
    borderWidth: 1,
    borderColor: theme.colors.dustyPink,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    flexShrink: 0,
    borderWidth: 2,
    borderColor: theme.colors.dustyPink
  },
  ngoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  ngoText: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: '700',
    color: theme.colors.dustyPinkDark
  },
  nameText: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.deepBrown
  },
  langBtn: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: theme.colors.warmCream,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.lightBorder
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.deepBrown
  }
});
