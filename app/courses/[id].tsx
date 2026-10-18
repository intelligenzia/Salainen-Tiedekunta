import { courseCount } from '@/lib/utils';
import { Breadcrumb } from '@/components/Breadcrumb';
import { RichText } from '@/components/RichText';
import { SEO } from '@/components/SEO';
import { RowGroup, SectionHeader } from '@/components/ui/editorial';
import { Avatar, NavRow, Rows } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { getCourse, getCourses, majorCourses, type CourseEntry, type TeacherEntry } from '@/lib/contentful';
import { haptics } from '@/lib/haptics';
import { useCourse, useMajorsForCourse } from '@/lib/hooks/useQueries';
import { createBreadcrumbSchema, createCourseSchema, SITE_URL } from '@/lib/seo';
import { useFavorites } from '@/lib/stores/favorites';
import { useColors } from '@/lib/stores/theme';
import { documentToPlainTextString } from '@contentful/rich-text-plain-text-renderer';
import { useWebLoaderData } from '@/lib/hooks/useWebLoaderData';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Heart, Share as ShareIcon } from 'lucide-react-native';
import { Platform, Pressable, Share, View } from 'react-native';

const isWeb = Platform.OS === 'web';

type LoaderData = { course: CourseEntry; teachers: TeacherEntry[] } | null;

export async function generateStaticParams(): Promise<{ id: string }[]> {
  try {
    const courses = await getCourses();
    return courses.map((course) => ({ id: course.fields.courseId || course.sys.id }));
  } catch {
    return [];
  }
}

export async function loader(_request: unknown, params: Record<string, string | string[]>): Promise<LoaderData> {
  if (!isWeb) return null;
  try {
    return await getCourse(decodeURIComponent(String(params.id)));
  } catch {
    return null;
  }
}

function ActionButton({
  label,
  icon,
  onPress,
  selected,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  selected?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={selected === undefined ? undefined : { selected }}
      className={
        selected
          ? 'flex-row items-center gap-2 rounded-full bg-stamp px-4 py-2.5 active:opacity-80 web:cursor-pointer'
          : 'flex-row items-center gap-2 rounded-full border border-rule-strong px-4 py-2.5 active:bg-sunken web:cursor-pointer'
      }
    >
      {icon}
      <Text className={selected ? 'text-on-stamp text-sm font-semibold' : 'text-ink text-sm font-medium'}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function CourseDetailScreen() {
  const loaderData = useWebLoaderData<LoaderData>();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const { isFavorite, toggleFavorite } = useFavorites();
  const query = useCourse(id);

  const data = query.data ?? loaderData ?? null;
  const course = data?.course;
  const teachers = data?.teachers ?? [];
  const majors = useMajorsForCourse(course?.sys.id);

  const courseId = course?.fields.courseId || id;
  const fav = isFavorite(courseId);
  const url = `${SITE_URL}/courses/${courseId}`;

  const onToggleFavorite = () => {
    haptics.selection();
    toggleFavorite(courseId);
  };

  const onShare = () => {
    haptics.light();
    if (isWeb && typeof navigator !== 'undefined' && !navigator.share) {
      navigator.clipboard?.writeText(url);
      return;
    }
    Share.share({ url, message: `${course?.fields.name} – ${url}`, title: course?.fields.name }).catch(() => {});
  };

  if (!course) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <Screen>
          {query.isPending ? (
            <View className="gap-4 pt-2">
              <Skeleton height={14} width={80} />
              <Skeleton height={32} width="80%" />
              <Skeleton height={16} width="100%" />
              <Skeleton height={16} width="90%" />
            </View>
          ) : query.isError ? (
            <ErrorState onRetry={query.refetch} />
          ) : (
            <EmptyState title="Kurssia ei löytynyt" message={`Kurssikoodilla ”${id}” ei ole kurssia.`} />
          )}
        </Screen>
      </>
    );
  }

  const { name, ects, description } = course.fields;
  const plain = description ? documentToPlainTextString(description) : '';
  const pageDescription = plain.slice(0, 160) || `${name} – ${ects} opintopistettä.`;

  return (
    <>
      <SEO
        title={`${courseId} ${name}`}
        description={pageDescription}
        path={`/courses/${courseId}`}
        type="article"
        jsonLd={[
          createCourseSchema({
            name,
            courseId,
            description: pageDescription,
            ects,
            teachers: teachers.filter((t) => t.fields.name).map((t) => ({ name: t.fields.name!, slug: t.fields.slug })),
          }),
          createBreadcrumbSchema([
            { name: 'Etusivu', url: SITE_URL },
            { name: 'Kurssit', url: `${SITE_URL}/courses` },
            { name: courseId, url },
          ]),
        ]}
      />
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <View className="flex-row items-center gap-4">
              <Pressable
                onPress={onToggleFavorite}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={fav ? 'Poista suosikeista' : 'Lisää suosikiksi'}
              >
                <Heart size={22} color={colors.accent} fill={fav ? colors.accent : 'transparent'} />
              </Pressable>
              <Pressable onPress={onShare} hitSlop={8} accessibilityRole="button" accessibilityLabel="Jaa kurssi">
                <ShareIcon size={21} color={colors.accent} />
              </Pressable>
            </View>
          ),
        }}
      />
      <Breadcrumb items={[{ label: 'Kurssit', href: '/courses' }, { label: courseId }]} />
      <Screen refreshing={query.isRefetching} onRefresh={query.refetch}>
        <View className="gap-2">
          <Text
            selectable
            role="heading"
            aria-level="1"
            className="font-serif text-ink text-[32px] leading-10 tracking-tight web:text-5xl web:leading-[56px]"
          >
            {name.trim()}
          </Text>
          <Text className="text-ink-muted text-[15px] leading-5 tabular-nums">
            {[courseId, `${ects} op`, teachers.map((t) => t.fields.name).filter(Boolean).join(', ')]
              .filter(Boolean)
              .join('  ·  ')}
          </Text>
          {isWeb ? (
            <View className="flex-row gap-3 pt-2">
              <ActionButton
                label={fav ? 'Suosikeissa' : 'Lisää suosikiksi'}
                selected={fav}
                onPress={onToggleFavorite}
                icon={<Heart size={16} color={fav ? colors.background : colors.foreground} fill={fav ? colors.background : 'transparent'} />}
              />
              <ActionButton label="Kopioi linkki" onPress={onShare} icon={<ShareIcon size={16} color={colors.foreground} />} />
            </View>
          ) : null}
        </View>

        {description ? (
          <View className="border-t border-rule pt-6">
            <RichText document={description} />
          </View>
        ) : null}

        {teachers.length ? (
          <View>
            <SectionHeader title={teachers.length > 1 ? 'Opettajat' : 'Opettaja'} />
            <RowGroup>
              <Rows
                items={teachers}
                inset={68}
                keyOf={(t) => t.sys.id}
                render={(t) => (
                  <NavRow
                    href={`/teachers/${t.fields.slug}`}
                    title={t.fields.name || t.fields.slug}
                    leading={<Avatar teacher={t} />}
                  />
                )}
              />
            </RowGroup>
          </View>
        ) : null}

        {majors.length ? (
          <View>
            <SectionHeader title="Kuuluu pääaineisiin" />
            <RowGroup>
              <Rows
                items={majors}
                keyOf={(m) => m.sys.id}
                render={(m) => (
                  <NavRow
                    href={`/majors/${m.fields.slug || m.sys.id}`}
                    title={m.fields.name}
                    meta={courseCount(majorCourses(m).length)}
                  />
                )}
              />
            </RowGroup>
          </View>
        ) : null}
      </Screen>
    </>
  );
}
