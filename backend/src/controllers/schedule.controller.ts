import { Request, Response } from 'express';
import Schedule from '../models/schedule.model';

export const getSchedules = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid } = req.query;
    const schedules = await Schedule.find({ firebaseUid: String(firebaseUid) }).sort({ date: 1 });
    res.status(200).json({ success: true, data: schedules });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    const scheduleData = req.body;
    const schedule = await Schedule.create(scheduleData);
    res.status(201).json({ success: true, data: schedule });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const updateScheduleStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { completed } = req.body;
    const schedule = await Schedule.findByIdAndUpdate(id, { completed }, { returnDocument: 'after' });
    res.status(200).json({ success: true, data: schedule });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteSchedule = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await Schedule.findByIdAndDelete(id);
    res.status(200).json({ success: true, message: 'Schedule deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
