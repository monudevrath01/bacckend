import mongoose from 'mongoose';

const priorityWeightMap = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    priority: {
      type: String,
      required: true,
      enum: ['low', 'medium', 'high', 'critical']
    },
    priorityWeight: {
      type: Number,
      default: 1,
      index: true
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'in_progress', 'completed'],
      default: 'pending',
      index: true
    },
    due_date: {
      type: String,
      default: null
    },
    estimated_hours: {
      type: Number,
      required: true,
      min: 0.0001
    },
    created_at: {
      type: String,
      default: () => new Date().toISOString()
    }
  },
  {
    versionKey: false
  }
);


taskSchema.pre('save', function (next) {
  if (this.isModified('priority') || this.isNew) {
    this.priorityWeight = priorityWeightMap[this.priority] || 1;
  }
  next();
});


taskSchema.virtual('id').get(function () {
  return this._id.toHexString();
});

taskSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.priorityWeight;
    return ret;
  }
});

taskSchema.set('toObject', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.priorityWeight;
    return ret;
  }
});

export const Task = mongoose.model('Task', taskSchema);
export default Task;
