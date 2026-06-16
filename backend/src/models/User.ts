import { Schema, model, Document } from 'mongoose';

export type UserRole = 'jobseeker' | 'recruiter';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { 
      type: String, 
      required: true, 
      trim: true 
    },
    email: { 
      type: String, 
      required: true, 
      unique: true, 
      lowercase: true, 
      trim: true 
    },
    passwordHash: { 
      type: String, 
      required: true 
    },
    role: { 
      type: String, 
      enum: ['jobseeker', 'recruiter'], 
      default: 'jobseeker' 
    }
  },
  {
    timestamps: true
  }
);

// Exclude passwordHash from JSON output for security
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete (ret as any).passwordHash;
    return ret;
  }
});

export const User = model<IUser>('User', userSchema);
