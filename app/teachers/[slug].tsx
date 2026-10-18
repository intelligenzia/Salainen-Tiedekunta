import { courseCount } from '@/lib/utils';
import { Breadcrumb } from '@/components/Breadcrumb';
import { SEO } from '@/components/SEO';
import { RowGroup, SectionHeader } from '@/components/ui/editorial';
import { Avatar, CourseRow, Rows, courseSlug } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import { getTeacher, getTeachers } from '@/lib/contentful';
import { usePrefetch, useTeacher } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createPersonSchema, SITE_URL } from '@/lib/seo';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Platform, View } from 'react-native';

const isWeb = Platform.OS === 'web';

type LoaderData = Awaited<ReturnType<typeof getTeacher>>;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  try {
    const teachers = await getTeachers();
    return teachers.map((teacher) => ({ slug: teacher.fields.slug }));
  } catch {
    return [];
  }
}

export async function loader(_request: unknown, params: Record<string, string | string[]>): Promise<LoaderData> {
  if (!isWeb) return null;
  try {
    return await getTeacher(decodeURIComponent(String(params.slug)));
  } catch {
    return null;
  }
}

export default function TeacherDetailScreen() {
  const loaderData = useWebLoaderData<LoaderData>();
  const { slug = '' } = useLocalSearchParams<{ slug: string }>();
  const query = useTeacher(slug);
  const { prefetchCourse } = usePrefetch();

  const data = query.data ?? loaderData ?? null;

  if (!data) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <Screen>
          {query.isPending ? (
            <View className="flex-row items-center gap-4 pt-2">
              <Skeleton width={72} height={72} borderRadius={36} />
              <Skeleton height={28} width="55%" />
            </View>
          ) : query.isError ? (
            <ErrorState onRetry={query.refetch} />
          ) : (
            <EmptyState title="Opettajaa ei löytynyt" />
          )}
        </Screen>
      </>
    );
  }

  const { teacher, courses } = data;
  const name = teacher.fields.name || teacher.fields.slug;
  const credits = courses.reduce((sum, c) => sum + (c.fields.ects || 0), 0);
  const description = `${name} opettaa Salaisessa Tiedekunnassa ${courseCount(courses.length)}.`;

  return (
    <>
      <SEO
        title={name}
        description={description}
        path={`/teachers/${teacher.fields.slug}`}
        type="profile"
        jsonLd={[
          createPersonSchema({ name, slug: teacher.fields.slug, description, image: teacher.avatarUrl }),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Opettajat', url: `${SITE_URL}/teachers` },
            { name, url: `${SITE_URL}/teachers/${teacher.fields.slug}` },
          ]),
        ]}
      />
      <Stack.Screen options={{ title: '' }} />
      <Breadcrumb items={[{ label: 'Opettajat', href: '/teachers' }, { label: name }]} />
      <Screen refreshing={query.isRefetching} onRefresh={query.refetch}>
        <View className="flex-row items-center gap-5">
          <Avatar teacher={teacher} size={88} />
          <View className="flex-1 gap-1">
            <Text
              selectable
              role="heading"
              aria-level="1"
              className="font-serif text-ink text-[28px] leading-9 tracking-tight web:text-4xl web:leading-[44px]"
            >
              {name}
            </Text>
            <Text className="text-ink-muted text-[15px] tabular-nums">
              {courseCount(courses.length)} · {credits} op
            </Text>
          </View>
        </View>

        <View>
          <SectionHeader title="Kurssit" />
          {courses.length ? (
            <RowGroup>
              <Rows
                items={courses}
                keyOf={courseSlug}
                render={(c) => <CourseRow course={c} onPrefetch={prefetchCourse} />}
              />
            </RowGroup>
          ) : (
            <EmptyState title="Ei kursseja" message="Opettajan kurssit ovat toistaiseksi salaisia." />
          )}
        </View>
      </Screen>
    </>
  );
}
