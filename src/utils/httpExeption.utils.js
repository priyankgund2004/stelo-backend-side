class httpException extends Error {
    constructor(status, message, data=null) {
      super(message);
      this.status = status;
      this.message = message;
      this.data = data;
    }
  }
  
  module.exports = httpException;
  