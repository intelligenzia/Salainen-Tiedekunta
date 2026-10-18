import { courseCount } from '@/lib/utils';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { SEO } from '@/components/SEO';
import { SearchField } from '@/components/ui/controls';
import { Lede, PageTitle, RowGroup } from '@/components/ui/editorial';
import { NavRow, Rows } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { EmptyState, ErrorState, LoadingRows } from '@/components/ui/states';
import { getMajors, majorCourses, type MajorEntry } from '@/lib/contentful';
import { useMajors, usePrefetch } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createItemListSchema, SITE_URL } from '@/lib/seo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Platform, View } from 'react-native';

const majorSlug = (m: MajorEntry) => m.fields.slug || m.sys.id;

export async function loader(): Promise<MajorEntry[] | null> {
  if (Platform.OS !== 'web') return null;
  try {
    return await getMajors();
  } catch {
    return null;
  }
}

export default function MajorsScreen() {
  const router = useRouter();
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const { data: majors = [], isPending, isError, refetch, isRefetching } = useMajors(useWebLoaderData<MajorEntry[] | null>());
  const { prefetchMajor } = usePrefetch();

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return query ? majors.filter((m) => m.fields.name.toLowerCase().includes(query)) : majors;
  }, [majors, q]);

  return (
    <>
      <SEO
        title="Pääaineet"
        description="Salaisen Tiedekunnan pääaineet ja niihin kuuluvat kurssit."
        path="/majors"
        jsonLd={[
          createItemListSchema(
            'Salaisen Tiedekunnan pääaineet',
            majors.map((m, i) => ({ name: m.fields.name, url: `${SITE_URL}/majors/${majorSlug(m)}`, position: i + 1 }))
          ),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Pääaineet', url: `${SITE_URL}/majors` },
          ]),
        ]}
      />
      <Screen refreshing={isRefetching} onRefresh={refetch} contentClassName="gap-5">
        {Platform.OS === 'web' ? (
          <View className="gap-3 pb-2">
            <PageTitle>Pääaineet</PageTitle>
            <Lede>Pääaine muodostaa opintojen rungon. Valitse suunta ja tutustu sen kursseihin.</Lede>
          </View>
        ) : (
          <Lede className="text-[15px] leading-6">
            Pääaine muodostaa opintojen rungon. Valitse suunta ja tutustu sen kursseihin.
          </Lede>
        )}

        <SearchField
          value={q}
          onChangeText={(text) => router.setParams({ q: text || undefined })}
          placeholder="Hae pääaineita"
        />

        {isPending ? (
          <LoadingRows count={6} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : visible.length === 0 ? (
          <EmptyState title="Ei osumia" message={`Hakusanalla ”${q}” ei löytynyt pääaineita.`} />
        ) : (
          <RowGroup>
            <Rows
              items={visible}
              keyOf={majorSlug}
              render={(m) => {
                const courses = majorCourses(m);
                const credits = courses.reduce((sum, c) => sum + (c.fields.ects || 0), 0);
                return (
                  <NavRow
                    href={`/majors/${majorSlug(m)}`}
                    title={m.fields.name}
                    description={courseCount(courses.length)}
                    meta={`${credits} op`}
                    onPrefetch={() => prefetchMajor(majorSlug(m))}
                  />
                );
              }}
            />
          </RowGroup>
        )}
      </Screen>
    </>
  );
}
