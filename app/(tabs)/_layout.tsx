import { Tabs } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { Platform } from 'react-native';
import { useLanguage } from '@/lib/stores/language';
import { useColors } from '@/lib/stores/theme';

const isWeb = Platform.OS === 'web';

export default function TabLayout() {
  const { t } = useLanguage();
  const colors = useColors();

  // On web, we use WebHeader instead of tabs - hide the tab bar
  if (isWeb) {
    return (
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: { display: 'none' },
        }}
      >
        <Tabs.Screen name="(home)" options={{ title: t('home') }} />
        <Tabs.Screen name="majors-tab" options={{ title: t('majors') }} />
        <Tabs.Screen name="courses-tab" options={{ title: t('courses') }} />
        <Tabs.Screen name="teachers-tab" options={{ title: t('teachers') }} />
        <Tabs.Screen name="settings-tab" options={{ href: null }} />
      </Tabs>
    );
  }

  // Native tabs for iOS and Android
  return (
    <NativeTabs tintColor={colors.accent}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          drawable="ic_home"
        />
        <NativeTabs.Trigger.Label>{t('home')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="majors-tab">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'graduationcap', selected: 'graduationcap.fill' }}
          drawable="ic_school"
        />
        <NativeTabs.Trigger.Label>{t('majors')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="courses-tab">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book', selected: 'book.fill' }}
          drawable="ic_menu_book"
        />
        <NativeTabs.Trigger.Label>{t('courses')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="teachers-tab">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.2', selected: 'person.2.fill' }}
          drawable="ic_group"
        />
        <NativeTabs.Trigger.Label>{t('teachers')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
