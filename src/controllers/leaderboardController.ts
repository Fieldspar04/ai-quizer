import { Request, Response } from 'express';
import { query } from '@/config/database';
import { logger } from '@/utils/logger';

export const getLeaderboard = async (req: Request, res: Response) => {
    const { limit = 10, page = 1 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    try {
        const result = await query(`
            SELECT 
                l.user_id as "userId",
                u.username,
                u.first_name as "firstName",
                u.last_name as "lastName",
                l.total_quizzes as "totalQuizzes",
                l.total_score as "totalScore",
                l.average_percentage as "averagePercentage",
                l.rank_position as "rankPosition",
                l.last_quiz_date as "lastQuizDate"
            FROM leaderboard l
            JOIN users u ON l.user_id = u.id
            ORDER BY l.average_percentage DESC, l.total_score DESC
            LIMIT $1 OFFSET $2
        `, [limit, offset]);

        // Get total count for pagination
        const countResult = await query('SELECT COUNT(*) as total FROM leaderboard');
        const total = parseInt(countResult.rows[0].total);

        res.status(200).json({
            success: true,
            data: {
                leaderboard: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit))
                }
            }
        });
    } catch (error) {
        logger.error('Error getting leaderboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getLeaderboardBySubject = async (req: Request, res: Response) => {
    const { subjectId } = req.params;
    const { limit = 10, page = 1 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    try {
        // Verify subject exists
        const subjectResult = await query('SELECT id, name FROM subjects WHERE id = $1', [subjectId]);
        if (subjectResult.rows.length === 0) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        const result = await query(`
            SELECT 
                l.user_id as "userId",
                u.username,
                u.first_name as "firstName",
                u.last_name as "lastName",
                l.total_quizzes as "totalQuizzes",
                l.total_score as "totalScore",
                l.average_percentage as "averagePercentage",
                l.rank_position as "rankPosition",
                l.last_quiz_date as "lastQuizDate"
            FROM leaderboard l
            JOIN users u ON l.user_id = u.id
            WHERE l.subject_id = $1
            ORDER BY l.average_percentage DESC, l.total_score DESC
            LIMIT $2 OFFSET $3
        `, [subjectId, limit, offset]);

        // Get total count for pagination
        const countResult = await query('SELECT COUNT(*) as total FROM leaderboard WHERE subject_id = $1', [subjectId]);
        const total = parseInt(countResult.rows[0].total);

        res.status(200).json({
            success: true,
            data: {
                subject: subjectResult.rows[0],
                leaderboard: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit))
                }
            }
        });
    } catch (error) {
        logger.error('Error getting subject leaderboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getLeaderboardByGrade = async (req: Request, res: Response) => {
    const { gradeLevel } = req.params;
    const { limit = 10, page = 1 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    try {
        const grade = parseInt(gradeLevel);
        if (grade < 1 || grade > 12) {
            return res.status(400).json({ message: 'Invalid grade level. Must be between 1 and 12.' });
        }

        const result = await query(`
            SELECT 
                l.user_id as "userId",
                u.username,
                u.first_name as "firstName",
                u.last_name as "lastName",
                l.total_quizzes as "totalQuizzes",
                l.total_score as "totalScore",
                l.average_percentage as "averagePercentage",
                l.rank_position as "rankPosition",
                l.last_quiz_date as "lastQuizDate"
            FROM leaderboard l
            JOIN users u ON l.user_id = u.id
            WHERE l.grade_level = $1
            ORDER BY l.average_percentage DESC, l.total_score DESC
            LIMIT $2 OFFSET $3
        `, [grade, limit, offset]);

        // Get total count for pagination
        const countResult = await query('SELECT COUNT(*) as total FROM leaderboard WHERE grade_level = $1', [grade]);
        const total = parseInt(countResult.rows[0].total);

        res.status(200).json({
            success: true,
            data: {
                gradeLevel: grade,
                leaderboard: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit))
                }
            }
        });
    } catch (error) {
        logger.error('Error getting grade leaderboard:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUserRanking = async (req: Request, res: Response) => {
    const { userId } = req.params;
    const { subjectId, gradeLevel } = req.query;

    try {
        // Verify user exists
        const userResult = await query('SELECT id, username, first_name, last_name FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        let queryString = `
            SELECT 
                l.user_id as "userId",
                u.username,
                u.first_name as "firstName",
                u.last_name as "lastName",
                l.total_quizzes as "totalQuizzes",
                l.total_score as "totalScore",
                l.average_percentage as "averagePercentage",
                l.rank_position as "rankPosition",
                l.last_quiz_date as "lastQuizDate",
                s.name as "subjectName"
            FROM leaderboard l
            JOIN users u ON l.user_id = u.id
            LEFT JOIN subjects s ON l.subject_id = s.id
            WHERE l.user_id = $1
        `;
        const queryParams: any[] = [userId];

        if (subjectId) {
            queryParams.push(subjectId);
            queryString += ` AND l.subject_id = $${queryParams.length}`;
        }

        if (gradeLevel) {
            queryParams.push(gradeLevel);
            queryString += ` AND l.grade_level = $${queryParams.length}`;
        }

        const result = await query(queryString, queryParams);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'No ranking data found for this user' });
        }

        res.status(200).json({
            success: true,
            data: {
                user: userResult.rows[0],
                rankings: result.rows
            }
        });
    } catch (error) {
        logger.error('Error getting user ranking:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
