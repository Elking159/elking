import {Link, useParams} from '@remix-run/react';
import {useState, useEffect, useCallback} from 'react';
import {json} from '@shopify/remix-oxygen';
import learnStyles from '~/styles/learn.css?url';
import {languages, lessonMeta, vocabulary} from '~/lib/languageData';

export const meta = ({params}) => {
  const lang = languages.find((l) => l.id === params.language);
  const lesson = lessonMeta.find((l) => l.id === params.lesson);
  return [
    {title: `${lesson?.name ?? 'Lesson'} in ${lang?.name ?? 'Language'} | Elking`},
  ];
};

export function links() {
  return [{rel: 'stylesheet', href: learnStyles}];
}

export function loader({params}) {
  const lang = languages.find((l) => l.id === params.language);
  const lesson = lessonMeta.find((l) => l.id === params.lesson);
  const words = vocabulary[params.language]?.[params.lesson];
  if (!lang || !lesson || !words) {
    throw json({message: 'Lesson not found'}, {status: 404});
  }
  return json({lang, lesson, words});
}

function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function buildQuizQuestion(words, index) {
  const correct = words[index];
  const others = shuffleArray(words.filter((_, i) => i !== index)).slice(0, 3);
  const options = shuffleArray([correct, ...others]);
  return {correct, options};
}

/* ── Flip Card ── */
function VocabCard({item, index}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div
      className={`flip-card ${flipped ? 'flipped' : ''}`}
      onClick={() => setFlipped((f) => !f)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && setFlipped((f) => !f)}
      aria-label={`Vocabulary card ${index + 1}: ${item.word}`}
    >
      <div className="flip-card-inner">
        <div className="flip-card-front">
          <div className="flip-word">{item.word}</div>
          <div className="flip-hint">tap to reveal</div>
        </div>
        <div className="flip-card-back">
          <div className="flip-translation">{item.translation}</div>
          <div className="flip-pronunciation">{item.pronunciation}</div>
        </div>
      </div>
    </div>
  );
}

