import { courseCount } from '@/lib/utils';
import { Breadcrumb } from '@/components/Breadcrumb';
import { RichText } from '@/components/RichText';
import { SEO } from '@/components/SEO';
import { RowGroup, SectionHeader } from '@/components/ui/editorial';
import { CourseRow, Rows, courseSlug } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { getMajor, getMajors, type CourseEntry, type MajorEntry } from '@/lib/contentful';
import { useMajor, usePrefetch } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createStudyProgramSchema, SITE_URL } from '@/lib/seo';
import { documentToPlainTextString } from '@contentful/rich-text-plain-text-renderer';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Platform, View } from 'react-native';

const isWeb = Platform.OS === 'web';

type LoaderData = { major: MajorEntry; courses: CourseEntry[] } | null;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const majors = await getMajors();
    return majors.map((major) => ({ slug: major.fields.slug || major.sys.id }));
  } catch {
    return [];
  }
}

export async function loader(_request: unknown, params: Record<string, string | string[]>): Promise<LoaderData> {
  if (!isWeb) return null;
  try {
    return await getMajor(decodeURIComponent(String(params.slug)));
  } catch {
    return null;
  }
}

export default function MajorDetailScreen() {
  const loaderData = useWebLoaderData<LoaderData>();
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const query = useMajor(slug);
  const { prefetchCourse } = usePrefetch();

  const data = query.data ?? loaderData ?? null;

  if (!data) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <Screen>
          {query.isPending ? (
            <View className="gap-4 pt-2">
              <Skeleton height={32} width="70%" />
              <Skeleton height={16} width="100%" />
              <Skeleton height={16} width="85%" />
            </View>
          ) : query.isError ? (
            <ErrorState onRetry={query.refetch} />
          ) : (
            <EmptyState title="Pääainetta ei löytynyt" />
          )}
        </Screen>
      </>
    );
  }

  const { major, courses } = data;
  const name = major.fields.name;
  const majorSlug = major.fields.slug || slug;
  const totalCredits = courses.reduce((sum, c) => sum + (c.fields.ects || 0), 0);
  const intro = major.fields.introduction;
  const description =
    (intro ? documentToPlainTextString(intro).slice(0, 160) : '') ||
    `${name}: ${courseCount(courses.length)}, ${totalCredits} opintopistettä.`;

  return (
    <>
      <SEO
        title={name}
        description={description}
        path={`/majors/${majorSlug}`}
        jsonLd={[
          createStudyProgramSchema({
            name,
            slug: majorSlug,
            description,
            totalCredits,
            courses: courses.map((c) => ({ name: c.fields.name, courseId: courseSlug(c) })),
          }),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Pääaineet', url: `${SITE_URL}/majors` },
            { name, url: `${SITE_URL}/majors/${majorSlug}` },
          ]),
        ]}
      />
      <Stack.Screen options={{ title: '' }} />
      <Breadcrumb items={[{ label: 'Pääaineet', href: '/majors' }, { label: name }]} />
      <Screen refreshing={query.isRefetching} onRefresh={query.refetch}>
        <View className="gap-2">
          <Text
            selectable
            role="heading"
            aria-level="1"
            className="font-serif text-ink text-[32px] leading-10 tracking-tight web:text-5xl web:leading-[56px]"
          >
            {name}
          </Text>
          <Text className="text-ink-muted text-[15px] tabular-nums">
            {courseCount(courses.length)} · {totalCredits} op yhteensä
          </Text>
        </View>

        {intro ? (
          <View className="border-t border-rule pt-6">
            <RichText document={intro} />
          </View>
        ) : null}

        <View>
          <SectionHeader title="Kurssit" detail={`${courses.length}`} />
          {courses.length ? (
            <RowGroup>
              <Rows
                items={[...courses].sort((a, b) => a.fields.name.trim().localeCompare(b.fields.name.trim(), 'fi'))}
                keyOf={courseSlug}
                render={(c) => <CourseRow course={c} onPrefetch={prefetchCourse} />}
              />
            </RowGroup>
          ) : (
            <EmptyState title="Ei kursseja" message="Tähän pääaineeseen ei ole vielä liitetty kursseja." />
          )}
        </View>
      </Screen>
    </>
  );
}
