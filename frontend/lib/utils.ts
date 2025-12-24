import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
/**
 * Format a number using Indian number system (lakhs, crores)
 * Example: 200000 -> "2,00,000"
 * @param num - The number to format
 * @param includeRupee - Whether to include the rupee symbol (default: true)
 * @returns Formatted string
 */
export function formatIndianCurrency(num: number | string, includeRupee: boolean = true): string {
  const numValue = typeof num === 'string' ? parseFloat(num) : num;
  
  if (isNaN(numValue)) {
    return includeRupee ? '₹0' : '0';
  }
  
  // Handle negative numbers
  const isNegative = numValue < 0;
  const absNum = Math.abs(numValue);
  
  // Format using Indian locale
  const formatted = absNum.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
  
  const result = isNegative ? `-${formatted}` : formatted;
  return includeRupee ? `₹${result}` : result;
}