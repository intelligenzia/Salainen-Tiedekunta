import { SEO } from '@/components/SEO';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Lede, PageTitle, RowGroup, SectionHeader } from '@/components/ui/editorial';
import { CourseRow, NavRow, Rows, courseSlug } from '@/components/ui/rows';
import { Screen } from '@/components/ui/screen';
import { LoadingRows } from '@/components/ui/states';
import { Text } from '@/components/ui/text';
import type { CourseEntry } from '@/lib/contentful';
import { useCourses, useMajors, usePrefetch, useTeachers } from '@/lib/hooks/useQueries';
import { createFAQSchema, createItemListSchema, SITE_URL } from '@/lib/seo';
import { useMemo } from 'react';
import { Platform, View } from 'react-native';

const isWeb = Platform.OS === 'web';

const INTRO =
  'Salainen tiedekunta on Helsingin yliopistoon vuonna 1998 perustettu kognitiotieteen monipuolista opetusta ja tutkimusta kehittävä organisaatio. Muutaman aktiivisen opiskelijan alullepanema hanke on muutamassa vuodessa kasvanut useita laitoksia sisältäväksi täysimittaiseksi tiedekunnaksi.';

const sections = [
  { title: 'Pääaineet', description: 'Opintosuunnat ja niiden kokonaisuudet', href: '/majors' },
  { title: 'Kurssit', description: 'Koko opinto-opas yhdellä sivulla', href: '/courses' },
  { title: 'Opettajat', description: 'Tiedekunnan opettajat ja tutkijat', href: '/teachers' },
] as const;

const facultyInfo = [
  {
    id: 'hallinto',
    title: 'Hallinto ja asema yliopistossa',
    content: `Tiedekunta muodostaa itsenäisen kokonaisuuden, joka on riippumaton yliopiston muusta toiminnasta. Hallinto on salamyhkäinen ja kryptinen kokonaisuus, jonka ymmärtäminen tuottaa ylivoimaisia vaikeuksia kaikille tiedekunnan toimintaa tarkkaileville. Tämän tarkoituksena on tiedekunnan toiminnan suojeleminen.

Legaalisista syistä tiedekunnan toiminta joudutaan pitämään toistaiseksi salaisena, ja pääosa opetuksesta järjestetään suljettujen ovien takana. Henkilökunta toivoo yhteiskunnan ja sen myötä yliopiston kehittyvän nykyajan tarpeita vastaavaksi siten, että sal. tdk:n toiminta voidaan tehdä lopulta täysin julkiseksi.

Salainen tiedekunta pyrkii tutkimuksen huippuyksiköksi vuonna 2005. Tämän vuoksi myös opettamista kehitetään nyt voimakkaasti ja opiskelijoita pyydetään täyttämään kurssien palautelomakkeet, joista osa on myös tämän oppaan liitteinä.`,
  },
  {
    id: 'tilat',
    title: 'Tiedekunnan tilat',
    content: `Salaisen tiedekunnan tilat vaihtavat olinpaikkaa nopeaan tahtiin. Keskeisen elementin muodostaa puhallettava toimisto, joka sijaitsee yleensä jossain kaupungin puistossa ellei satu olemaan lainassa tai paikattavana. Uusimpana hankintana tiedekunnalla on oma puhallettu (NASA:n tahattomasti lahjoittama) avaruusalus.`,
  },
  {
    id: 'hyvaksiluku',
    title: 'Opintojen hyväksilukeminen',
    content: `Muualla suoritettujen opintojen hyväksilukemisesta päätetään laitoskohtaisesti. Muissa korkeakouluissa ja tiedekunnissa ei juuri tarjota salaisen tiedekunnan kurssivaatimuksia vastaavaa opetusta, mutta joitakin taitoja opiskelija on voinut hyvinkin saavuttaa elämässään muuta kautta, esimerkiksi harrastusten piirissä.`,
  },
  {
    id: 'neuvonta',
    title: 'Opintoneuvonta',
    content: `Opintoneuvontaa annetaan pääasiassa telepaattisesti. Mikäli telepatia tuottaa ongelmia, kannattaa opiskelijan kääntyä tiedekunnan toimiston puoleen.`,
  },
  {
    id: 'opiskeluoikeus',
    title: 'Opiskeluoikeus',
    content: `Opiskeluoikeutta tiedekunnassa ei ole mitenkään rajoitettu. Opetuksesta kiinnostuneen on kuitenkin syytä huomioida kohta Opiskelijan velvollisuudet.`,
  },
  {
    id: 'velvollisuudet',
    title: 'Opiskelijan velvollisuudet',
    content: `Tiedekuntaan kirjoittautuva joutuu antamaan salassapitolupauksen, joka velvoittaa hänet salaamaan tiettyjen kurssien opettajien henkilöllisyydet, luento- ja harjoitustyöajat ja -paikat, kurssimateriaalien säilytyspaikat sekä kurssien tarkemman sisällön - myös ja eritoten poliisikuulustelussa.`,
  },
  {
    id: 'vaihto',
    title: 'Opiskelijavaihto',
    content: `Salainen tiedekunta pidättää oikeuden vaihtaa opiskelija milloin tahansa mihin tahansa. Vaihtaminen tapahtuu suurella varmuudella erityisesti, jos opiskelija epäonnistuu salassapitovelvollisuuden täyttämisessä.`,
  },
];

