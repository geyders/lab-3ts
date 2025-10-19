export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export class Validators {
  static validateRequired(value: string, fieldName: string): string[] {
    const errors: string[] = [];
    if (!value || value.trim() === '') {
      errors.push(`${fieldName} є обов'язковим полем`);
    }
    return errors;
  }

  static validateNumericId(value: string): string[] {
    const errors: string[] = [];
    if (!/^\d+$/.test(value)) {
      errors.push('ID повинен містити тільки цифри');
    }
    return errors;
  }

  static validateYear(value: string): string[] {
    const errors: string[] = [];
    const year = parseInt(value);
    const currentYear = new Date().getFullYear();

    if (!/^\d{4}$/.test(value)) {
      errors.push('Рік повинен бути у форматі YYYY');
    } else if (year < 1000 || year > currentYear) {
      errors.push(`Рік повинен бути від 1000 до ${currentYear}`);
    }
    return errors;
  }

  static validateEmail(value: string): string[] {
    const errors: string[] = [];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      errors.push('Введіть коректний email');
    }
    return errors;
  }

  static validateBookData(
    title: string,
    author: string,
    year: string
  ): ValidationResult {
    const errors = [
      ...this.validateRequired(title, 'Назва книги'),
      ...this.validateRequired(author, 'Автор'),
      ...this.validateYear(year),
    ];
    return { isValid: errors.length === 0, errors };
  }

  static validateUserData(
    id: string,
    name: string,
    email: string
  ): ValidationResult {
    const errors = [
      ...this.validateRequired(id, 'ID'),
      ...this.validateNumericId(id),
      ...this.validateRequired(name, "Ім'я"),
      ...this.validateRequired(email, 'Email'),
      ...this.validateEmail(email),
    ];
    return { isValid: errors.length === 0, errors };
  }
}
