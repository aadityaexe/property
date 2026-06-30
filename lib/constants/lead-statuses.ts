export const LEAD_STATUSES = [
  { value: 'new', label: 'New', color: 'bg-green-100 text-green-700 border-green-300' },
  { value: 'contacted', label: 'Contacted', color: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
  { value: 'qualified', label: 'Qualified', color: 'bg-blue-100 text-blue-700 border-blue-300' },
  { value: 'proposal_sent', label: 'Proposal Sent', color: 'bg-purple-100 text-purple-700 border-purple-300' },
  { value: 'negotiation', label: 'Negotiation', color: 'bg-orange-100 text-orange-700 border-orange-300' },
  { value: 'closed', label: 'Closed Won', color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  { value: 'rejected', label: 'Closed Lost', color: 'bg-red-100 text-red-700 border-red-300' }
];

export const getLeadStatusDetails = (value: string) => {
  return LEAD_STATUSES.find(status => status.value === value) || { value: value || 'new', label: value || 'New', color: 'bg-gray-100 text-gray-700 border-gray-300' };
};
