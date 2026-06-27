import { celebrate, Joi, Segments } from 'celebrate';

const VALID_CATEGORIES = ['sale', 'service', 'job', 'other'];

export const getAnnouncementsValidator = celebrate({
  [Segments.QUERY]: Joi.object().keys({
    search: Joi.string().trim().allow('').optional(),
    sort: Joi.string().valid('newest', 'oldest').optional(),
    page: Joi.number().integer().min(1).optional()
  })
});

export const idParamValidator = celebrate({
  [Segments.PARAMS]: Joi.object().keys({
    id: Joi.number().integer().positive().required()
  })
});

export const createAnnouncementValidator = celebrate({
  [Segments.BODY]: Joi.object().keys({
    title: Joi.string().trim().min(5).max(100).required(),
    description: Joi.string().trim().min(10).required(),
    price: Joi.number().positive().required(),
    category: Joi.string().valid(...VALID_CATEGORIES).required(),
    contactInfo: Joi.string().trim().min(5).required()
  })
});

export const updateAnnouncementValidator = celebrate({
  [Segments.BODY]: Joi.object()
    .keys({
      title: Joi.string().trim().min(5).max(100),
      description: Joi.string().trim().min(10),
      price: Joi.number().positive(),
      category: Joi.string().valid(...VALID_CATEGORIES),
      contactInfo: Joi.string().trim().min(5)
    })
    .min(1)
});
