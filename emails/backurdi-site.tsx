import React from 'react';
import {
  Body,
  Button,
  Column,
  Container,
  Font,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Text,
} from '@react-email/components';
import type { CSSProperties, ReactNode } from 'react';

import { projects } from '../src/data/projects';

export const subject = 'Bachir Kurdi, full-stack developer';

const SITE = 'https://www.backurdi.com';

const sans = "'Satoshi', Arial, Helvetica, sans-serif";
const mono =
  "'Cascadia Code', Cascadia, 'Courier New', Courier, monospace";

const color = {
  bg: '#1c1917',
  card: '#292524',
  text: '#fffbeb',
  muted: '#a3a3a3',
  soft: '#e7e5e4',
  rose: '#ffe4e6',
  roseHot: '#fb7185',
  line: '#494142',
  tagBorder: '#3f3f46',
  button: '#605656',
};

const experience = [
  {
    company: 'JP/Politikens Hus',
    dates: 'Current',
    title: 'Software Engineer and Team Lead',
    summary:
      "First developer on a self-service white-label platform built to scale across the group's brands.",
    bullets: [
      'Built frontend and backend systems with Next.js, TailwindCSS, OS Zero, and NestJS.',
      'Worked with stakeholders and designers from definition through delivery, then hired and led the expanded team.',
    ],
    stack: [
      'TypeScript',
      'Next.js',
      'TailwindCSS',
      'OS Zero',
      'NestJS',
    ],
  },
  {
    company: 'Suplient and Capio',
    dates: 'Mar 2023 - Nov 2024',
    title: 'Co-Founder and CTO',
    summary:
      'Built products for mental health professionals and regulated sales teams, from first version to operational systems.',
    bullets: [
      'Built CRM, lead management, appointment, billing, and communication systems.',
      'Shipped AI-driven content tooling and set up Docker and AWS delivery pipelines.',
    ],
    stack: [
      'TypeScript',
      'Next.js',
      'Vue.js',
      'AI',
      'Node.js',
      'Docker',
      'AWS',
    ],
  },
  {
    company: 'A.P. Moller - Maersk',
    dates: 'Nov 2021 - Mar 2023',
    title: 'Software Development Engineer',
    summary:
      'Part of the founding team working on the Maersk container booking flow.',
    bullets: [
      'Cleaned up the codebase, fixed bugs, and aligned the UI with the design system.',
      'Implemented new features through close collaboration, pair programming, and stronger testing practices.',
    ],
    stack: ['Vue.js', 'TypeScript', 'Sass', 'Jest', 'GitHub'],
  },
  {
    company: 'Consensus',
    dates: 'Apr 2021 - Nov 2021',
    title: 'Front-end Engineer',
    summary:
      'Built interactive conference and event systems with a strong focus on engagement.',
    bullets: [
      'Turned business requirements into Angular features while improving code quality and fixing bugs.',
    ],
    stack: ['Angular', 'Karma', 'Jasmine', 'GitHub', 'GitLab'],
  },
  {
    company: 'Cobiro',
    dates: 'Dec 2019 - Apr 2021',
    title: 'Front-end Engineer',
    summary:
      'Owned the payment flow and helped modernize the frontend structure.',
    bullets: [
      'Implemented the Adyen payment flow and helped move the codebase toward a more modular, test-driven structure.',
    ],
    stack: ['Angular', 'Vue.js', 'Jasmine', 'CircleCI'],
  },
];

const skills: Array<{ title: string; level: number }> = [
  { title: 'React', level: 3 },
  { title: 'Next.js', level: 3 },
  { title: 'TypeScript', level: 3 },
  { title: 'Sass', level: 3 },
  { title: 'Angular', level: 2.5 },
  { title: 'GitHub', level: 3 },
  { title: 'AI', level: 3 },
  { title: 'Vue.js', level: 3 },
  { title: 'TailwindCSS', level: 3 },
  { title: 'React Native', level: 2 },
  { title: 'Node.js', level: 2.5 },
  { title: 'Prisma', level: 2 },
  { title: 'NestJS', level: 2 },
  { title: 'Git', level: 2.5 },
  { title: 'Docker', level: 1.5 },
];

