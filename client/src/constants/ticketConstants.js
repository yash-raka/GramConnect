/**
 * ============================================================================
 * FILE: client/src/constants/ticketConstants.js
 * PURPOSE: Single source of truth for ticket categories, icons, status labels,
 *          badge colors, and priority options shared across Citizen and Admin UI.
 * ============================================================================
 */

import {
  Construction,
  Droplet,
  Zap,
  Trash2,
  Lightbulb,
  Waves,
  AlertCircle,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  road: Construction,
  water: Droplet,
  electricity: Zap,
  sanitation: Trash2,
  street_light: Lightbulb,
  drainage: Waves,
  other: AlertCircle,
};

export const CATEGORY_LABELS = {
  road: 'Road & Potholes',
  water: 'Water Supply',
  electricity: 'Electricity',
  sanitation: 'Sanitation',
  street_light: 'Street Light',
  drainage: 'Drainage',
  other: 'Other',
};

export const TICKET_CATEGORIES = [
  { value: 'road', label: CATEGORY_LABELS.road, icon: Construction },
  { value: 'water', label: CATEGORY_LABELS.water, icon: Droplet },
  { value: 'electricity', label: CATEGORY_LABELS.electricity, icon: Zap },
  { value: 'sanitation', label: CATEGORY_LABELS.sanitation, icon: Trash2 },
  { value: 'street_light', label: CATEGORY_LABELS.street_light, icon: Lightbulb },
  { value: 'drainage', label: CATEGORY_LABELS.drainage, icon: Waves },
  { value: 'other', label: CATEGORY_LABELS.other, icon: AlertCircle },
];

export const TICKET_PRIORITIES = [
  { value: 'low', label: 'Low', color: 'bg-gray-100 text-gray-700' },
  { value: 'medium', label: 'Medium', color: 'bg-blue-100 text-blue-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'urgent', label: 'Urgent', color: 'bg-red-100 text-red-700' },
];

export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  in_progress: 'bg-blue-100 text-blue-800 border-blue-200',
  resolved: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

export const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
};

export const PRIORITY_COLORS = {
  low: 'bg-gray-100 text-gray-700',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};
