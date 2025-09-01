import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
    const [questions, setQuestions] = useState([]);
    const [selectedQuestion, setSelectedQuestion] = useState(null);
    const [questionForm, setQuestionForm] = useState({
        title: '',
        body: ''
    });
    const [answerForm, setAnswerForm] = useState({
        body: ''
    });
    const [editingQuestionId, setEditingQuestionId] = useState(null);
    const [editingAnswerId, setEditingAnswerId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Fetch all questions
    const fetchQuestions = async () => {
        setLoading(true);
        try {
            const response = await axios.get('http://localhost:8080/api/questions');
            setQuestions(response.data);
            setError('');
        } catch (err) {
            setError('Failed to fetch questions');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch a single question with answers
    const fetchQuestion = async (id) => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:8080/api/questions/${id}`);
            setSelectedQuestion(response.data);
            setError('');
        } catch (err) {
            setError('Failed to fetch question');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    // Handle question form input changes
    const handleQuestionChange = (e) => {
        setQuestionForm({
            ...questionForm,
            [e.target.name]: e.target.value
        });
    };

    // Handle answer form input changes
    const handleAnswerChange = (e) => {
        setAnswerForm({
            ...answerForm,
            [e.target.name]: e.target.value
        });
    };

    // Handle question submission
    const handleQuestionSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (editingQuestionId) {
                // Update existing question
                await axios.put(`http://localhost:8080/api/questions/${editingQuestionId}`, questionForm);
            } else {
                // Create new question
                await axios.post('http://localhost:8080/api/questions', questionForm);
            }
            fetchQuestions();
            setQuestionForm({ title: '', body: '' });
            setEditingQuestionId(null);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Error saving question');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Handle answer submission
    const handleAnswerSubmit = async (e) => {
        e.preventDefault();
        if (!selectedQuestion) return;
        setLoading(true);

        try {
            if (editingAnswerId) {
                // Update existing answer
                await axios.put(`http://localhost:8080/api/answers/${editingAnswerId}`, answerForm);
            } else {
                // Create new answer
                await axios.post(`http://localhost:8080/api/questions/${selectedQuestion.question.question_id}/answers`, answerForm);
            }
            fetchQuestion(selectedQuestion.question.question_id);
            setAnswerForm({ body: '' });
            setEditingAnswerId(null);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Error saving answer');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Edit question
    const handleEditQuestion = (question) => {
        setQuestionForm({
            title: question.title,
            body: question.body
        });
        setEditingQuestionId(question.question_id);
    };

    // Edit answer
    const handleEditAnswer = (answer) => {
        setAnswerForm({
            body: answer.body
        });
        setEditingAnswerId(answer.answer_id);
    };

    // Delete question
    const handleDeleteQuestion = async (id) => {
        if (!window.confirm('Are you sure you want to delete this question?'))
            return;

        setLoading(true);
        try {
            await axios.delete(`http://localhost:8080/api/questions/${id}`);
            fetchQuestions();
            if (selectedQuestion && selectedQuestion.question.question_id === id) {
                setSelectedQuestion(null);
            }
            setError('');
        } catch (err) {
            setError('Failed to delete question');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Delete answer
    const handleDeleteAnswer = async (id) => {
        if (!window.confirm('Are you sure you want to delete this answer?'))
            return;

        setLoading(true);
        try {
            await axios.delete(`http://localhost:8080/api/answers/${id}`);
            if (selectedQuestion) {
                fetchQuestion(selectedQuestion.question.question_id);
            }
            setError('');
        } catch (err) {
            setError('Failed to delete answer');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            <h1>Q&A Platform</h1>

            {error && <div style={{ color: 'red', margin: '10px 0' }}>{error}</div>}

            <div style={{ display: 'flex', gap: '20px' }}>
                {/* Questions List */}
                <div style={{ flex: 1 }}>
                    <h2>Questions</h2>

                    {/* Question Form */}
                    <form onSubmit={handleQuestionSubmit} style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ddd', borderRadius: '5px' }}>
                        <h3>{editingQuestionId ? 'Edit Question' : 'Ask a Question'}</h3>

                        <div style={{ marginBottom: '10px' }}>
                            <label>Title:</label>
                            <input
                                type="text"
                                name="title"
                                value={questionForm.title}
                                onChange={handleQuestionChange}
                                required
                                style={{ width: '100%', padding: '8px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '10px' }}>
                            <label>Details:</label>
                            <textarea
                                name="body"
                                value={questionForm.body}
                                onChange={handleQuestionChange}
                                required
                                style={{ width: '100%', padding: '8px', minHeight: '100px' }}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{ padding: '8px 15px', marginRight: '10px', backgroundColor: 'green', color: 'white' }}
                        >
                            {loading ? 'Processing...' : (editingQuestionId ? 'Update Question' : 'Post Question')}
                        </button>

                        {editingQuestionId && (
                            <button
                                type="button"
                                onClick={() => {
                                    setQuestionForm({ title: '', body: '' });
                                    setEditingQuestionId(null);
                                }}
                                style={{ padding: '8px 15px' }}
                            >
                                Cancel
                            </button>
                        )}
                    </form>

                    {/* Questions List */}
                    {loading && questions.length === 0 ? (
                        <p>Loading questions...</p>
                    ) : questions.length === 0 ? (
                        <p>No questions found</p>
                    ) : (
                        <div style={{ border: '1px solid #ddd', borderRadius: '5px' }}>
                            {questions.map((question) => (
                                <div
                                    key={question.question_id}
                                    style={{
                                        padding: '15px',
                                        borderBottom: '1px solid #eee',
                                        backgroundColor: selectedQuestion?.question.question_id === question.question_id ? '#f0f8ff' : 'white',
                                        cursor: 'pointer'
                                    }}
                                    onClick={() => fetchQuestion(question.question_id)}
                                >
                                    <h3 style={{ marginTop: 0 }}>{question.title}</h3>
                                    <p>{question.body.length > 100 ? `${question.body.substring(0, 100)}...` : question.body}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#666' }}>
                                        <span>{question.answer_count || 0} answers</span>
                                        <span>{new Date(question.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <div style={{ marginTop: '10px' }}>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleEditQuestion(question);
                                            }}
                                            style={{ marginRight: '5px', padding: '5px 10px', backgroundColor: '#ffc107' }}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteQuestion(question.question_id);
                                            }}
                                            style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Selected Question and Answers */}
                <div style={{ flex: 1 }}>
                    {selectedQuestion ? (
                        <div>
                            <h2>{selectedQuestion.question.title}</h2>
                            <div style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '5px', marginBottom: '20px' }}>
                                <p style={{ whiteSpace: 'pre-wrap' }}>{selectedQuestion.question.body}</p>
                                <div style={{ textAlign: 'right', color: '#666' }}>
                                    <small>Posted on {new Date(selectedQuestion.question.created_at).toLocaleString()}</small>
                                </div>
                            </div>

                            <h3>Answers ({selectedQuestion.answers.length})</h3>

                            {/* Answer Form */}
                            <form onSubmit={handleAnswerSubmit} style={{ marginBottom: '20px', padding: '20px', border: '1px solid #ddd', borderRadius: '5px' }}>
                                <h4>{editingAnswerId ? 'Edit Answer' : 'Post an Answer'}</h4>

                                <div style={{ marginBottom: '10px' }}>
                                    <textarea
                                        name="body"
                                        value={answerForm.body}
                                        onChange={handleAnswerChange}
                                        required
                                        style={{ width: '100%', padding: '8px', minHeight: '100px' }}
                                        placeholder="Write your answer here..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    style={{ padding: '8px 15px', marginRight: '10px', backgroundColor: '#28a745', color: 'white' }}
                                >
                                    {loading ? 'Processing...' : (editingAnswerId ? 'Update Answer' : 'Post Answer')}
                                </button>

                                {editingAnswerId && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setAnswerForm({ body: '' });
                                            setEditingAnswerId(null);
                                        }}
                                        style={{ padding: '8px 15px' }}
                                    >
                                        Cancel
                                    </button>
                                )}
                            </form>

                            {/* Answers List */}
                            {selectedQuestion.answers.length === 0 ? (
                                <p>No answers yet. Be the first to answer!</p>
                            ) : (
                                <div>
                                    {selectedQuestion.answers.map((answer) => (
                                        <div
                                            key={answer.answer_id}
                                            style={{
                                                padding: '15px',
                                                border: '1px solid #ddd',
                                                borderRadius: '5px',
                                                marginBottom: '15px',
                                                backgroundColor: editingAnswerId === answer.answer_id ? '#fff9e6' : 'white'
                                            }}
                                        >
                                            <p style={{ whiteSpace: 'pre-wrap' }}>{answer.body}</p>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                                                <small style={{ color: '#666' }}>
                                                    Posted on {new Date(answer.created_at).toLocaleString()}
                                                </small>
                                                <div>
                                                    <button
                                                        onClick={() => handleEditAnswer(answer)}
                                                        style={{ marginRight: '5px', padding: '5px 10px', backgroundColor: '#ffc107' }}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAnswer(answer.answer_id)}
                                                        style={{ padding: '5px 10px', backgroundColor: '#dc3545', color: 'white' }}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ) : (
                        <div style={{ padding: '20px', border: '1px dashed #ddd', borderRadius: '5px', textAlign: 'center' }}>
                            <p>Select a question from the list to view details and answers</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;


