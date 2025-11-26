// Utility function for class names
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format date helpers
import { format, formatDistanceToNow } from "date-fns";

export function formatDate(date: string | Date, formatStr = "PPP") {
  if (!date) return "N/A";
  try {
    return format(new Date(date), formatStr);
  } catch (error) {
    return "Invalid date";
  }
}

export function formatRelativeTime(date: string | Date | null | undefined) {
  if (!date) return "N/A";
  try {
    const parsedDate = new Date(date);
    if (isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }
    return formatDistanceToNow(parsedDate, { addSuffix: true });
  } catch (error) {
    return "Invalid date";
  }
}

// Local storage helpers
export const storage = {
  get: (key: string) => {
    if (typeof window === "undefined") return null;
    try {
      const item = window.localStorage.getItem(key);
      // Check if item exists and is not "undefined" string
      if (!item || item === "undefined" || item === "null") {
        return null;
      }
      return JSON.parse(item);
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      // Clear corrupted item
      window.localStorage.removeItem(key);
      return null;
    }
  },
  set: (key: string, value: any) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error writing to localStorage:", error);
    }
  },
  remove: (key: string) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing from localStorage:", error);
    }
  },
  clear: () => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.clear();
    } catch (error) {
      console.error("Error clearing localStorage:", error);
    }
  },
};

// API error message extractor
export function getErrorMessage(error: any): string {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.message) {
    return error.message;
  }
  return "An unexpected error occurred";
}

// Task status colors
export function getStatusColor(status: string) {
  const colors = {
    todo: "bg-gray-100 text-gray-800",
    "in-progress": "bg-blue-100 text-blue-800",
    review: "bg-yellow-100 text-yellow-800",
    done: "bg-green-100 text-green-800",
  };
  return colors[status as keyof typeof colors] || colors.todo;
}

// Task priority colors
export function getPriorityColor(priority: string) {
  const colors = {
    low: "bg-gray-100 text-gray-800",
    medium: "bg-blue-100 text-blue-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800",
  };
  return colors[priority as keyof typeof colors] || colors.medium;
}

// Role badge colors
export function getRoleColor(role: string) {
  const colors = {
    manager: "bg-purple-100 text-purple-800",
    mentor: "bg-blue-100 text-blue-800",
    member: "bg-green-100 text-green-800",
    viewer: "bg-gray-100 text-gray-800",
  };
  return colors[role as keyof typeof colors] || colors.member;
}
