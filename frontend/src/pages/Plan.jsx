import React, { useState } from 'react';
import { Link, useParams } from 'react-router';
import Feedback from '../components/Feedback';
import { useResource } from '../lib/useResource';

const sections = ['Technical questions', 'Behavioral questions', 'Preparation plan'];
function Questions({ items }) {
  return items.map((item, index) => (
    <details key={index}>
      <summary>{item.question}</summary>
      <h3>What the interviewer is looking for</h3>
      <p>{item.intention}</p>
      <h3>How to answer</h3>
      <p>{item.answer}</p>
    </details>
  ));
}

export default function Plan() {
  const { id } = useParams();
  const { data, error, loading, retry } = useResource('/reports/' + id);
  const [section, setSection] = useState(sections[0]);
  return (
    <main>
      <Link to="/">← All plans</Link>
      {loading && <p role="status">Loading your plan…</p>}
      <Feedback error={error} retry={retry} />
      {data && (
        <>
          <p className="eyebrow">Interview preparation</p>
          <h1>{data.title}</h1>
          <div className="grid">
            <section className="panel">
              <div className="tabs">
                {sections.map((label) => (
                  <button
                    key={label}
                    aria-pressed={section === label}
                    onClick={() => setSection(label)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {section === sections[0] && <Questions items={data.technicalQuestions} />}
              {section === sections[1] && <Questions items={data.behavioralQuestions} />}
              {section === sections[2] &&
                data.preparationPlan.map((day, i) => (
                  <section className="day" key={i}>
                    <small>Day {day.day}</small>
                    <h2>{day.focus}</h2>
                    <ul>
                      {day.tasks.map((task, j) => (
                        <li key={j}>{task}</li>
                      ))}
                    </ul>
                  </section>
                ))}
            </section>
            <aside className="panel">
              <p className="eyebrow">Estimated role match</p>
              <strong className="score">{data.matchScore}%</strong>
              <h2>Skill gaps</h2>
              {data.skillGaps.length ? (
                <ul>
                  {data.skillGaps.map((gap, i) => (
                    <li key={i}>
                      {gap.skill} <small>· {gap.severity} priority</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No gaps identified in this plan.</p>
              )}
              <a className="download" href={'/api/reports/' + id + '/resume.pdf'} download>
                Download tailored résumé ↓
              </a>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