const hobbies = [
  {
    src: `${SITE}/images/email/padel.png`,
    label: 'Padel tennis',
    alt: 'Padel',
  },
  {
    src: `${SITE}/images/email/kimono.png`,
    label: 'Brazilian Jiu jitsu',
    alt: 'Brazilian jiu jitsu',
  },
  {
    src: `${SITE}/images/email/bouldering.png`,
    label: 'Bouldering',
    alt: 'Bouldering',
  },
  {
    src: `${SITE}/images/email/coffee.png`,
    label: 'Good Coffee',
    alt: 'Coffee',
  },
];

const nav = [
  { label: 'CV', href: `${SITE}/cv.pdf` },
  { label: 'About', href: `${SITE}/about` },
  { label: 'Guestbook', href: `${SITE}/guestbook` },
  { label: 'GitHub', href: 'https://github.com/backurdi' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/bachir-kurdi-0399a161/',
  },
];

const about = [
  "Hey, I'm Bachir 🙋🏻‍♂️",
  "I'm a software engineer from Denmark with over 9 years of experience, currently working at JP/Politikens Hus. I was the first developer on a self-service project focused on building a white-label solution that can scale across the company's brands. I take projects from idea to delivery, working closely with business stakeholders and designers while building both frontend and backend systems with technologies like Next.js, Tailwind, OS Zero, and NestJS. I also took part in hiring the two additional developers who joined the team and led the team from there.",
];

const aboutMore = [
  "My interests are many; I love to keep my mind and body active. I'm a big fan of fitness, doing BJJ (Brazilian Jiu Jitsu), playing Padel tennis, Bouldering, and whatever can get the heart pumping. At the same time, I love to read, watch movies, and play games. I also love to travel and explore new places.",
  "This combination of interests is what keeps me interested in always learning something and creating new projects. It's really awesome what we can do these days with the internet and the tools we have available.",
  "It's been over 9 years since I discovered the world of programming. It's a discovery that never stops changing. I have become a big fan of TypeScript and Next.js. I have started to experiment a lot with backend code with Node, and I'm also playing around with Python.",
];

const css = `
  :root { color-scheme: light dark; supported-color-schemes: light dark; }
  body, table, td { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  body, .bg { background-color: ${color.bg} !important; }
  @media (prefers-color-scheme: dark), (prefers-color-scheme: light) {
    body, .bg { background-color: ${color.bg} !important; }
    .text { color: ${color.text} !important; }
    .muted { color: ${color.muted} !important; }
    .soft { color: ${color.soft} !important; }
    .rose { color: ${color.rose} !important; }
    .card { background-color: ${color.card} !important; }
  }
  @media only screen and (max-width: 480px) {
    .px { padding-left: 16px !important; padding-right: 16px !important; }
    .hero-name { font-size: 26px !important; line-height: 32px !important; }
    .stack { display: block !important; width: 100% !important; max-width: 100% !important; }
    .date { text-align: left !important; }
  }
  @font-face {
    font-family: 'Cascadia Code';
    font-style: normal;
    font-weight: 400;
    src: url('${SITE}/fonts/CascadiaCode.woff2') format('woff2');
    mso-font-alt: 'Courier New';
  }
`;

const rowsOf = <T,>(items: readonly T[], size: number) => {
  const rows: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    rows.push(items.slice(index, index + size));
  }

  return rows;
};

