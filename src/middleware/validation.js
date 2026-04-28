export async function validateRequestBody(requiredFields) {
  return async (req) => {
    try {
      const body = await req.json();

      // Check required fields
      const missingFields = requiredFields.filter((field) => !body[field]);
      if (missingFields.length > 0) {
        return {
          valid: false,
          error: `Missing required fields: ${missingFields.join(', ')}`,
          status: 400,
          data: null,
        };
      }

      return {
        valid: true,
        error: null,
        status: 200,
        data: body,
      };
    } catch (error) {
      return {
        valid: false,
        error: 'Invalid JSON in request body',
        status: 400,
        data: null,
      };
    }
  };
}

export function validateEmail(email) {
  const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
}

export function validatePhone(phone) {
  // Simple phone validation - at least 7 digits
  const phoneRegex = /^\d{7,}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
}

export function validateBudget(budget) {
  return typeof budget === 'number' && budget >= 0;
}

export async function validateLeadData(data) {
  const errors = {};

  if (!data.name || typeof data.name !== 'string') {
    errors.name = 'Name is required and must be a string';
  }

  if (!data.email || !validateEmail(data.email)) {
    errors.email = 'Valid email is required';
  }

  if (!data.phone || !validatePhone(data.phone)) {
    errors.phone = 'Valid phone number is required';
  }

  if (!data.propertyInterest || !['residential', 'commercial', 'land'].includes(data.propertyInterest)) {
    errors.propertyInterest = 'Valid property interest is required';
  }

  if (!data.budget !== undefined && !validateBudget(data.budget)) {
    errors.budget = 'Budget must be a positive number';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
