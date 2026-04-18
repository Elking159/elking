import {Link, useParams} from '@remix-run/react';
import {useState, useEffect} from 'react';
import {json} from '@shopify/remix-oxygen';
import learnStyles from '~/styles/learn.css?url';
import {languages, lessonMeta, vocabulary} from '~/lib/languageData';

export const meta = ({params}) => {
  const lang = languages.find((l) => l.id === params.language);
  const name = lang ? lang.name : 'Language';
  return [
    {title: `Learn ${name} | Elking`},
    {name: 'description', content: `Beginner ${name} lessons — greetings, numbers, colors, food and family.`},
  ];
};

export function links() {
  return [{rel: 'stylesheet', href: learnStyles}];
}

export function loader({params}) {
  const lang = languages.find((l) => l.id === params.language);
  if (!lang) throw json({message: 'Language not found'}, {status: 404});
  return json({lang});
}

export default function LanguageLessons() {
  const {language} = useParams();
  const lang = languages.find((l) => l.id === language);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const stored = {};
    lessonMeta.forEach((lesson) => {
      const raw = localStorage.getItem(`learn_${language}_${lesson.id}`);
      if (raw) stored[lesson.id] = JSON.parse(raw);
    });
    setProgress(stored);
  }, [language]);

  if (!lang) {
    return (
      <div className="learn-page learn-not-found">
        <h1>Language not found</h1>
        <Link to="/learn" className="btn-primary">Back to languages</Link>
      </div>
    );
  }

  const lessons = vocabulary[language] ? lessonMeta.filter((l) => vocabulary[language][l.id]) : [];

  return (
    <div className="learn-page">
      <Link to="/learn" className="learn-back">← All Languages</Link>

      <div className="lang-header">
        <span className="lang-header-flag">{lang.flag}</span>
        <div>
          <h1>{lang.name} — {lang.nativeName}</h1>
          <p>{lessons.length} lessons available &bull; {lang.difficulty} &bull; {lang.speakers} speakers</p>
        </div>
      </div>

      <h2 className="learn-section-title">Choose a Lesson</h2>
      <div className="lesson-grid">
        {lessons.map((lesson) => {
          const done = progress[lesson.id];
          return (
            <Link
              key={lesson.id}
              to={`/learn/${language}/${lesson.id}`}
              className="lesson-card"
            >
              {done && <span className="lesson-done-badge">✓ Done</span>}
              <div className="lesson-card-icon">{lesson.icon}</div>
              <h3>{lesson.name}</h3>
              <p>{lesson.description}</p>
              {done && (
                <p style={{marginTop: '0.5rem', fontSize: '0.78rem', color: '#2d6a4f', fontWeight: 600}}>
                  Score: {done.score}/{done.total}
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
