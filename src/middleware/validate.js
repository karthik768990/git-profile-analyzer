const validate = (schema, source = 'params') => {
  return (req, res, next) => {
    const dataToValidate = source === 'params' 
      ? req.params 
      : source === 'query' 
        ? req.query 
        : req.body;

    const { error, value } = schema.validate(dataToValidate, { abortEarly: false, stripUnknown: true });

    if (error) {
      const details = error.details.map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: details
      });
    }

    // Assign sanitized validated values back to the request
    if (source === 'params') req.params = value;
    else if (source === 'query') req.query = value;
    else req.body = value;

    next();
  };
};

module.exports = validate;
