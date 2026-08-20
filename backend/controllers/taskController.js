const Task = require('../models/Task');
const { getWeatherByCity } = require('../utils/weatherService');
const { sendTaskCreatedEmail, sendTaskCompletedEmail } = require('../utils/emailService');

const ALLOWED_SORT_FIELDS = ['createdAt', 'dueDate', 'priority', 'title'];

const getTasks = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      priority,
      search,
      startDate,
      endDate,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const query = { user: req.user._id };

    if (status) query.status = status;
    if (priority) query.priority = priority;

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(endDate);
    }

    const numericPage = Math.max(Number(page) || 1, 1);
    const numericLimit = Math.min(Math.max(Number(limit) || 10, 1), 100);
    const skip = (numericPage - 1) * numericLimit;

    const sortField = ALLOWED_SORT_FIELDS.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(query)
        .sort({ [sortField]: sortOrder })
        .skip(skip)
        .limit(numericLimit),
      Task.countDocuments(query),
    ]);

    res.json({
      data: tasks,
      meta: {
        total,
        page: numericPage,
        limit: numericLimit,
        lastPage: Math.max(Math.ceil(total / numericLimit), 1),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.json({ data: task });
  } catch (error) {
    next(error);
  }
};


const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, dueDate, location } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Title is required');
    }

    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      location,
      fileUrl: req.file ? req.file.path : '',
      fileName: req.file ? req.file.originalname : '',
    });
    sendTaskCreatedEmail(req.user, task).catch(() => {});
    if (location) getWeatherByCity(location).catch(() => {});

    res.status(201).json({ data: task });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    const previousStatus = task.status;
    const updatableFields = ['title', 'description', 'status', 'priority', 'dueDate', 'location'];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field] === '' && field === 'dueDate' ? null : req.body[field];
      }
    });

    if (req.file) {
      task.fileUrl = req.file.path;
      task.fileName = req.file.originalname;
    }

    const updatedTask = await task.save();

    if (previousStatus !== 'DONE' && updatedTask.status === 'DONE') {
      sendTaskCompletedEmail(req.user, updatedTask).catch(() => {});
    }

    res.json({ data: updatedTask });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    res.json({ data: { _id: req.params.id } });
  } catch (error) {
    next(error);
  }
};

const getWeatherForLocation = async (req, res, next) => {
  try {
    const weather = await getWeatherByCity(req.params.city);

    if (!weather) {
      return res.status(404).json({ message: 'Weather unavailable for this location' });
    }

    res.json({ data: weather });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getWeatherForLocation,
};
