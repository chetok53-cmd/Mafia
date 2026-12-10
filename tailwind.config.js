import { heroui } from '@heroui/react';

/** @type {import('tailwindcss').Config} */
export const content = [
  // ...
  './src/client/**/*.{js,jsx,ts,tsx}',
  './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
];
export const safelist = [
  'text-red-500',
  'text-green-500',
  'text-blue-500',
  'text-yellow-500',
  'text-gray-500',
  'text-purple-500',
  'text-pink-500',
];
export const theme = {
  extend: {},
};
export const darkMode = 'class';
export const plugins = [heroui()];
