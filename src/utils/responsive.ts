import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const CONTENT_MAX_WIDTH = 680;
export const SHEET_MAX_WIDTH = 560;

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const isCompact = width < 360; // iPhone SE (1st gen, 320pt) or Display Zoom
  const isSmall = width < 390;   // iPhone SE (2nd/3rd gen), 12/13 mini (375pt)
  const isLarge = width >= 428;  // iPhone Plus / Pro Max (428-440pt+)
  const isTablet = width >= 600; // iPad

  const horizontalPadding = isCompact ? 12 : isLarge ? 20 : 16;
  const contentWidth = Math.min(width, CONTENT_MAX_WIDTH) - horizontalPadding * 2;
  const sheetWidth = Math.min(width, SHEET_MAX_WIDTH);

  const tabBarBottomPadding = Math.max(insets.bottom, 8);
  const sheetBottomPadding = Math.max(insets.bottom, 16) + 8;
  const modalMaxHeight = Math.round(height * (height < 700 ? 0.92 : 0.88));

  const productCardWidth = Math.min(
    250,
    Math.max(164, Math.round(contentWidth * (isTablet ? 0.36 : 0.56)))
  );
  const showcaseImageHeight = Math.round(
    Math.min(180, Math.max(108, productCardWidth * 0.68))
  );
  const bannerImageHeight = Math.round(
    Math.min(240, Math.max(132, contentWidth * 0.42))
  );
  const modalHeroHeight = Math.round(
    Math.min(260, Math.max(160, (sheetWidth - 40) * 0.58))
  );
  const catalogImageHeight = Math.round(
    Math.min(240, Math.max(150, contentWidth * 0.48))
  );

  // Toast floats cleanly above the bottom tab bar on all iPhones
  const toastBottomOffset = 66 + tabBarBottomPadding + 12;

  return {
    width,
    height,
    insets,
    isCompact,
    isSmall,
    isLarge,
    isTablet,
    horizontalPadding,
    contentWidth,
    sheetWidth,
    contentMaxWidth: CONTENT_MAX_WIDTH,
    sheetMaxWidth: SHEET_MAX_WIDTH,
    tabBarBottomPadding,
    sheetBottomPadding,
    modalMaxHeight,
    productCardWidth,
    showcaseImageHeight,
    bannerImageHeight,
    modalHeroHeight,
    catalogImageHeight,
    toastBottomOffset,
  };
}