// Same picks for everyone on a given day
function dailyPicks(courses: CourseEntry[], count: number): CourseEntry[] {
  const today = new Date();
  let seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const random = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const shuffled = [...courses];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

function Stat({ value, label }: { value: number | undefined; label: string }) {
  return (
    <View className="flex-1 items-center gap-0.5 py-4">
      <Text className="text-ink text-[22px] leading-7 font-semibold tabular-nums">{value ?? '–'}</Text>
      <Text className="text-ink-muted text-[13px]">{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const courses = useCourses();
  const majors = useMajors();
  const teachers = useTeachers();
  const { prefetchCourse } = usePrefetch();

  const picks = useMemo(() => dailyPicks(courses.data ?? [], 4), [courses.data]);
  const totalCredits = courses.data?.reduce((sum, c) => sum + (c.fields.ects || 0), 0);

  const refetchAll = () => {
    courses.refetch();
    majors.refetch();
    teachers.refetch();
  };

  return (
    <>
      <SEO
        title="Salainen Tiedekunta"
        description="Salainen tiedekunta on Helsingin yliopistoon vuonna 1998 perustettu kognitiotieteen monipuolista opetusta ja tutkimusta kehittävä organisaatio."
        path="/"
        jsonLd={[
          createFAQSchema(facultyInfo.map((i) => ({ question: i.title, answer: i.content.slice(0, 300) + '...' }))),
          createItemListSchema(
            'Salaisen Tiedekunnan osastot',
            sections.map((s, i) => ({ name: s.title, url: `${SITE_URL}${s.href}`, position: i + 1 }))
          ),
        ]}
      />
      <Screen refreshing={courses.isRefetching} onRefresh={refetchAll}>
        <View className="gap-4">
          {isWeb ? <PageTitle>Salainen Tiedekunta</PageTitle> : null}
          <Lede>{INTRO}</Lede>
        </View>

        <RowGroup className="flex-row">
          <Stat value={courses.data?.length} label="kurssia" />
          <View className="w-hairline bg-rule my-3" />
          <Stat value={majors.data?.length} label="pääainetta" />
          <View className="w-hairline bg-rule my-3" />
          <Stat value={totalCredits} label="opintopistettä" />
        </RowGroup>

        <View>
          <SectionHeader title="Päivän kurssit" detail="vaihtuu päivittäin" />
          {courses.isPending ? (
            <LoadingRows count={4} />
          ) : (
            <RowGroup>
              <Rows items={picks} keyOf={courseSlug} render={(c) => <CourseRow course={c} onPrefetch={prefetchCourse} />} />
            </RowGroup>
          )}
        </View>

        {isWeb ? (
          <View>
            <SectionHeader title="Selaa opinto-opasta" />
            <RowGroup>
              <Rows
                items={[...sections]}
                keyOf={(s) => s.href}
                render={(s) => <NavRow href={s.href} title={s.title} description={s.description} />}
              />
            </RowGroup>
          </View>
        ) : null}

        <View>
          <SectionHeader title="Tietoa tiedekunnasta" />
          <RowGroup>
            <Accordion type="multiple" collapsible>
              {facultyInfo.map((item, i) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className={i === facultyInfo.length - 1 ? 'px-4 border-b-0' : 'px-4'}
                >
                  <AccordionTrigger>
                    <Text className="text-ink text-[17px] leading-[22px] flex-1">{item.title}</Text>
                  </AccordionTrigger>
                  <AccordionContent>
                    <Text selectable className="text-ink-soft text-[15px] leading-[22px]">
                      {item.content}
                    </Text>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </RowGroup>
        </View>
      </Screen>
    </>
  );
}
