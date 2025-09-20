// Validation utilities
export class ValidationUtils {
  // Validate email format
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validate username
  static validateUsername(username: string): { isValid: boolean; message?: string } {
    if (!username) {
      return { isValid: false, message: 'Username là bắt buộc' };
    }
    if (username.length < 3) {
      return { isValid: false, message: 'Username phải có ít nhất 3 ký tự' };
    }
    if (username.length > 50) {
      return { isValid: false, message: 'Username không được quá 50 ký tự' };
    }
    // Chỉ cho phép chữ cái, số và dấu gạch dưới
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      return { isValid: false, message: 'Username chỉ được chứa chữ cái, số và dấu gạch dưới' };
    }
    return { isValid: true };
  }

  // Validate password
  static validatePassword(password: string): { isValid: boolean; message?: string } {
    if (!password) {
      return { isValid: false, message: 'Password là bắt buộc' };
    }
    if (password.length < 6) {
      return { isValid: false, message: 'Password phải có ít nhất 6 ký tự' };
    }
    if (password.length > 100) {
      return { isValid: false, message: 'Password không được quá 100 ký tự' };
    }
    return { isValid: true };
  }

  // Validate email với message
  static validateEmailWithMessage(email: string): { isValid: boolean; message?: string } {
    if (!email) {
      return { isValid: false, message: 'Email là bắt buộc' };
    }
    if (!this.validateEmail(email)) {
      return { isValid: false, message: 'Email không hợp lệ' };
    }
    return { isValid: true };
  }
}
