import React, { useEffect, useRef, useState } from 'react';
import { Avatar, Button, FlexCell, FlexRow, FlexSpacer, ProgressBar, RadioGroup, StatusIndicator, Tag, Text, TextInput } from '@epam/uui';
import * as I from './icons.js';
import { avatar, USER } from './data.js';
import { MOCK_TOPICS, SUGGESTED_TOPICS, EXTRA_TOPICS, matchTopics, buildExam, gradeExam } from './mockBank.js';

const LETTERS = ['A', 'B', 'C', 'D'];
// A short pause before the coach "replies", so the conversation reads like a chat rather than a form.
const THINK_MS = 700;
const NEXT_MS = 450;

const AiRow = ({ children }) => (
    <div className="msg-row">
        <Avatar img={avatar('Trainees AI')} size="36" alt="AI" />
        <div className="bubble mock">{children}</div>
    </div>
);
const UserRow = ({ children }) => (
    <div className="msg-row me">
        <div className="bubble me"><Text size="none" fontSize="14">{children}</Text></div>
        <Avatar img={avatar(USER.name)} size="36" alt="me" />
    </div>
);
const Thinking = () => (
    <AiRow>
        <span className="typing" role="status" aria-label="The exam coach is typing"><i /><i /><i /></span>
    </AiRow>
);

const joinNames = (names) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** One question, in the middle of the exam (pick an answer) or after submitting (right / wrong marked). */
function Question({ q, i, total, answer, onPick, graded }) {
    const labelId = `mock-q-${i}`;
    return (
        <div role="group" aria-labelledby={labelId} className="mock-q">
            <FlexRow columnGap="8" cx="mock-q-head">
                <Tag caption={q.topic} size="24" />
                <Text size="none" fontSize="12" color="secondary">Question {i + 1} of {total}</Text>
            </FlexRow>
            <Text size="none" fontSize="14" fontWeight="600" cx="mock-q-text" rawProps={{ id: labelId }}>{q.text}</Text>
            {!graded ? (
                <RadioGroup
                    name={`mock-answer-${i}`}
                    direction="vertical"
                    items={q.options.map((o, k) => ({ id: k, name: `${LETTERS[k]}. ${o}` }))}
                    value={answer}
                    onValueChange={onPick}
                />
            ) : (
                <>
                    <ul className="mock-options">
                        {q.options.map((o, k) => {
                            const isAnswer = k === q.answer;
                            const isChosen = k === answer;
                            return (
                                <li key={k} className={`mock-option ${isAnswer ? 'correct' : isChosen ? 'wrong' : ''}`}>
                                    <span className="mock-mark" aria-hidden="true">{isAnswer ? <I.CheckIcon /> : isChosen ? <I.CloseIcon /> : null}</span>
                                    <span className="mock-option-text">{LETTERS[k]}. {o}</span>
                                    {isChosen && <span className="mock-note">Your answer{isAnswer ? ' (correct)' : ' (incorrect)'}</span>}
                                    {isAnswer && !isChosen && <span className="mock-note">Correct answer</span>}
                                </li>
                            );
                        })}
                    </ul>
                    <Text size="none" fontSize="12" color="secondary" cx="mock-why">{q.why}</Text>
                </>
            )}
        </div>
    );
}

