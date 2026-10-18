import { Text } from '@/components/ui/text';
import { Link, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

const legalLinks: { href: Href; label: string }[] = [
  { href: '/terms', label: 'Käyttöehdot' },
  { href: '/license', label: 'Lisenssi' },
  { href: '/copyright', label: 'Tekijänoikeudet' },
  { href: '/open-source', label: 'Avoin lähdekoodi' },
];

/** Site footer, rendered at the end of every web page. */
export function Footer() {
  return (
    <View role="contentinfo" className="border-t border-rule">
      <View className="w-full max-w-3xl self-center px-6 py-10 gap-4">
        <Text className="font-serif text-ink text-lg">Salainen Tiedekunta</Text>
        <Text className="text-ink-muted text-sm leading-5 max-w-md">
          Helsingin yliopiston kognitiotieteen opintopiiri vuodesta 1998. Kaikki tiedot ovat salaisia, paitsi nämä.
        </Text>
        <View className="flex-row flex-wrap gap-x-5 gap-y-2 pt-2">
          {legalLinks.map((link) => (
            <Link key={link.label} href={link.href} asChild>
              <Pressable accessibilityRole="link" className="cursor-pointer">
                <Text className="text-ink-soft text-sm underline decoration-rule-strong underline-offset-4">
                  {link.label}
                </Text>
              </Pressable>
            </Link>
          ))}
        </View>
        <Text className="text-ink-muted text-xs pt-2">© {new Date().getFullYear()} Salainen Tiedekunta</Text>
      </View>
    </View>
  );
}
