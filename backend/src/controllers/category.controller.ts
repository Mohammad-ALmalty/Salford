import { Request, Response } from 'express';
import Category from '../models/category.model';
import Course from '../models/course.model';
import { notifyContentChanged } from '../utils/realtime';

const fail = (res: Response, error: any) => {
  const duplicate = error.code === 11000;
  res.status(duplicate ? 409 : 500).json({
    success: false,
    error: duplicate ? 'A category with this name already exists' : error.message
  });
};

export const getCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await Category.find().sort({ order: 1, name: 1 });
    res.status(200).json({ success: true, data: categories });
  } catch (error: any) {
    fail(res, error);
  }
};

export const createCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, emoji, order, isActive } = req.body;
    const category = await Category.create({ name, emoji, order, isActive });
    notifyContentChanged(req, 'categories');
    res.status(201).json({ success: true, data: category });
  } catch (error: any) {
    fail(res, error);
  }
};

export const updateCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ success: false, error: 'Category not found' });
      return;
    }
    const previousName = category.name.toLowerCase();
    const { name, emoji, order, isActive } = req.body;
    if (name !== undefined) category.name = name;
    if (emoji !== undefined) category.emoji = emoji;
    if (order !== undefined) category.order = order;
    if (isActive !== undefined) category.isActive = isActive;
    await category.save();

    // الكورسات مرتبطة بالتصنيف بالاسم، لذلك ننقلها عند تغيير الاسم
    const nextName = category.name.toLowerCase();
    if (nextName !== previousName) {
      await Course.updateMany({ category: previousName }, { $set: { category: nextName } });
    }
    notifyContentChanged(req, 'categories');
    res.status(200).json({ success: true, data: category });
  } catch (error: any) {
    fail(res, error);
  }
};

export const deleteCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    notifyContentChanged(req, 'categories');
    res.status(200).json({ success: true, message: 'Category deleted' });
  } catch (error: any) {
    fail(res, error);
  }
};
