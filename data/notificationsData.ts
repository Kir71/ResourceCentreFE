export interface Notification {
  id: number;
  title: string;
  body: string;
  time: string;
  read: boolean;
  category: 'approval' | 'update' | 'alert' | 'info' | 'system';
  icon: string;
  iconBg: string;
}

export const mockNotifications: Notification[] = [
  {
    id: 1,
    title: 'Valuation Report Approved',
    body: 'Your valuation report for Lot 12, Jalan Merdeka has been approved by the assessor.',
    time: '2 minutes ago',
    read: false,
    category: 'approval',
    icon: '✅',
    iconBg: '#dcfce7',
  },
  {
    id: 2,
    title: 'New Building Cost Submitted',
    body: 'A new building cost entry for Block B, Taman Indah has been submitted for review.',
    time: '18 minutes ago',
    read: false,
    category: 'update',
    icon: '🏗️',
    iconBg: '#fef9c3',
  },
  {
    id: 3,
    title: 'Earthworks Estimate Updated',
    body: 'The earthworks cost estimate for Project RC-2024-087 has been revised.',
    time: '1 hour ago',
    read: false,
    category: 'update',
    icon: '🔄',
    iconBg: '#dbeafe',
  },
  {
    id: 4,
    title: 'Pending Approval – Infrastructure Cost',
    body: 'Infrastructure cost submission for Jalan Utama Phase 3 is awaiting your approval.',
    time: '3 hours ago',
    read: false,
    category: 'alert',
    icon: '⏳',
    iconBg: '#fee2e2',
  },
  {
    id: 5,
    title: 'Valuation Reference Updated',
    body: 'Q1 2025 building cost guidelines have been updated. Review the latest rates.',
    time: '5 hours ago',
    read: true,
    category: 'info',
    icon: '📋',
    iconBg: '#f3e8ff',
  },
  {
    id: 6,
    title: 'Report Export Ready',
    body: 'Your requested export for Building Cost Report – March 2025 is ready to download.',
    time: 'Yesterday, 4:30 PM',
    read: true,
    category: 'info',
    icon: '📥',
    iconBg: '#e0f2fe',
  },
  {
    id: 7,
    title: 'Valuation Rejected',
    body: 'Valuation submission for Lot 7, Taman Permai was rejected. Please review comments.',
    time: 'Yesterday, 2:15 PM',
    read: true,
    category: 'alert',
    icon: '❌',
    iconBg: '#fee2e2',
  },
  {
    id: 8,
    title: 'New User Account Created',
    body: 'A new valuer account has been created for Ahmad bin Razali (VALR role).',
    time: '2 days ago',
    read: true,
    category: 'system',
    icon: '👤',
    iconBg: '#f1f5f9',
  },
  {
    id: 9,
    title: 'Monthly Cost Index Published',
    body: 'The May 2025 construction cost index has been published by the assessor team.',
    time: '3 days ago',
    read: true,
    category: 'info',
    icon: '📊',
    iconBg: '#fef9c3',
  },
  {
    id: 10,
    title: 'System Maintenance Scheduled',
    body: 'Scheduled maintenance on Saturday, 24 May 2025 from 12:00 AM – 4:00 AM.',
    time: '4 days ago',
    read: true,
    category: 'system',
    icon: '🔧',
    iconBg: '#f1f5f9',
  },
];
