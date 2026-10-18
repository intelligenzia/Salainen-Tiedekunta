import { getTeachers, type TeacherEntry } from '@/lib/contentful';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { SEO } from '@/components/SEO';
import { SearchField } from '@/components/ui/controls';
import { Lede, PageTitle, RowGroup } from '@/components/ui/editorial';
import { Avatar, NavRow, Rows } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { EmptyState, ErrorState, LoadingRows } from '@/components/ui/states';
import { usePrefetch, useTeachers } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createItemListSchema, SITE_URL } from '@/lib/seo';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Platform, View } from 'react-native';

export async function loader(): Promise<TeacherEntry[] | null> {
  if (Platform.OS !== 'web') return null;
  try {
    return await getTeachers();
  } catch {
    return null;
  }
}

export default function TeachersScreen() {
  const router = useRouter();
  const { q = '' } = useLocalSearchParams<{ q?: string }>();
  const { data: teachers = [], isPending, isError, refetch, isRefetching } = useTeachers(useWebLoaderData<TeacherEntry[] | null>());
  const { prefetchTeacher } = usePrefetch();

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return query ? teachers.filter((t) => t.fields.name?.toLowerCase().includes(query)) : teachers;
  }, [teachers, q]);

  return (
    <>
      <SEO
        title="Opettajat"
        description="Salaisen Tiedekunnan opettajat ja heidän kurssinsa."
        path="/teachers"
        jsonLd={[
          createItemListSchema(
            'Salaisen Tiedekunnan opettajat',
            teachers.map((t, i) => ({
              name: t.fields.name || t.fields.slug,
              url: `${SITE_URL}/teachers/${t.fields.slug}`,
              position: i + 1,
            }))
          ),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Opettajat', url: `${SITE_URL}/teachers` },
          ]),
        ]}
      />
      <Screen refreshing={isRefetching} onRefresh={refetch} contentClassName="gap-5">
        {Platform.OS === 'web' ? (
          <View className="gap-3 pb-2">
            <PageTitle>Opettajat</PageTitle>
            <Lede>Osa opettajien henkilöllisyyksistä on salassapitovelvollisuuden piirissä.</Lede>
          </View>
        ) : null}

        <SearchField
          value={q}
          onChangeText={(text) => router.setParams({ q: text || undefined })}
          placeholder="Hae opettajia"
        />

        {isPending ? (
          <LoadingRows count={6} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : visible.length === 0 ? (
          <EmptyState title="Ei osumia" message={`Hakusanalla ”${q}” ei löytynyt opettajia.`} />
        ) : (
          <RowGroup>
            <Rows
              items={visible}
              inset={68}
              keyOf={(t) => t.sys.id}
              render={(t) => (
                <NavRow
                  href={`/teachers/${t.fields.slug}`}
                  title={t.fields.name || t.fields.slug}
                  leading={<Avatar teacher={t} size={40} />}
                  onPrefetch={() => prefetchTeacher(t.fields.slug)}
                />
              )}
            />
          </RowGroup>
        )}
      </Screen>
    </>
  );
}
