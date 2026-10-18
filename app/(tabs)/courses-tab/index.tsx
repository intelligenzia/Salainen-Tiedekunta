import { courseCount } from '@/lib/utils';
import { getCourses, type CourseEntry } from '@/lib/contentful';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { SEO } from '@/components/SEO';
import { ChipGroup, SearchField } from '@/components/ui/controls';
import { Lede, PageTitle, RowGroup } from '@/components/ui/editorial';
import { CourseRow, Rows, courseSlug } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { EmptyState, ErrorState, LoadingRows } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { useCourses, usePrefetch } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createItemListSchema, SITE_URL } from '@/lib/seo';
import { useFavorites } from '@/lib/stores/favorites';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import { ArrowUpDown } from 'lucide-react-native';
import { haptics } from '@/lib/haptics';
import { useColors } from '@/lib/stores/theme';

type Sort = 'name' | 'code' | 'credits';
type Show = 'all' | 'favorites';

const sorts: { value: Sort; label: string }[] = [
  { value: 'name', label: 'Nimi' },
  { value: 'code', label: 'Koodi' },
  { value: 'credits', label: 'Laajuus' },
];

export async function loader(): Promise<CourseEntry[] | null> {
  if (Platform.OS !== 'web') return null;
  try {
    return await getCourses();
  } catch {
    return null;
  }
}

export default function CoursesScreen() {
  const router = useRouter();
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const { data: courses = [], isPending, isError, refetch, isRefetching } = useCourses(useWebLoaderData<CourseEntry[] | null>());
  const { isFavorite, favorites } = useFavorites();
  const { prefetchCourse } = usePrefetch();
  const colors = useColors();

  const [sort, setSort] = useState<Sort>('name');
  const [show, setShow] = useState<Show>('all');

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return courses
      .filter((c) => show === 'all' || isFavorite(courseSlug(c)))
      .filter(
        (c) =>
          !query ||
          c.fields.name.toLowerCase().includes(query) ||
          c.fields.courseId?.toLowerCase().includes(query)
      )
      .sort((a, b) => {
        if (sort === 'credits') return (b.fields.ects || 0) - (a.fields.ects || 0);
        if (sort === 'code') return (a.fields.courseId || '').localeCompare(b.fields.courseId || '', 'fi');
        return a.fields.name.trim().localeCompare(b.fields.name.trim(), 'fi');
      });
  }, [courses, q, sort, show, isFavorite]);

  const totalCredits = visible.reduce((sum, c) => sum + (c.fields.ects || 0), 0);

  return (
    <>
      <SEO
        title="Kurssit"
        description={`Salaisen Tiedekunnan opinto-opas: ${courses.length || 'kaikki'} kurssia hakuineen.`}
        path="/courses"
        jsonLd={[
          createItemListSchema(
            'Salaisen Tiedekunnan kurssit',
            courses.slice(0, 50).map((c, i) => ({
              name: c.fields.name,
              url: `${SITE_URL}/courses/${courseSlug(c)}`,
              position: i + 1,
            }))
          ),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Kurssit', url: `${SITE_URL}/courses` },
          ]),
        ]}
      />
      <Screen refreshing={isRefetching} onRefresh={refetch} contentClassName="gap-5">
        {Platform.OS === 'web' ? (
          <View className="gap-3 pb-2">
            <PageTitle>Kurssit</PageTitle>
            <Lede>Koko opinto-opas. Hae nimellä tai kurssikoodilla.</Lede>
          </View>
        ) : null}

        <SearchField
          value={q}
          onChangeText={(text) => router.setParams({ q: text || undefined })}
          placeholder="Hae nimellä tai koodilla"
        />

        <View className="gap-3">
          <ChipGroup
            label="Näytä"
            value={show}
            onChange={setShow}
            options={[
              { value: 'all', label: 'Kaikki' },
              { value: 'favorites', label: `Suosikit${favorites.size ? ` · ${favorites.size}` : ''}` },
            ]}
          />
          <View className="flex-row items-center justify-between gap-3">
            <Text className="text-ink-muted text-sm tabular-nums">
              {isPending ? 'Ladataan…' : `${courseCount(visible.length)} · ${totalCredits} op`}
            </Text>
            <Pressable
              onPress={() => {
                haptics.selection();
                setSort(sorts[(sorts.findIndex((o) => o.value === sort) + 1) % sorts.length].value);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Järjestys: ${sorts.find((o) => o.value === sort)?.label}. Vaihda napauttamalla.`}
              hitSlop={8}
              className="flex-row items-center gap-1.5 web:cursor-pointer"
            >
              <ArrowUpDown size={14} color={colors.accent} />
              <Text className="text-stamp text-sm font-medium">{sorts.find((o) => o.value === sort)?.label}</Text>
            </Pressable>
          </View>
        </View>

        {isPending ? (
          <LoadingRows count={8} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : visible.length === 0 ? (
          show === 'favorites' && !q ? (
            <EmptyState
              title="Ei vielä suosikkeja"
              message="Lisää kurssi suosikiksi sydämestä tai pitkällä painalluksella."
            />
          ) : (
            <EmptyState title="Ei osumia" message={`Hakusanalla ”${q}” ei löytynyt kursseja.`} />
          )
        ) : (
          <RowGroup>
            <Rows
              items={visible}
              keyOf={courseSlug}
              render={(c) => <CourseRow course={c} onPrefetch={prefetchCourse} />}
            />
          </RowGroup>
        )}
      </Screen>
    </>
  );
}
