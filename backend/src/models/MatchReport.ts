import { Schema, model, Document } from 'mongoose';

export interface IMatchReport extends Document {
  userId: Schema.Types.ObjectId;
  resumeId: Schema.Types.ObjectId;
  jobDescription: string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  atsKeywords: string[];
  suggestions: string[];
  createdAt: Date;
  updatedAt: Date;
}

const matchReportSchema = new Schema<IMatchReport>(
  {
    userId: { 
      type: Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    resumeId: { 
      type: Schema.Types.ObjectId, 
      ref: 'Resume', 
      required: true 
    },
    jobDescription: { 
      type: String, 
      required: true 
    },
    matchScore: { 
      type: Number, 
      required: true 
    },
    matchedSkills: { 
      type: [String], 
      default: [] 
    },
    missingSkills: { 
      type: [String], 
      default: [] 
    },
    atsKeywords: { 
      type: [String], 
      default: [] 
    },
    suggestions: { 
      type: [String], 
      default: [] 
    }
  },
  {
    timestamps: true
  }
);

export const MatchReport = model<IMatchReport>('MatchReport', matchReportSchema);
