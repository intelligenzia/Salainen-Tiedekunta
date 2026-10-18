import { SEO } from '@/components/SEO';
import { RowGroup, SectionHeader } from '@/components/ui/editorial';
import { NavRow, Rows } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { haptics } from '@/lib/haptics';
import { useColors, useTheme } from '@/lib/stores/theme';
import Constants from 'expo-constants';
import type { Href } from 'expo-router';
import { Check } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

const themes = [
  { value: 'system', label: 'Järjestelmä' },
  { value: 'light', label: 'Vaalea' },
  { value: 'dark', label: 'Tumma' },
] as const;

const legal: { href: Href; title: string }[] = [
  { href: '/terms', title: 'Käyttöehdot' },
  { href: '/license', title: 'Lisenssi' },
  { href: '/copyright', title: 'Tekijänoikeudet' },
  { href: '/open-source', title: 'Avoin lähdekoodi' },
];

export default function SettingsScreen() {
  const { theme, setTheme } = useTheme();
  const colors = useColors();

  return (
    <>
      <SEO title="Asetukset" description="Salainen Tiedekunta – asetukset ja lakitiedot" path="/settings" noIndex />
      <Screen>
        <View>
          <SectionHeader title="Ulkoasu" />
          <RowGroup>
            <Rows
              items={[...themes]}
              keyOf={(t) => t.value}
              render={(t) => (
                <Pressable
                  onPress={() => {
                    haptics.selection();
                    setTheme(t.value);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: theme === t.value }}
                  className="flex-row items-center justify-between px-4 min-h-[48px] bg-surface active:bg-sunken"
                >
                  <Text className="text-ink text-[17px]">{t.label}</Text>
                  {theme === t.value ? <Check size={18} color={colors.accent} strokeWidth={2.5} /> : null}
                </Pressable>
              )}
            />
          </RowGroup>
        </View>

        <View>
          <SectionHeader title="Lakitiedot" />
          <RowGroup>
            <Rows items={legal} keyOf={(l) => l.title} render={(l) => <NavRow href={l.href} title={l.title} />} />
          </RowGroup>
        </View>

        <Text className="text-ink-muted text-[13px] text-center">
          Salainen Tiedekunta · versio {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </Screen>
    </>
  );
}
