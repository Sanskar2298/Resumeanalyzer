import { Router, Response, NextFunction } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import pdf from 'pdf-parse';
import { Resume } from '../models/Resume';
import { AuthRequest, requireAuth } from '../middleware/auth';
import { extractSkillsFromML } from '../services/mlService';

const router = Router();

// Configure multer disk storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname.replace(/\s+/g, '_')}`);
  }
});

// File filter - only PDFs allowed
const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed!'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// POST /api/resumes/upload - Jobseekers upload PDF
router.post(
  '/upload',
  requireAuth,
  upload.single('resume'),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No resume file uploaded' });
      }

      const filePath = req.file.path;
      const dataBuffer = fs.readFileSync(filePath);
      
      let extractedText = '';
      try {
        const parsedPdf = await pdf(dataBuffer);
        extractedText = parsedPdf.text || '';
      } catch (parseError) {
        // Cleanup file if parsing fails
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        return res.status(422).json({
          message: 'Failed to extract text from PDF. Ensure the file is valid.',
          error: parseError instanceof Error ? parseError.message : parseError
        });
      }

      // Cleanup extra whitespace in extracted text
      extractedText = extractedText.replace(/\s+/g, ' ').trim();

      // Extract skills from PDF text using Python ML service if available
      const skills = await extractSkillsFromML(extractedText);

      const newResume = await Resume.create({
        userId: req.user?.id,
        fileName: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        fileSize: req.file.size,
        extractedText,
        parsedData: {
          skills,
          education: [],
          experience: []
        }
      });

      return res.status(201).json({
        message: 'Resume uploaded and parsed successfully',
        resume: newResume
      });
    } catch (error) {
      return next(error);
    }
  }
);

// GET /api/resumes - Fetch all accessible resumes
router.get('/', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    let resumes;
    if (req.user?.role === 'recruiter') {
      resumes = await Resume.find().populate('userId', 'name email').sort({ createdAt: -1 });
    } else {
      resumes = await Resume.find({ userId: req.user?.id }).sort({ createdAt: -1 });
    }
    return res.json(resumes);
  } catch (error) {
    return next(error);
  }
});

// GET /api/resumes/:id - Fetch details of specific resume
router.get('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    if (req.user?.role !== 'recruiter' && resume.userId.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Access denied: Cannot access this resume' });
    }

    return res.json(resume);
  } catch (error) {
    return next(error);
  }
});

// DELETE /api/resumes/:id - Delete resume & clean local storage
router.delete('/:id', requireAuth, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const resume = await Resume.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    if (req.user?.role !== 'recruiter' && resume.userId.toString() !== req.user?.id) {
      return res.status(403).json({ message: 'Access denied: Cannot delete this resume' });
    }

    // Delete local file on disk
    const absolutePath = path.join(__dirname, '../../uploads', path.basename(resume.filePath));
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await Resume.findByIdAndDelete(req.params.id);

    return res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    return next(error);
  }
});

export default router;
