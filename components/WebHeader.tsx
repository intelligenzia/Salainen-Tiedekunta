import { Text } from '@/components/ui/text';
import { useColors, useTheme } from '@/lib/stores/theme';
import { Link, usePathname, type Href } from 'expo-router';
import { Monitor, Moon, Sun } from 'lucide-react-native';
import { Platform, Pressable, View } from 'react-native';

const navItems: { href: Href; label: string; match: string }[] = [
  { href: '/majors', label: 'Pääaineet', match: '/majors' },
  { href: '/courses', label: 'Kurssit', match: '/courses' },
  { href: '/teachers', label: 'Opettajat', match: '/teachers' },
];

const themeLabels = {
  light: 'Vaalea teema',
  dark: 'Tumma teema',
  system: 'Järjestelmän teema',
} as const;

export function WebHeader() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const colors = useColors();

  if (Platform.OS !== 'web') return null;

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor;

  return (
    <View role="banner" className="sticky top-0 z-50 bg-paper/90 border-b border-rule backdrop-blur-md">
      <View className="w-full max-w-3xl self-center px-4 sm:px-6 h-14 sm:h-16 flex-row items-center justify-between gap-2">
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Salainen Tiedekunta, etusivu" className="flex-row items-baseline gap-2 cursor-pointer">
            <Text className="font-serif text-ink text-xl">Sal. tdk.</Text>
            <Text className="hidden sm:flex text-ink-muted text-sm">Salainen Tiedekunta</Text>
          </Pressable>
        </Link>

        <View role="navigation" className="flex-row items-center sm:gap-1">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.match);
            return (
              <Link key={item.match} href={item.href} asChild>
                <Pressable
                  accessibilityRole="link"
                  aria-current={active ? 'page' : undefined}
                  className="px-2 sm:px-3 py-2 rounded-lg cursor-pointer active:bg-sunken"
                >
                  <Text
                    className={
                      active
                        ? 'text-stamp text-sm sm:text-[15px] font-semibold'
                        : 'text-ink-soft text-sm sm:text-[15px]'
                    }
                  >
                    {item.label}
                  </Text>
                </Pressable>
              </Link>
            );
          })}
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel={`${themeLabels[theme]}. Vaihda teemaa.`}
            className="h-9 w-9 items-center justify-center rounded-full cursor-pointer active:bg-sunken"
          >
            <ThemeIcon size={17} color={colors.muted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