/* ── Quiz ── */
function QuizMode({words, language, lessonId, onComplete}) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = buildQuizQuestion(words, questionIndex);

  const handleSelect = useCallback(
    (option) => {
      if (selected !== null) return;
      setSelected(option.word);
      if (option.word === current.correct.word) setScore((s) => s + 1);
    },
    [selected, current.correct.word],
  );

  const handleNext = useCallback(() => {
    if (questionIndex + 1 >= words.length) {
      const finalScore = selected === current.correct.word ? score + 1 : score;
      const result = {score: finalScore, total: words.length};
      localStorage.setItem(`learn_${language}_${lessonId}`, JSON.stringify(result));
      onComplete(result);
      setDone(true);
    } else {
      setQuestionIndex((i) => i + 1);
      setSelected(null);
    }
  }, [questionIndex, words.length, selected, current.correct.word, score, language, lessonId, onComplete]);

  if (done) return null;

  const answered = selected !== null;
  const isCorrect = selected === current.correct.word;

  return (
    <div>
      <div className="progress-bar-wrapper">
        <div className="progress-bar-label">
          <span>Question {questionIndex + 1} of {words.length}</span>
          <span>Score: {score}</span>
        </div>
        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{width: `${((questionIndex) / words.length) * 100}%`}}
          />
        </div>
      </div>

      <div className="quiz-question-block">
        <div className="quiz-question-word">{current.correct.word}</div>
        <div className="quiz-question-sub">What does this mean in English?</div>

        <div className="quiz-options">
          {current.options.map((opt) => {
            let cls = 'quiz-option';
            if (answered) {
              if (opt.word === current.correct.word) cls += ' correct';
              else if (opt.word === selected) cls += ' wrong';
            }
            return (
              <button
                key={opt.word}
                className={cls}
                onClick={() => handleSelect(opt)}
                disabled={answered}
              >
                {opt.translation}
              </button>
            );
          })}
        </div>

        {answered && (
          <>
            <div className={`quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`}>
              {isCorrect ? '✓ Correct!' : `✗ The answer is "${current.correct.translation}"`}
            </div>
            <button className="quiz-next-btn" onClick={handleNext}>
              {questionIndex + 1 >= words.length ? 'See Results →' : 'Next →'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Results ── */
function ResultsView({score, total, language, lessonId, onRetry}) {
  const pct = Math.round((score / total) * 100);
  const message =
    pct === 100
      ? 'Perfect score! Amazing work!'
      : pct >= 70
      ? 'Great job! Keep practicing!'
      : 'Keep going — practice makes perfect!';

  return (
    <div className="results-block">
      <div className="results-score-circle">
        <span className="results-score-number">{score}/{total}</span>
        <span className="results-score-label">{pct}%</span>
      </div>
      <h2>{message}</h2>
      <p>You answered {score} out of {total} questions correctly.</p>
      <div className="results-actions">
        <button className="btn-primary" onClick={onRetry}>Try Again</button>
        <Link to={`/learn/${language}`} className="btn-secondary">More Lessons</Link>
      </div>
    </div>
  );
}

/* ── Main lesson page ── */
export default function LessonPage() {
  const {language, lesson: lessonId} = useParams();
  const lang = languages.find((l) => l.id === language);
  const lesson = lessonMeta.find((l) => l.id === lessonId);
  const words = vocabulary[language]?.[lessonId] ?? [];

  const [tab, setTab] = useState('learn');
  const [quizKey, setQuizKey] = useState(0);
  const [result, setResult] = useState(null);

  if (!lang || !lesson || words.length === 0) {
    return (
      <div className="learn-page learn-not-found">
        <h1>Lesson not found</h1>
        <Link to="/learn" className="btn-primary">Back to languages</Link>
      </div>
    );
  }

  const handleQuizComplete = (r) => {
    setResult(r);
    setTab('results');
  };

  const handleRetry = () => {
    setResult(null);
    setQuizKey((k) => k + 1);
    setTab('practice');
  };

  return (
    <div className="learn-page">
      <Link to={`/learn/${language}`} className="learn-back">
        ← {lang.flag} {lang.name} Lessons
      </Link>

      <div className="lesson-header">
        <div className="lesson-title-block">
          <h1>{lesson.icon} {lesson.name}</h1>
          <p>{words.length} words in {lang.name}</p>
        </div>
      </div>

      <div className="lesson-tabs">
        <button
          className={`lesson-tab ${tab === 'learn' ? 'active' : ''}`}
          onClick={() => setTab('learn')}
        >
          📖 Learn
        </button>
        <button
          className={`lesson-tab ${tab === 'practice' ? 'active' : ''}`}
          onClick={() => { setTab('practice'); setResult(null); setQuizKey((k) => k + 1); }}
        >
          ✏️ Practice
        </button>
        {result && (
          <button
            className={`lesson-tab ${tab === 'results' ? 'active' : ''}`}
            onClick={() => setTab('results')}
          >
            🏆 Results
          </button>
        )}
      </div>

      {tab === 'learn' && (
        <div>
          <p style={{color: '#666', marginBottom: '1.25rem', fontSize: '0.9rem'}}>
            Tap each card to reveal the English translation and pronunciation.
          </p>
          <div className="vocab-grid">
            {words.map((item, i) => (
              <VocabCard key={item.word} item={item} index={i} />
            ))}
          </div>
          <div style={{textAlign: 'center', marginTop: '2rem'}}>
            <button
              className="btn-primary"
              onClick={() => { setTab('practice'); setQuizKey((k) => k + 1); setResult(null); }}
            >
              Ready to Practice →
            </button>
          </div>
        </div>
      )}

      {tab === 'practice' && !result && (
        <QuizMode
          key={quizKey}
          words={words}
          language={language}
          lessonId={lessonId}
          onComplete={handleQuizComplete}
        />
      )}

      {tab === 'results' && result && (
        <ResultsView
          score={result.score}
          total={result.total}
          language={language}
          lessonId={lessonId}
          onRetry={handleRetry}
        />
      )}
    </div>
  );
}