/** The results message: score, totals, percentage, a per-topic breakdown and what to review. */
function Results({ exam, answers, result, onRetake, onNew }) {
    const mistakes = exam.questions.map((q, i) => ({ q, i })).filter(({ i }) => !result.flags[i]);
    const weak = result.byTopic.filter((t) => t.percent < 60).map((t) => t.topic);
    const summary = result.percent === 100
        ? 'A perfect score. Every answer was correct.'
        : `You got ${result.correct} of ${result.total} right.${weak.length ? ` Spend more time on ${joinNames(weak)}.` : ' You have a solid grasp of these topics.'}`;
    return (
        <div className="mock-result" aria-label="Exam results" role="region">
            <FlexRow columnGap="12" cx="mock-result-head">
                <Text size="none" fontSize="16" fontWeight="600">Exam results</Text>
                <FlexSpacer />
                <StatusIndicator size="18" fill="outline" color={result.verdict.color} caption={result.verdict.label} />
            </FlexRow>
            <div className="mock-score">
                <Text size="none" fontSize="28" fontWeight="700">{result.correct} / {result.total}</Text>
                <Text size="none" fontSize="14" color="secondary">{result.percent}%</Text>
            </div>
            <ProgressBar cx="progress-track" progress={result.percent} hideLabel rawProps={{ 'aria-hidden': true }} />
            <dl className="mock-stats">
                <div><dt>Score</dt><dd>{result.correct} / {result.total}</dd></div>
                <div><dt>Correct</dt><dd>{result.correct}</dd></div>
                <div><dt>Incorrect</dt><dd>{result.incorrect}</dd></div>
                <div><dt>Percentage</dt><dd>{result.percent}%</dd></div>
            </dl>
            <Text size="none" fontSize="14" cx="mock-summary">{summary}</Text>

            <Text size="none" fontSize="12" fontWeight="600" color="secondary" cx="mock-section">By topic</Text>
            <ul className="mock-topics-result">
                {result.byTopic.map((t) => (
                    <li key={t.topic}>
                        <span>{t.topic}</span>
                        <span className="mock-topic-score">{t.correct} / {t.total} ({t.percent}%)</span>
                    </li>
                ))}
            </ul>

            <Text size="none" fontSize="12" fontWeight="600" color="secondary" cx="mock-section">Review</Text>
            {mistakes.length === 0 ? (
                <Text size="none" fontSize="14">Nothing to review. Great work.</Text>
            ) : (
                <ul className="mock-review">
                    {mistakes.map(({ q, i }) => (
                        <li key={q.id}>
                            <Text size="none" fontSize="14" fontWeight="600">Q{i + 1}. {q.text}</Text>
                            <Text size="none" fontSize="12" color="secondary">
                                You chose {LETTERS[answers[i]]}. {q.options[answers[i]]}. Correct: {LETTERS[q.answer]}. {q.options[q.answer]}
                            </Text>
                        </li>
                    ))}
                </ul>
            )}
            <FlexRow columnGap="12" cx="mock-actions">
                <Button caption="Retake exam" color="primary" size="30" onClick={onRetake} />
                <Button caption="New topics" fill="outline" color="secondary" size="30" onClick={onNew} />
            </FlexRow>
        </div>
    );
}

/**
 * The Mock Exam, as a conversation inside AI Chat. The coach asks for topics (chips or typed), builds a
 * multiple-choice exam from its question bank, asks one question at a time, offers Submit Exam when every
 * question is answered, then shows the score. Answers can be changed until the exam is submitted.
 */
