import { Schema, model } from 'mongoose';

const AppConfigSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    content: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true, minimize: false }
);

export default model('AppConfig', AppConfigSchema);
