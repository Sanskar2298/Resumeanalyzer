import { Schema, model, Document } from 'mongoose';

export interface IResume extends Document {
  userId: Schema.Types.ObjectId;
  fileName: string;
  filePath: string;
  fileSize: number;
  extractedText: string;
  parsedData: {
    skills: string[];
    education: string[];
    experience: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const resumeSchema = new Schema<IResume>(
  {
    userId: { 
      type: Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    fileName: { 
      type: String, 
      required: true 
    },
    filePath: { 
      type: String, 
      required: true 
    },
    fileSize: { 
      type: Number, 
      required: true 
    },
    extractedText: { 
      type: String, 
      required: true 
    },
    parsedData: {
      skills: { 
        type: [String], 
        default: [] 
      },
      education: { 
        type: [String], 
        default: [] 
      },
      experience: { 
        type: [String], 
        default: [] 
      }
    }
  },
  {
    timestamps: true
  }
);

export const Resume = model<IResume>('Resume', resumeSchema);
