import express from 'express';
import Admin from '../models/Admin.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// GET /api/super-admin/logs — paginated activity logs
router.get('/', authMiddleware, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const { adminName, startDate, endDate } = req.query;

        // Build match query
        let matchQuery = {};
        if (adminName) {
            matchQuery.name = { $regex: adminName, $options: 'i' };
        }

        // Aggregate all activity logs from admin documents
        const pipeline = [
            ...(Object.keys(matchQuery).length > 0 ? [{ $match: matchQuery }] : []),
            { $unwind: '$activityLog' },
        ];

        // Date filter on activityLog.timestamp
        if (startDate || endDate) {
            const dateFilter = {};
            if (startDate) dateFilter.$gte = new Date(startDate);
            if (endDate) dateFilter.$lte = new Date(endDate);
            pipeline.push({ $match: { 'activityLog.timestamp': dateFilter } });
        }

        // Sort by timestamp descending
        pipeline.push({ $sort: { 'activityLog.timestamp': -1 } });

        // Get total count
        const countPipeline = [...pipeline, { $count: 'total' }];
        const countResult = await Admin.aggregate(countPipeline);
        const total = countResult.length > 0 ? countResult[0].total : 0;

        // Paginate
        pipeline.push({ $skip: (page - 1) * limit });
        pipeline.push({ $limit: limit });

        // Project fields
        pipeline.push({
            $project: {
                adminId: 1,
                adminName: '$name',
                action: '$activityLog.action',
                details: '$activityLog.details',
                timestamp: '$activityLog.timestamp',
            },
        });

        const logs = await Admin.aggregate(pipeline);

        return res.json({
            logs,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (err) {
        console.error('Get logs error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});

export default router;
