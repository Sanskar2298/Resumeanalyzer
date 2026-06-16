import { Router, Response, NextFunction } from 'express';
import { MatchReport } from '../models/MatchReport';
import { Resume } from '../models/Resume';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { getMatchReportFromML } from '../services/mlService';

const router = Router();

// POST /api/matches/compare - Match selected resume with job description
router.post('/compare', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { resumeId, jobDescription } = req.body;

    if (!resumeId || !jobDescription) {
      return res.status(400).json({ message: 'resumeId and jobDescription are required' });
    }

    const resume = await Resume.findById(resumeId);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    // Verify ownership
    if (req.user?.role !== 'recruiter' && resume.userId.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Access denied: Cannot use this resume' });
    }

    // Get report from ML microservice
    const mlReport = await getMatchReportFromML(resume.extractedText, jobDescription);

    const report = await MatchReport.create({
      userId: req.user?.id,
      resumeId,
      jobDescription,
      matchScore: mlReport.matchScore,
      matchedSkills: mlReport.matchedSkills,
      missingSkills: mlReport.missingSkills,
      atsKeywords: mlReport.atsKeywords,
      suggestions: mlReport.suggestions
    });

    // Populate resume info before sending response
    const populatedReport = await report.populate('resumeId', 'fileName filePath');

    return res.status(201).json({
      message: 'Match report generated successfully',
      report: populatedReport
    });
  } catch (error) {
    return next(error);
  }
});

// GET /api/matches/history - Get all past match reports
router.get('/history', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let reports;
    if (req.user?.role === 'recruiter') {
      reports = await MatchReport.find()
        .populate('userId', 'name email')
        .populate('resumeId', 'fileName')
        .sort({ createdAt: -1 });
    } else {
      reports = await MatchReport.find({ userId: req.user?.id })
        .populate('resumeId', 'fileName')
        .sort({ createdAt: -1 });
    }
    return res.json(reports);
  } catch (error) {
    return next(error);
  }
});

// GET /api/matches/report/:id - Get a specific match report
router.get('/report/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const report = await MatchReport.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('resumeId', 'fileName filePath');
      
    if (!report) {
      return res.status(404).json({ message: 'Match report not found' });
    }

    // Check permissions
    if (req.user?.role !== 'recruiter' && report.userId.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Access denied: Cannot access this report' });
    }

    return res.json(report);
  } catch (error) {
    return next(error);
  }
});

// GET /api/matches/stats - Get dashboard statistics (total match reports, average score, top categories)
router.get('/stats', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const filter = req.user?.role === 'recruiter' ? {} : { userId: req.user?.id };
    const reports = await MatchReport.find(filter);

    if (reports.length === 0) {
      return res.json({
        totalMatches: 0,
        averageScore: 0,
        highestScore: 0,
        scoreRanges: { low: 0, mid: 0, high: 0 }
      });
    }

    let totalScore = 0;
    let highestScore = 0;
    let low = 0, mid = 0, high = 0;

    reports.forEach((r) => {
      totalScore += r.matchScore;
      if (r.matchScore > highestScore) {
        highestScore = r.matchScore;
      }
      if (r.matchScore < 40) {
        low++;
      } else if (r.matchScore < 70) {
        mid++;
      } else {
        high++;
      }
    });

    return res.json({
      totalMatches: reports.length,
      averageScore: parseFloat((totalScore / reports.length).toFixed(2)),
      highestScore,
      scoreRanges: { low, mid, high }
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
