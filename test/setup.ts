import { JSDOM } from 'jsdom';

// Створюємо JSDOM середовище для тестів
const { window } = new JSDOM('', { url: 'http://localhost' });

global.window = window as any;
global.document = window.document as any;
global.localStorage = window.localStorage;

// navigator тільки через defineProperty (щоб уникнути помилок геттера)
Object.defineProperty(global, 'navigator', {
  value: {
    userAgent: 'node.js'
  },
  writable: true
});
