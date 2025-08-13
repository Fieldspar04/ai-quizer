import { Request, Response } from 'express';
import { query } from '@/config/database';
import { logger } from '@/utils/logger';
import bcrypt from 'bcrypt';

export const getUserProfile = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;

    try {
        const result = await query(`
            SELECT 
                id,
                username,
                email,
                first_name as "firstName",
                last_name as "lastName",
                grade_level as "gradeLevel",
                is_active as "isActive",
                email_verified as "emailVerified",
                last_login as "lastLogin",
                created_at as "createdAt"
            FROM users 
            WHERE id = $1
        `, [userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            success: true,
            data: {
                user: result.rows[0]
            }
        });
    } catch (error) {
        logger.error('Error getting user profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const updateUserProfile = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { firstName, lastName, gradeLevel } = req.body;

    try {
        const result = await query(`
            UPDATE users 
            SET 
                first_name = COALESCE($1, first_name),
                last_name = COALESCE($2, last_name),
                grade_level = COALESCE($3, grade_level),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $4
            RETURNING 
                id,
                username,
                email,
                first_name as "firstName",
                last_name as "lastName",
                grade_level as "gradeLevel",
                is_active as "isActive",
                email_verified as "emailVerified",
                last_login as "lastLogin",
                created_at as "createdAt"
        `, [firstName, lastName, gradeLevel, userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.status(200).json({
            success: true,
            data: {
                user: result.rows[0]
            },
            message: 'Profile updated successfully'
        });
    } catch (error) {
        logger.error('Error updating user profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const changePassword = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { currentPassword, newPassword } = req.body;

    try {
        // Get current user with password hash
        const userResult = await query('SELECT password_hash FROM users WHERE id = $1', [userId]);
        if (userResult.rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isValidPassword = await bcrypt.compare(currentPassword, userResult.rows[0].password_hash);
        if (!isValidPassword) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        const saltRounds = 10;
        const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

        // Update password
        await query('UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [newPasswordHash, userId]);

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        logger.error('Error changing password:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getUserStats = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;

    try {
        // Get quiz statistics
        const quizStatsResult = await query(`
            SELECT 
                COUNT(*) as "totalQuizzes",
                AVG(percentage) as "averageScore",
                MAX(percentage) as "bestScore",
                MIN(percentage) as "worstScore",
                SUM(CASE WHEN percentage >= 60 THEN 1 ELSE 0 END) as "passedQuizzes",
                SUM(CASE WHEN percentage < 60 THEN 1 ELSE 0 END) as "failedQuizzes"
            FROM quiz_submissions 
            WHERE user_id = $1 AND status = 'completed'
        `, [userId]);

        // Get subject-wise statistics
        const subjectStatsResult = await query(`
            SELECT 
                s.name as "subject",
                COUNT(qs.id) as "quizCount",
                AVG(qs.percentage) as "averageScore",
                MAX(qs.percentage) as "bestScore"
            FROM quiz_submissions qs
            JOIN quizzes q ON qs.quiz_id = q.id
            JOIN subjects s ON q.subject_id = s.id
            WHERE qs.user_id = $1 AND qs.status = 'completed'
            GROUP BY s.id, s.name
            ORDER BY "quizCount" DESC
        `, [userId]);

        // Get recent activity
        const recentActivityResult = await query(`
            SELECT 
                q.title,
                qs.total_score as "score",
                qs.percentage,
                qs.completed_at as "completedAt",
                s.name as "subject"
            FROM quiz_submissions qs
            JOIN quizzes q ON qs.quiz_id = q.id
            JOIN subjects s ON q.subject_id = s.id
            WHERE qs.user_id = $1 AND qs.status = 'completed'
            ORDER BY qs.completed_at DESC
            LIMIT 5
        `, [userId]);

        // Get leaderboard position
        const leaderboardResult = await query(`
            SELECT 
                l.rank_position as "rankPosition",
                l.total_quizzes as "totalQuizzes",
                l.average_percentage as "averagePercentage",
                s.name as "subject"
            FROM leaderboard l
            LEFT JOIN subjects s ON l.subject_id = s.id
            WHERE l.user_id = $1
            ORDER BY l.average_percentage DESC
            LIMIT 1
        `, [userId]);

        res.status(200).json({
            success: true,
            data: {
                overview: quizStatsResult.rows[0],
                subjectStats: subjectStatsResult.rows,
                recentActivity: recentActivityResult.rows,
                leaderboardPosition: leaderboardResult.rows[0] || null
            }
        });
    } catch (error) {
        logger.error('Error getting user stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const getNotifications = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { limit = 10, page = 1, unreadOnly = false } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    try {
        let queryString = `
            SELECT 
                id,
                type,
                title,
                message,
                is_read as "isRead",
                is_email_sent as "isEmailSent",
                metadata,
                created_at as "createdAt"
            FROM notifications 
            WHERE user_id = $1
        `;
        const queryParams: any[] = [userId];

        if (unreadOnly === 'true') {
            queryParams.push(false);
            queryString += ` AND is_read = $${queryParams.length}`;
        }

        queryString += ` ORDER BY created_at DESC LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}`;
        queryParams.push(limit, offset);

        const result = await query(queryString, queryParams);

        // Get total count for pagination
        let countQuery = 'SELECT COUNT(*) as total FROM notifications WHERE user_id = $1';
        const countParams: any[] = [userId];

        if (unreadOnly === 'true') {
            countParams.push(false);
            countQuery += ` AND is_read = $${countParams.length}`;
        }

        const countResult = await query(countQuery, countParams);
        const total = parseInt(countResult.rows[0].total);

        res.status(200).json({
            success: true,
            data: {
                notifications: result.rows,
                pagination: {
                    page: Number(page),
                    limit: Number(limit),
                    total,
                    pages: Math.ceil(total / Number(limit))
                }
            }
        });
    } catch (error) {
        logger.error('Error getting notifications:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

export const markNotificationAsRead = async (req: Request, res: Response) => {
    const userId = (req as any).user.userId;
    const { id } = req.params;

    try {
        const result = await query(`
            UPDATE notifications 
            SET is_read = true 
            WHERE id = $1 AND user_id = $2
            RETURNING id, title, message, created_at as "createdAt"
        `, [id, userId]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.status(200).json({
            success: true,
            data: {
                notification: result.rows[0]
            },
            message: 'Notification marked as read'
        });
    } catch (error) {
        logger.error('Error marking notification as read:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
