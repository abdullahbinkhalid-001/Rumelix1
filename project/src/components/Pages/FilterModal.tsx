import React, { useState } from 'react';
import { X, Filter, ChevronDown } from 'lucide-react';

export interface FilterOptions {
  category: string;
  roomType: string;
  sortBy: string;
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterOptions;
  onApplyFilters: (filters: FilterOptions) => void;
  onResetFilters: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  isOpen,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters
}) => {
  const [localFilters, setLocalFilters] = useState<FilterOptions>(filters);

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'tech', label: 'Technology' },
    { value: 'music', label: 'Music & Arts' },
    { value: 'politics', label: 'Politics & News' },
    { value: 'business', label: 'Business & Finance' },
    { value: 'health', label: 'Health & Wellness' },
    { value: 'education', label: 'Education & Learning' },
    { value: 'entertainment', label: 'Entertainment' },
    { value: 'sports', label: 'Sports & Fitness' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'science', label: 'Science & Research' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'travel', label: 'Travel & Culture' }
  ];

  const roomTypes = [
    { value: 'all', label: 'All Room Types' },
    { value: 'live', label: 'Live Now' },
    { value: 'scheduled', label: 'Scheduled Rooms' },
    { value: 'private', label: 'Private Rooms' },
    { value: 'public', label: 'Public Rooms' }
  ];

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'most_active', label: 'Most Active' },
    { value: 'least_active', label: 'Least Active' },
    { value: 'most_participants', label: 'Most Participants' },
    { value: 'alphabetical', label: 'Alphabetical (A-Z)' }
  ];

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters = { category: 'all', roomType: 'all', sortBy: 'newest' };
    setLocalFilters(resetFilters);
    onResetFilters();
    onClose();
  };

  const updateFilter = (key: keyof FilterOptions, value: string) => {
    setLocalFilters(prev => ({ ...prev, [key]: value }));
  };

  const hasActiveFilters = localFilters.category !== 'all' || 
                          localFilters.roomType !== 'all' || 
                          localFilters.sortBy !== 'newest';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end sm:items-center justify-center p-4 z-50">
      <div className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Filter className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">Filter Rooms</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Filter Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[60vh]">
          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Category
            </label>
            <div className="relative">
              <select
                value={localFilters.category}
                onChange={(e) => updateFilter('category', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white cursor-pointer"
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>

          {/* Room Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Room Type
            </label>
            <div className="space-y-2">
              {roomTypes.map((type) => (
                <label
                  key={type.value}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="radio"
                    name="roomType"
                    value={type.value}
                    checked={localFilters.roomType === type.value}
                    onChange={(e) => updateFilter('roomType', e.target.value)}
                    className="w-4 h-4 text-purple-600 border-gray-300 focus:ring-purple-500"
                  />
                  <span className="text-gray-700 font-medium">{type.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Sort By Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Sort By
            </label>
            <div className="relative">
              <select
                value={localFilters.sortBy}
                onChange={(e) => updateFilter('sortBy', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent appearance-none bg-white cursor-pointer"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-100 bg-gray-50">
          <div className="flex space-x-3">
            <button
              onClick={handleReset}
              disabled={!hasActiveFilters}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset
            </button>
            <button
              onClick={handleApply}
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Apply Filters</span>
            </button>
          </div>
          
          {hasActiveFilters && (
            <p className="text-xs text-gray-500 text-center mt-3">
              {Object.values(localFilters).filter(v => v !== 'all' && v !== 'newest').length} filter(s) active
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default FilterModal;