export function MockExamChat({ onExit }) {
    const [pre, setPre] = useState([]);              // messages before the exam exists (typed topics, notices)
    const [picked, setPicked] = useState([]);        // topic chips selected
    const [extras, setExtras] = useState([]);        // topics added by name that are not among the suggestions
    const [addValue, setAddValue] = useState('');    // the "Add your own topic" field
    const [addNote, setAddNote] = useState('');      // what the last Add did, announced politely
    const [text, setText] = useState('');
    const [exam, setExam] = useState(null);
    const [answers, setAnswers] = useState([]);
    const [revealed, setRevealed] = useState(0);     // how many questions the coach has asked so far
    const [thinking, setThinking] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);
    const timers = useRef([]);
    const box = useRef(null);

    const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)); };
    useEffect(() => () => timers.current.forEach(clearTimeout), []);
    // Keep the newest message in view, like a chat does.
    useEffect(() => {
        if (box.current) box.current.scrollTop = box.current.scrollHeight;
    }, [pre.length, exam, revealed, thinking, submitted, result, answers]);

    const reset = () => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
        setPre([]); setPicked([]); setExtras([]); setAddValue(''); setAddNote(''); setText(''); setExam(null); setAnswers([]);
        setRevealed(0); setThinking(false); setSubmitted(false); setResult(null);
    };

    const startExam = (ids, label, note) => {
        setPre((p) => [...p, { me: true, text: label }, ...(note ? [{ me: false, text: note }] : [])]);
        setThinking(true);
        later(() => {
            const e = buildExam(ids);
            setExam(e);
            setAnswers(Array(e.questions.length).fill(null));
            setRevealed(1);
            setThinking(false);
        }, THINK_MS);
    };

    const retake = () => {
        const ids = exam.topicIds;
        const label = exam.topics.join(', ');
        reset();
        later(() => startExam(ids, label), 0);
    };

    const toggleTopic = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    /** "Add your own topic": names (comma separated) are matched against the question bank and selected. */
    const addTopics = () => {
        const v = addValue.trim();
        if (!v || thinking) return;
        const { ids, unknown } = matchTopics(v);
        const named = ids.map((id) => MOCK_TOPICS.find((t) => t.id === id).name);
        if (ids.length) {
            setPicked((p) => [...new Set([...p, ...ids])]);
            setExtras((x) => [...new Set([...x, ...ids.filter((id) => MOCK_TOPICS.find((t) => t.id === id).extra)])]);
        }
        const more = EXTRA_TOPICS.filter((t) => !picked.includes(t.id) && !ids.includes(t.id)).map((t) => t.name);
        const missing = unknown.length
            ? `I don't have questions for ${joinNames(unknown)} yet.${more.length ? ` I can also cover ${joinNames(more)}.` : ''}`
            : '';
        setAddNote([ids.length ? `Added ${joinNames(named)}.` : '', missing].filter(Boolean).join(' '));
        if (ids.length) setAddValue('');
    };

    const startPicked = () => {
        const order = MOCK_TOPICS.filter((t) => picked.includes(t.id));
        startExam(order.map((t) => t.id), order.map((t) => t.name).join(', '));
    };

    const typing = !exam && !thinking;        // the composer takes topics only before the exam starts
    const sendTopics = () => {
        const v = text.trim();
        if (!v || !typing) return;
        setText('');
        const { ids, unknown } = matchTopics(v);
        if (!ids.length) {
            setPre((p) => [...p, { me: true, text: v }, { me: false, text: `I don't have questions for ${joinNames(unknown.length ? unknown : [v])} yet. Pick from the topics below, or type one of them.` }]);
            return;
        }
        startExam(ids, v, unknown.length ? `I don't have questions for ${joinNames(unknown)} yet, so I'll leave ${unknown.length > 1 ? 'those' : 'it'} out.` : null);
    };

    const pick = (i, option) => {
        if (submitted) return;
        setAnswers((a) => a.map((x, k) => (k === i ? option : x)));
        if (i === revealed - 1 && i + 1 < exam.questions.length) {
            setThinking(true);
            later(() => { setRevealed((r) => Math.max(r, i + 2)); setThinking(false); }, NEXT_MS);
        }
    };

    const total = exam ? exam.questions.length : 0;
    const allAnswered = exam && answers.every((a) => a !== null) && revealed === total;
    const submit = () => {
        setSubmitted(true);
        setThinking(true);
        later(() => { setResult(gradeExam(exam, answers)); setThinking(false); }, THINK_MS);
    };

    const placeholder = exam
        ? (result ? 'Use Retake exam or New topics to try again' : 'Choose an answer above to continue')
        : 'Type the topics you want to practise, e.g. Java Collections, SQL';

    return (
        <div className="chat-wrap">
            <div className="chat-main">
                <FlexRow columnGap="12">
                    <Button icon={I.BackIcon} caption="Back" fill="none" color="secondary" onClick={onExit} />
                    <FlexSpacer />
                    {(exam || pre.length > 0) && <Button caption="Restart" fill="outline" color="secondary" onClick={reset} />}
                </FlexRow>

                <div className="messages" ref={box} role="log" aria-label="Mock exam conversation">
                    <AiRow>
                        <Text size="none" fontSize="14" fontWeight="600">Mock Exam</Text>
                        <Text size="none" fontSize="14">
                            Hi {USER.name.split(' ')[0]}! I'll set up a multiple-choice exam for you, with four options per question.
                            Which topics would you like to practise?
                        </Text>
                    </AiRow>

                    {pre.map((m, i) => (m.me
                        ? <UserRow key={i}>{m.text}</UserRow>
                        : <AiRow key={i}><Text size="none" fontSize="14">{m.text}</Text></AiRow>))}

                    {!exam && (
                        <AiRow>
                            <Text size="none" fontSize="14">Pick from the suggested topics, add your own, or type them in the message box.</Text>
                            <Text size="none" fontSize="12" fontWeight="600" color="secondary" cx="mock-section">Suggested topics</Text>
                            <div className="mock-topics" role="group" aria-label="Exam topics">
                                {[...SUGGESTED_TOPICS, ...MOCK_TOPICS.filter((t) => extras.includes(t.id))].map((t) => {
                                    const on = picked.includes(t.id);
                                    return (
                                        <Button
                                            key={t.id}
                                            caption={t.name}
                                            size="30"
                                            color={on ? 'primary' : 'secondary'}
                                            fill={on ? 'solid' : 'outline'}
                                            onClick={() => toggleTopic(t.id)}
                                            isDisabled={thinking}
                                            rawProps={{ 'aria-pressed': on }}
                                        />
                                    );
                                })}
                            </div>
                            <div className="mock-add">
                                <label htmlFor="mock-add-topic" className="mock-add-label">Add your own topic</label>
                                <FlexRow columnGap="8">
                                    <FlexCell grow={1}>
                                        <TextInput
                                            id="mock-add-topic"
                                            value={addValue}
                                            onValueChange={(v) => { setAddValue(v); setAddNote(''); }}
                                            onKeyDown={(e) => e.key === 'Enter' && addTopics()}
                                            placeholder="e.g. JavaScript, Docker"
                                            size="30"
                                            isDisabled={thinking}
                                        />
                                    </FlexCell>
                                    <Button caption="Add" fill="outline" color="secondary" size="30" isDisabled={!addValue.trim() || thinking} onClick={addTopics} />
                                </FlexRow>
                                <div role="status" className="mock-add-note">
                                    {addNote && <Text size="none" fontSize="12" color="secondary">{addNote}</Text>}
                                </div>
                            </div>
                            <FlexRow cx="mock-actions">
                                <Button
                                    caption={picked.length ? `Start exam (${picked.length} topic${picked.length > 1 ? 's' : ''})` : 'Start exam'}
                                    color="primary"
                                    size="30"
                                    isDisabled={!picked.length || thinking}
                                    onClick={startPicked}
                                />
                            </FlexRow>
                        </AiRow>
                    )}

                    {exam && (
                        <AiRow>
                            <Text size="none" fontSize="14">
                                I've prepared a {total}-question mock exam on {joinNames(exam.topics)}. Choose one answer for each question and I'll
                                bring up the next. You can change an answer until you submit.
                            </Text>
                        </AiRow>
                    )}

                    {exam && exam.questions.slice(0, revealed).map((q, i) => (
                        <React.Fragment key={q.id}>
                            <AiRow>
                                <Question q={q} i={i} total={total} answer={answers[i]} onPick={(o) => pick(i, o)} graded={!!result} />
                            </AiRow>
                            {answers[i] !== null && <UserRow>{LETTERS[answers[i]]}. {q.options[answers[i]]}</UserRow>}
                        </React.Fragment>
                    ))}

                    {allAnswered && !submitted && (
                        <AiRow>
                            <Text size="none" fontSize="14">You've answered all {total} questions. Ready to submit?</Text>
                            <FlexRow cx="mock-actions">
                                <Button caption="Submit Exam" color="primary" size="36" onClick={submit} />
                            </FlexRow>
                        </AiRow>
                    )}

                    {submitted && <UserRow>Submit Exam</UserRow>}
                    {thinking && <Thinking />}
                    {result && (
                        <AiRow>
                            <Results exam={exam} answers={answers} result={result} onRetake={retake} onNew={reset} />
                        </AiRow>
                    )}
                </div>

                <FlexRow columnGap="12">
                    <FlexCell grow={1}>
                        <label className="sr-only" htmlFor="mock-message">Topics for the mock exam</label>
                        <TextInput
                            id="mock-message"
                            value={text}
                            onValueChange={setText}
                            onKeyDown={(e) => e.key === 'Enter' && sendTopics()}
                            placeholder={placeholder}
                            size="42"
                            isDisabled={!typing}
                        />
                    </FlexCell>
                    <Button icon={I.SendIcon} caption="Send" color="primary" size="42" isDisabled={!typing} onClick={sendTopics} />
                </FlexRow>
            </div>
        </div>
    );
}
