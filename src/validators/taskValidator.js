
// Valores permitidos para el campo priority.
//? Definirlo como constante constante evita tipos y facilita cambios futuros.
const VALID_PRIORITIES = ['low', 'medium', 'high'];


const validateTask = (data, isUpdate = false) => {
  const errors = [];

  //* Validación del campo title
  if (!isUpdate || data.title !== undefined) {
    if (!data.title) {
      errors.push('Title is required');
    } else if (typeof data.title !== 'string') {
      errors.push('Title must be a string');
    } else if (data.title.trim().length < 3) {
      errors.push('Title must be at least 3 characters long');
    } else if (data.title.trim().length > 100) {
      errors.push('Title must not exceed 100 characters');
    }
  }

  //* Validación del campo priority (opcional, pero si viene debe ser válido)
  if (data.priority !== undefined) {
    if (!VALID_PRIORITIES.includes(data.priority)) {
      errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
    }
  }

  //* Validación del campo completed (solo en updates)
  if (data.completed !== undefined) {
    if (typeof data.completed !== 'boolean') {
      errors.push('Completed must be a boolean');
    }
  }

  return errors;
};

export { validateTask };
