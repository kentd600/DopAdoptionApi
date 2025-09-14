class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
    this.name = "ApiError";
  }
}

const parseQueryBool = (str) => {
  if ((/\btrue\b/i).test(str)) {
    return true;
  } else if ((/\bfalse\b/i).test(str)) {
    return false;
  } else {
    throw new ApiError("Parameter must be true or false.", 400);
  }
}

module.exports = { ApiError, parseQueryBool };