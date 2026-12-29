const { body, param, query } = require('express-validator');

const gameIdParamValidator = [
  param('id').isInt({ min: 1 }).withMessage('ID game harus berupa angka positif.'),
];

const rawgIdParamValidator = [
  param('rawgId').isInt({ min: 1 }).withMessage('rawgId harus berupa angka positif.'),
];

const externalSearchValidator = [
  query('search')
    .trim()
    .notEmpty()
    .withMessage('Query parameter search wajib diisi.'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page harus berupa angka positif.'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('limit harus antara 1 hingga 20.'),
];

const createGameValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Judul game wajib diisi.')
    .isLength({ max: 150 })
    .withMessage('Judul game maksimal 150 karakter.'),
  body('developer')
    .trim()
    .notEmpty()
    .withMessage('Developer wajib diisi.')
    .isLength({ max: 100 })
    .withMessage('Developer maksimal 100 karakter.'),
  body('publisher')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Publisher maksimal 100 karakter.'),
  body('platform')
    .trim()
    .notEmpty()
    .withMessage('Platform wajib diisi.')
    .isLength({ max: 80 })
    .withMessage('Platform maksimal 80 karakter.'),
  body('release_year')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1970, max: 2100 })
    .withMessage('Tahun rilis harus antara 1970 hingga 2100.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 3000 })
    .withMessage('Deskripsi maksimal 3000 karakter.'),
];

const updateGameValidator = [
  ...gameIdParamValidator,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Judul game tidak boleh kosong.')
    .isLength({ max: 150 })
    .withMessage('Judul game maksimal 150 karakter.'),
  body('developer')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Developer tidak boleh kosong.')
    .isLength({ max: 100 })
    .withMessage('Developer maksimal 100 karakter.'),
  body('publisher')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Publisher maksimal 100 karakter.'),
  body('platform')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Platform tidak boleh kosong.')
    .isLength({ max: 80 })
    .withMessage('Platform maksimal 80 karakter.'),
  body('release_year')
    .optional({ nullable: true, checkFalsy: true })
    .isInt({ min: 1970, max: 2100 })
    .withMessage('Tahun rilis harus antara 1970 hingga 2100.'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 3000 })
    .withMessage('Deskripsi maksimal 3000 karakter.'),
];

module.exports = {
  gameIdParamValidator,
  rawgIdParamValidator,
  externalSearchValidator,
  createGameValidator,
  updateGameValidator,
};
