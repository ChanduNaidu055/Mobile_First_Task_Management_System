const express = require('express');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getWeatherForLocation,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();
router.use(protect);

router.get('/weather/:city', getWeatherForLocation);

router.route('/').get(getTasks).post(upload.single('file'), createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(upload.single('file'), updateTask)
  .delete(deleteTask);

module.exports = router;
