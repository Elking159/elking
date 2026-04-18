import {Link} from '@remix-run/react';
import learnStyles from '~/styles/learn.css?url';
import {languages, lessonMeta} from '~/lib/languageData';

export const meta = () => [
  {title: 'Language Learning | Elking'},
  {name: 'description', content: 'Learn a new language for free — vocabulary, phrases, and quizzes for beginners.'},
];

export function links() {
  return [{rel: 'stylesheet', href: learnStyles}];
}

export default function LearnIndex() {
  return (
    <div className="learn-page">
      <div className="learn-hero">
        <h1>Learn a New Language</h1>
        <p>Pick a language below and start with beginner-friendly vocabulary and quizzes.</p>
      </div>

      <h2 className="learn-section-title">Choose Your Language</h2>
      <div className="language-grid">
        {languages.map((lang) => (
          <Link
            key={lang.id}
            to={`/learn/${lang.id}`}
            className="language-card"
            style={{'--lang-color': lang.color}}
          >
            <span className="language-flag">{lang.flag}</span>
            <div className="language-info">
              <h2>{lang.name}</h2>
              <p className="language-native">{lang.nativeName}</p>
              <div className="language-badges">
                <span className="badge">{lang.difficulty}</span>
                <span className="badge badge-speakers">{lang.speakers} speakers</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="learn-section-title">What You Will Learn</h2>
      <div className="lesson-grid">
        {lessonMeta.map((lesson) => (
          <div key={lesson.id} className="lesson-card" style={{cursor: 'default'}}>
            <div className="lesson-card-icon">{lesson.icon}</div>
            <h3>{lesson.name}</h3>
            <p>{lesson.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
