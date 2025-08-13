import { Router } from 'express';
import { getLeaderboard, getLeaderboardBySubject, getLeaderboardByGrade, getUserRanking } from '@/controllers/leaderboardController';
import { authenticateToken } from '@/middleware/auth';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Leaderboard
 *   description: Leaderboard management
 */

/**
 * @swagger
 * /leaderboard:
 *   get:
 *     summary: Get global leaderboard
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of top users to return
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *     responses:
 *       200:
 *         description: Leaderboard retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get('/', authenticateToken, getLeaderboard);

/**
 * @swagger
 * /leaderboard/subject/{subjectId}:
 *   get:
 *     summary: Get leaderboard by subject
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: subjectId
 *         required: true
 *         schema:
 *           type: string
 *         description: Subject ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Subject leaderboard retrieved successfully
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Internal server error
 */
router.get('/subject/:subjectId', authenticateToken, getLeaderboardBySubject);

/**
 * @swagger
 * /leaderboard/grade/{gradeLevel}:
 *   get:
 *     summary: Get leaderboard by grade level
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: gradeLevel
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 12
 *         description: Grade level (1-12)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *     responses:
 *       200:
 *         description: Grade leaderboard retrieved successfully
 *       400:
 *         description: Invalid grade level
 *       500:
 *         description: Internal server error
 */
router.get('/grade/:gradeLevel', authenticateToken, getLeaderboardByGrade);

/**
 * @swagger
 * /leaderboard/user/{userId}:
 *   get:
 *     summary: Get user ranking
 *     tags: [Leaderboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *       - in: query
 *         name: subjectId
 *         schema:
 *           type: string
 *         description: Filter by subject (optional)
 *       - in: query
 *         name: gradeLevel
 *         schema:
 *           type: integer
 *         description: Filter by grade level (optional)
 *     responses:
 *       200:
 *         description: User ranking retrieved successfully
 *       404:
 *         description: User not found
 *       500:
 *         description: Internal server error
 */
router.get('/user/:userId', authenticateToken, getUserRanking);

export default router;