export const BackurdiSiteEmail = () => {
  return (
    <Html lang="en" dir="ltr">
      <Head>
        <title>
          Bachir Kurdi — Creating value for over 9 years
        </title>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1"
        />
        <meta name="color-scheme" content="light dark" />
        <meta
          name="supported-color-schemes"
          content="light dark"
        />
        <Font
          fontFamily="Satoshi"
          fallbackFontFamily={['Arial', 'sans-serif']}
          webFont={{
            url: `${SITE}/fonts/Satoshi.woff2`,
            format: 'woff2',
          }}
          fontWeight={400}
          fontStyle="normal"
        />
        <Font
          fontFamily="Satoshi"
          fallbackFontFamily={['Arial', 'sans-serif']}
          webFont={{
            url: `${SITE}/fonts/Satoshi.woff2`,
            format: 'woff2',
          }}
          fontWeight={700}
          fontStyle="normal"
        />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </Head>
      <Preview>
        Creating value for over 9 years. Bachir Kurdi, software
        engineer in Copenhagen.
      </Preview>
      <Body
        className="bg"
        style={{
          margin: 0,
          backgroundColor: color.bg,
          color: color.text,
          fontFamily: sans,
        }}
      >
        <Container
          className="bg"
          style={{
            maxWidth: '640px',
            width: '100%',
            margin: '0 auto',
            backgroundColor: color.bg,
          }}
        >
          <Section>
            <Row>
              <Column
                className="px"
                style={{
                  padding: '28px 24px 40px',
                }}
              >
                <Text className="muted" style={browserLink}>
                  <Link
                    href={`${SITE}/email`}
                    className="muted"
                    style={browserAnchor}
                  >
                    View in browser
                  </Link>
                </Text>

                <Text style={navRow}>
                  {nav.map((item, index) => (
                    <React.Fragment key={item.label}>
                      {index > 0 ? ' ' : null}
                      <Link
                        href={item.href}
                        className="rose"
                        style={navLink}
                      >
                        {item.label}
                      </Link>
                    </React.Fragment>
                  ))}
                </Text>

                <Row style={{ marginTop: '8px' }}>
                  <Column
                    style={{
                      width: '96px',
                      verticalAlign: 'middle',
                    }}
                  >
                    <Img
                      src={`${SITE}/images/profile.jpeg`}
                      alt="A picture of Bachir"
                      width="84"
                      height="84"
                      style={avatar}
                    />
                  </Column>
                  <Column
                    style={{
                      verticalAlign: 'middle',
                      paddingLeft: '16px',
                    }}
                  >
                    <Heading
                      as="h1"
                      className="hero-name text"
                      style={name}
                    >
                      Bachir Kurdi
                    </Heading>
                    <Text className="text" style={tagline}>
                      Creating value for over 9 years
                    </Text>
                  </Column>
                </Row>

                <Text className="text" style={body}>
                  Healthily obsessed with designing and coding
                  awesome stuff, to learn new things and grow by
                  solving hard problems.
                </Text>
                <Text className="text" style={body}>
                  Currently interested in building amazing tools
                  and utilizing AI with the incredible
                  technological developments we are experiencing.
                </Text>

                <Section>
                  <Row>
                    <Column style={strip}>
                      <Text className="muted" style={stripText}>
                        <span style={metaItem}>
                          <span style={dot}>● </span>
                          Software Engineer @ JP/Politikens Hus
                        </span>{' '}
                        <span style={metaItem}>
                          <span style={dot}>● </span>
                          Copenhagen - Denmark
                        </span>{' '}
                        <span style={metaItem}>
                          <span style={dot}>● </span>
                          December 21th
                        </span>
                      </Text>
                    </Column>
                  </Row>
                </Section>

                <Text className="text" style={label}>
                  What I like to do outside of work:
                </Text>

                <Section>
                  <Row>
                    <Column style={strip}>
                      {rowsOf(hobbies, 2).map((row) => (
                        <Row key={row[0]?.label}>
                          {row.map((hobby) => (
                            <Column
                              key={hobby.label}
                              style={{
                                width: '50%',
                                verticalAlign: 'middle',
                                padding: '6px 8px 6px 0',
                              }}
                            >
                              <Hobby
                                src={hobby.src}
                                alt={hobby.alt}
                                label={hobby.label}
                              />
                            </Column>
                          ))}
                        </Row>
                      ))}
                    </Column>
                  </Row>
                </Section>

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  About me
                </Heading>
                {about.map((paragraph) => (
                  <Text
                    key={paragraph.slice(0, 24)}
                    className="text"
                    style={body}
                  >
                    {paragraph}
                  </Text>
                ))}
                <Hr style={rule} />
                {aboutMore.map((paragraph) => (
                  <Text
                    key={paragraph.slice(0, 24)}
                    className="text"
                    style={body}
                  >
                    {paragraph}
                  </Text>
                ))}

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  Experience
                </Heading>
                <Text className="text" style={cvHeadline}>
                  Innovative Fullstack Engineer with an AI Twist
                </Text>
                <Text className="text" style={body}>
                  Fullstack engineer with 9 years of experience
                  building products from idea to delivery. Strong
                  across frontend, backend, product
                  collaboration, and technical leadership with
                  Next.js, TypeScript, Vue, React, Node.js,
                  NestJS, and Tailwind. I use AI systems to
                  optimize my own workflows and to deliver better
                  experiences for users.
                </Text>

                {experience.map((job) => (
                  <Card key={job.company}>
                    <Row>
                      <Column
                        className="stack"
                        style={{ verticalAlign: 'top' }}
                      >
                        <Heading
                          as="h3"
                          className="text"
                          style={cardTitle}
                        >
                          {job.company}
                        </Heading>
                      </Column>
                      <Column
                        className="stack date"
                        align="right"
                        style={{
                          width: '168px',
                          verticalAlign: 'top',
                          textAlign: 'right',
                        }}
                      >
                        <Text className="muted" style={dates}>
                          {job.dates}
                        </Text>
                      </Column>
                    </Row>
                    <Text className="rose" style={role}>
                      {job.title}
                    </Text>
                    <Text className="soft" style={summary}>
                      {job.summary}
                    </Text>
                    {job.bullets.map((bullet) => (
                      <Text
                        key={bullet}
                        className="soft"
                        style={bulletStyle}
                      >
                        {`• ${bullet}`}
                      </Text>
                    ))}
                    <Tags items={job.stack} />
                  </Card>
                ))}

                <Text className="muted" style={cvLink}>
                  <Link
                    href={`${SITE}/cv.pdf`}
                    className="rose"
                    style={inlineLink}
                  >
                    Download the CV
                  </Link>
                </Text>

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  My journey
                </Heading>
                {projects.map((project) => (
                  <Card key={project.title}>
                    <Row>
                      <Column
                        style={{
                          width: '44px',
                          verticalAlign: 'middle',
                        }}
                      >
                        <Img
                          src={`${SITE}${project.thumb}`}
                          alt=""
                          width="32"
                          height="32"
                          style={logo}
                        />
                      </Column>
                      <Column
                        style={{ verticalAlign: 'middle' }}
                      >
                        <Heading
                          as="h3"
                          className="text"
                          style={cardTitle}
                        >
                          {project.title}
                        </Heading>
                      </Column>
                    </Row>
                    <Text className="soft" style={summary}>
                      {project.description}
                    </Text>
                    <Tags items={project.techStack} />
                  </Card>
                ))}

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  Tech I use
                </Heading>
                {rowsOf(skills, 3).map((row) => (
                  <Row
                    key={row.map((item) => item.title).join('-')}
                  >
                    {row.map((skill) => (
                      <Column
                        key={skill.title}
                        style={{
                          width: '33.33%',
                          verticalAlign: 'top',
                        }}
                      >
                        <Section
                          className="card"
                          style={skillCard}
                        >
                          <Row>
                            <Column
                              style={{
                                padding: '12px 6px',
                                textAlign: 'center',
                              }}
                            >
                              <Text
                                className="text"
                                style={skillName}
                              >
                                {skill.title}
                              </Text>
                              <Text style={starLine}>
                                <Stars level={skill.level} />
                              </Text>
                            </Column>
                          </Row>
                        </Section>
                      </Column>
                    ))}
                  </Row>
                ))}

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  Languages
                </Heading>
                <Text className="muted" style={bodyTight}>
                  English · Danish · Arabic
                </Text>

                <Heading
                  as="h2"
                  className="text"
                  style={sectionTitle}
                >
                  Education
                </Heading>
                <Text className="text" style={eduTitle}>
                  Technical University of Denmark
                </Text>
                <Text className="muted" style={eduMeta}>
                  BE Process & Innovation, Class of 2019
                </Text>
                <Text className="text" style={eduTitle}>
                  Udemy
                </Text>
                <Text className="muted" style={eduMeta}>
                  Full-stack web development course
                </Text>

                <Hr style={ruleLoose} />

                <Row>
                  <Column
                    className="stack"
                    style={{
                      width: '50%',
                      verticalAlign: 'top',
                      paddingRight: '12px',
                    }}
                  >
                    {nav.map((item) => (
                      <Text key={item.label} style={footerItem}>
                        <Link
                          href={item.href}
                          className="rose"
                          style={inlineLink}
                        >
                          {item.label}
                        </Link>
                      </Text>
                    ))}
                    <Text style={footerItem}>
                      <Link
                        href={SITE}
                        className="rose"
                        style={inlineLink}
                      >
                        backurdi.com
                      </Link>
                    </Text>
                  </Column>
                  <Column
                    className="stack"
                    style={{
                      width: '50%',
                      verticalAlign: 'top',
                    }}
                  >
                    <Text style={footerItem}>
                      <Link
                        href="mailto:bachir.kurdi@gmail.com"
                        className="rose"
                        style={inlineLink}
                      >
                        bachir.kurdi@gmail.com
                      </Link>
                    </Text>
                    <Text style={footerItem}>
                      <Button
                        href="mailto:bachir.kurdi@gmail.com"
                        className="rose"
                        style={button}
                      >
                        Contact Me
                      </Button>
                    </Text>
                    <Text style={footerItem}>
                      <Button
                        href={`${SITE}/cv.pdf`}
                        className="rose"
                        style={button}
                      >
                        Download CV
                      </Button>
                    </Text>
                  </Column>
                </Row>
              </Column>
            </Row>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};

const Hobby = ({
  src,
  alt,
  label,
}: {
  src: string;
  alt: string;
  label: string;
}) => (
  <Row>
    <Column style={{ width: '36px', verticalAlign: 'middle' }}>
      <Img
        src={src}
        alt={alt}
        width="28"
        height="28"
        style={hobbyIcon}
      />
    </Column>
    <Column style={{ verticalAlign: 'middle' }}>
      <Text className="muted" style={hobbyLabel}>
        {label}
      </Text>
    </Column>
  </Row>
);

const Card = ({ children }: { children: ReactNode }) => (
  <Section className="card" style={card}>
    <Row>
      <Column style={{ padding: '16px 16px 8px' }}>
        {children}
      </Column>
    </Row>
  </Section>
);

const Tags = ({ items }: { items: string[] }) => (
  <Text style={tagRow}>
    {items.map((item, index) => (
      <span key={item}>
        {index > 0 ? ' ' : null}
        <span style={tag}>{item}</span>
      </span>
    ))}
  </Text>
);

const Stars = ({ level }: { level: number }) => (
  <span style={stars}>
    <span data-skip-in-text="true">
      {[0, 1, 2].map((index) => {
        const kind =
          level >= index + 1
            ? 'full'
            : level >= index + 0.5
            ? 'half'
            : 'empty';

        return (
          <Img
            key={kind + index}
            src={`${SITE}/images/email/star-${kind}.png`}
            alt=""
            width="14"
            height="14"
            style={starImg}
          />
        );
      })}
    </span>
    <span style={plainOnly}>{`${level}/3`}</span>
  </span>
);

const browserLink: CSSProperties = {
  margin: '0 0 18px',
  fontSize: '12px',
  lineHeight: '18px',
  textAlign: 'center',
  fontFamily: sans,
};

const browserAnchor: CSSProperties = {
  color: color.muted,
  textDecoration: 'underline',
  fontFamily: sans,
};

const navRow: CSSProperties = {
  margin: '0 0 22px',
  textAlign: 'right',
  fontFamily: sans,
};

const navLink: CSSProperties = {
  display: 'inline-block',
  margin: '0 0 8px 8px',
  padding: '7px 10px',
  backgroundColor: color.button,
  color: color.rose,
  borderRadius: '6px',
  fontFamily: sans,
  fontSize: '13px',
  fontWeight: 600,
  lineHeight: '16px',
  textDecoration: 'none',
};

const avatar: CSSProperties = {
  borderRadius: '999px',
  border: `3px solid ${color.roseHot}`,
  outline: '5px solid rgba(190, 18, 60, 0.12)',
};

const name: CSSProperties = {
  margin: 0,
  fontFamily: sans,
  fontSize: '32px',
  lineHeight: '38px',
  fontWeight: 700,
  color: color.text,
};

const tagline: CSSProperties = {
  margin: '4px 0 0',
  fontFamily: mono,
  fontSize: '16px',
  lineHeight: '24px',
  fontWeight: 500,
  color: color.text,
};

const body: CSSProperties = {
  margin: '0 0 16px',
  fontFamily: sans,
  fontSize: '16px',
  lineHeight: '26px',
  color: color.text,
};

const bodyTight: CSSProperties = {
  ...body,
  margin: '0 0 8px',
  color: color.muted,
};

const label: CSSProperties = {
  margin: '18px 0 8px',
  fontFamily: sans,
  fontSize: '16px',
  lineHeight: '24px',
  color: color.text,
};

const strip: CSSProperties = {
  borderTop: `1px solid ${color.line}`,
  borderBottom: `1px solid ${color.line}`,
  padding: '10px 0',
};

const stripText: CSSProperties = {
  margin: 0,
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '22px',
  fontWeight: 600,
  color: color.muted,
};

const metaItem: CSSProperties = {
  display: 'inline-block',
  margin: '4px 18px 4px 0',
};

const dot: CSSProperties = {
  color: color.rose,
  marginRight: '6px',
};

const hobbyIcon: CSSProperties = {
  borderRadius: '4px',
};

const hobbyLabel: CSSProperties = {
  margin: 0,
  paddingLeft: '8px',
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '20px',
  fontWeight: 600,
  color: color.muted,
};

const sectionTitle: CSSProperties = {
  margin: '36px 0 14px',
  fontFamily: sans,
  fontSize: '20px',
  lineHeight: '28px',
  fontWeight: 600,
  color: color.text,
};

const cvHeadline: CSSProperties = {
  margin: '0 0 12px',
  fontFamily: sans,
  fontSize: '18px',
  lineHeight: '26px',
  fontWeight: 700,
  color: color.text,
};

const rule: CSSProperties = {
  border: 'none',
  borderTop: `1px solid ${color.line}`,
  margin: '8px 0 20px',
};

const ruleLoose: CSSProperties = {
  ...rule,
  margin: '28px 0',
};

const card: CSSProperties = {
  backgroundColor: color.card,
  borderRadius: '8px',
  marginBottom: '8px',
};

const cardTitle: CSSProperties = {
  margin: '0 0 4px',
  fontFamily: sans,
  fontSize: '16px',
  lineHeight: '22px',
  fontWeight: 700,
  color: color.text,
};

const dates: CSSProperties = {
  margin: '2px 0 0',
  fontFamily: sans,
  fontSize: '13px',
  lineHeight: '20px',
  fontWeight: 600,
  color: color.muted,
};

const role: CSSProperties = {
  margin: '0 0 8px',
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '20px',
  fontWeight: 700,
  color: color.rose,
};

const summary: CSSProperties = {
  margin: '0 0 8px',
  fontFamily: sans,
  fontSize: '15px',
  lineHeight: '24px',
  color: color.soft,
};

const bulletStyle: CSSProperties = {
  margin: '0 0 6px',
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '22px',
  color: color.soft,
};

const tagRow: CSSProperties = {
  margin: '8px 0 8px',
  fontFamily: mono,
};

const tag: CSSProperties = {
  display: 'inline-block',
  margin: '0 8px 8px 0',
  padding: '4px 8px',
  border: `1px solid ${color.tagBorder}`,
  borderRadius: '6px',
  fontFamily: mono,
  fontSize: '12px',
  lineHeight: '16px',
  fontWeight: 600,
  color: color.text,
};

const cvLink: CSSProperties = {
  margin: '8px 0 0',
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '22px',
};

const skillCard: CSSProperties = {
  backgroundColor: color.card,
  borderRadius: '8px',
  margin: '4px',
};

const skillName: CSSProperties = {
  margin: '0 0 6px',
  fontFamily: sans,
  fontSize: '13px',
  lineHeight: '18px',
  fontWeight: 600,
  color: color.text,
  textAlign: 'center',
};

const starLine: CSSProperties = {
  margin: 0,
  textAlign: 'center',
};

const stars: CSSProperties = {
  fontSize: '14px',
  lineHeight: '18px',
};

const starImg: CSSProperties = {
  display: 'inline-block',
  margin: '0 1px',
  verticalAlign: 'middle',
  border: '0',
};

const plainOnly: CSSProperties = {
  display: 'none',
  maxHeight: 0,
  overflow: 'hidden',
  fontSize: 0,
  lineHeight: '0',
  color: color.card,
};

const eduTitle: CSSProperties = {
  margin: '0',
  fontFamily: sans,
  fontSize: '16px',
  lineHeight: '24px',
  fontWeight: 700,
  color: color.text,
};

const eduMeta: CSSProperties = {
  margin: '0 0 12px',
  fontFamily: sans,
  fontSize: '14px',
  lineHeight: '22px',
  color: color.muted,
};

const footerItem: CSSProperties = {
  margin: '0 0 10px',
  fontFamily: sans,
  fontSize: '15px',
  lineHeight: '22px',
};

const inlineLink: CSSProperties = {
  color: color.rose,
  textDecoration: 'underline',
  fontFamily: sans,
};

const button: CSSProperties = {
  backgroundColor: color.button,
  color: color.rose,
  borderRadius: '6px',
  fontFamily: sans,
  fontSize: '14px',
  fontWeight: 600,
  lineHeight: '20px',
  textDecoration: 'none',
  padding: '10px 14px',
  margin: '0 8px 8px 0',
};

const logo: CSSProperties = {
  borderRadius: '6px',
};

export default BackurdiSiteEmail;
