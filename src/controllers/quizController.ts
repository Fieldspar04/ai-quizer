
import { Request, Response } from 'express';
import { getGenerativeModel } from '@/utils/gemini';
import { query } from '@/config/database';
import { logger } from '@/utils/logger';

const extractJson = (text: string): any => {
    try {
        // Try to find JSON in code blocks first
        const codeBlockMatch = text.match(/```json\n([\s\S]*?)\n```/);
        if (codeBlockMatch) {
            return JSON.parse(codeBlockMatch[1]);
        }

        // Try to find JSON without code blocks
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        // If no JSON found, try to parse the entire text
        return JSON.parse(text);
    } catch (error) {
        logger.error('Failed to parse AI response:', error);
        throw new Error('Invalid AI response format');
    }
};

export const generateQuiz = async (req: Request, res: Response) => {
    const { grade, Subject, TotalQuestions, MaxScore, Difficulty } = req.body;
    const userId = (req as any).user.userId;

    if (!grade || !Subject || !TotalQuestions || !MaxScore || !Difficulty) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
        const subjectResult = await query('SELECT id FROM subjects WHERE name = $1', [Subject]);
        if (subjectResult.rows.length === 0) {
            return res.status(400).json({ message: `Subject ${Subject} not found` });
        }
        const subjectId = subjectResult.rows[0].id;

        const model = getGenerativeModel();
        const prompt = `Generate a quiz with ${TotalQuestions} questions for a grade ${grade} student in ${Subject} with a difficulty of ${Difficulty}. The maximum score is ${MaxScore}. Each question should have 4 options and one correct answer. Return the response in JSON format with this exact structure:
        {
            "questions": [
                {
                    "id": "q1",
                    "question": "What is 12 × 8?",
                    "options": ["80", "92", "96", "108"],
                    "answer": "96",
                    "difficulty": "MEDIUM"
                }
            ]
        }`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        logger.info('AI Response:', text);

        const quizData = extractJson(text);
        logger.info('Parsed Quiz Data:', quizData);

        if (!quizData.questions || !Array.isArray(quizData.questions)) {
            throw new Error('Invalid quiz data structure from AI');
        }

        const title = `${Subject} Quiz for Grade ${grade}`;

        const quizResult = await query(
            'INSERT INTO quizzes (created_by, subject_id, grade_level, total_questions, total_marks, difficulty_level, title) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
            [userId, subjectId, grade, TotalQuestions, MaxScore, Difficulty, title]
        );
        const quizId = quizResult.rows[0].id;

        const questions = quizData.questions.map(async (q: any, index: number) => {
            const questionResult = await query(
                'INSERT INTO questions (quiz_id, question_text, difficulty_level) VALUES ($1, $2, $3) RETURNING id',
                [quizId, q.question, q.difficulty]
            );
            const questionId = questionResult.rows[0].id;

            await Promise.all(q.options.map((option: string, optionIndex: number) => {
                return query('INSERT INTO answer_options (question_id, option_text, is_correct, order_index) VALUES ($1, $2, $3, $4)',
                    [questionId, option, option === q.answer, optionIndex]);
            }));

            return {
                id: questionId,
                question: q.question,
                options: q.options,
                difficulty: q.difficulty
            };
        });

        const resolvedQuestions = await Promise.all(questions);

        res.status(201).json({
            quizId,
            gradeLevel: grade,
            subject: Subject,
            questions: resolvedQuestions
        });
    } catch (error) {
        logger.error('Error generating quiz:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const submitQuiz = async (req: Request, res: Response) => {
    const { quizId } = req.params;
    const { answers } = req.body;
    console.log(req.user);
    const userId = (req as any).user.userId;

    if (!answers || !Array.isArray(answers)) {
        return res.status(400).json({ message: 'Invalid answers format' });
    }

    try {
        const quizResult = await query('SELECT * FROM quizzes WHERE id = $1', [quizId]);
        if (quizResult.rows.length === 0) {
            return res.status(404).json({ message: 'Quiz not found' });
        }
        const quiz = quizResult.rows[0];

        let score = 0;
        const incorrectAnswers: any[] = [];

        for (const answer of answers) {
            const { questionId, answer: userAnswer } = answer;
            const questionResult = await query('SELECT * FROM questions WHERE id = $1', [questionId]);
            const question = questionResult.rows[0];

            const optionsResult = await query('SELECT * FROM answer_options WHERE question_id = $1', [questionId]);
            const correctAnswer = optionsResult.rows.find((o: any) => o.is_correct).option_text;

            if (userAnswer === correctAnswer) {
                score++;
            } else {
                incorrectAnswers.push({ question: question.question_text, userAnswer, correctAnswer });
            }
        }

        const percentage = (score / quiz.total_questions) * 100;

        const model = getGenerativeModel();
        const prompt = `A student has completed a quiz. They got ${score} out of ${quiz.total_questions}. Here are the questions they got wrong, their answer and the correct answer: ${JSON.stringify(incorrectAnswers)}. Please provide 2 concise improvement tips for the student.`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        const improvementTips = text.split('\n').filter(tip => tip.length > 0);

        await query(
            'INSERT INTO quiz_submissions (quiz_id, user_id, total_score, percentage, status, completed_at, improvement_suggestions) VALUES ($1, $2, $3, $4, $5, NOW(), $6)',
            [quizId, userId, score, percentage, 'completed', improvementTips]
        );

        res.status(200).json({ quizId, score, total: quiz.total_questions, improvementTips });
    } catch (error) {
        logger.error('Error submitting quiz:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getQuizHistory = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { grade, subject, marks, completedDate, from, to } = req.query;

    try {
        let queryString = 'SELECT q.id as "quizId", q.grade_level as "gradeLevel", sub.name as subject, s.total_score as score, q.total_questions as total, s.completed_at as "completedDate" FROM quizzes q JOIN quiz_submissions s ON q.id = s.quiz_id JOIN subjects sub ON q.subject_id = sub.id WHERE s.user_id = $1';
        const queryParams: any[] = [userId];
        let paramIndex = 1;

        if (grade) {
            paramIndex++;
            queryParams.push(grade);
            queryString += ` AND q.grade_level = $${paramIndex}`;
        }
        if (subject) {
            paramIndex++;
            queryParams.push(subject);
            queryString += ` AND sub.name = $${paramIndex}`;
        }
        if (marks) {
            paramIndex++;
            queryParams.push(marks);
            queryString += ` AND s.total_score = $${paramIndex}`;
        }
        if (completedDate) {
            paramIndex++;
            queryParams.push(completedDate);
            queryString += ` AND DATE(s.completed_at) = $${paramIndex}`;
        }
        if (from) {
            paramIndex++;
            queryParams.push(from);
            queryString += ` AND s.completed_at >= $${paramIndex}`;
        }
        if (to) {
            paramIndex++;
            queryParams.push(to);
            queryString += ` AND s.completed_at <= $${paramIndex}`;
        }

        queryString += ' ORDER BY s.completed_at DESC';

        const result = await query(queryString, queryParams);
        res.status(200).json(result.rows);
    } catch (error) {
        logger.error('Error getting quiz history:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getHint = async (req: Request, res: Response) => {
    const { questionId } = req.params;

    try {
        const questionResult = await query('SELECT * FROM questions WHERE id = $1', [questionId]);
        if (questionResult.rows.length === 0) {
            return res.status(404).json({ message: 'Question not found' });
        }
        const question = questionResult.rows[0];

        const model = getGenerativeModel();
        const prompt = `Generate a helpful, non-revealing hint for the following question: ${question.question_text}`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const hint = response.text();

        res.status(200).json({ questionId, hint });
    } catch (error) {
        logger.error('Error getting hint:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getQuizById = async (req: Request, res: Response) => {
    const { quizId } = req.params;

    try {
        // Get quiz details
        const quizResult = await query(`
            SELECT 
                q.id,
                q.title,
                q.description,
                q.grade_level as "gradeLevel",
                q.difficulty_level as "difficultyLevel",
                q.time_limit_minutes as "timeLimitMinutes",
                q.total_questions as "totalQuestions",
                q.total_marks as "totalMarks",
                q.created_at as "createdAt",
                s.name as "subject"
            FROM quizzes q
            JOIN subjects s ON q.subject_id = s.id
            WHERE q.id = $1
        `, [quizId]);

        if (quizResult.rows.length === 0) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        const quiz = quizResult.rows[0];

        // Get questions with options
        const questionsResult = await query(`
            SELECT 
                q.id,
                q.question_text as "questionText",
                q.difficulty_level as "difficultyLevel",
                q.marks,
                q.explanation,
                q.tags
            FROM questions q
            WHERE q.quiz_id = $1
            ORDER BY q.created_at
        `, [quizId]);

        const questions = await Promise.all(questionsResult.rows.map(async (question: any) => {
            const optionsResult = await query(`
                SELECT 
                    id,
                    option_text as "optionText",
                    order_index as "orderIndex"
                FROM answer_options
                WHERE question_id = $1
                ORDER BY order_index
            `, [question.id]);

            return {
                ...question,
                options: optionsResult.rows
            };
        }));

        res.status(200).json({
            success: true,
            data: {
                quiz: {
                    ...quiz,
                    questions
                }
            }
        });
    } catch (error) {
        logger.error('Error getting quiz by ID:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getSubjects = async (req: Request, res: Response) => {
    try {
        const result = await query(`
            SELECT 
                id,
                name,
                description,
                icon,
                is_active as "isActive",
                created_at as "createdAt"
            FROM subjects
            WHERE is_active = true
            ORDER BY name
        `);

        res.status(200).json({
            success: true,
            data: {
                subjects: result.rows
            }
        });
    } catch (error) {
        logger.error('Error getting subjects:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
